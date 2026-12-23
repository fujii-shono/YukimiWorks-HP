import { FieldValue } from 'firebase-admin/firestore';
import { NextResponse } from 'next/server';
import { getFirebaseAdminServices, requireFirebaseUser } from '@/lib/firebase/admin';
import { SNOW_BREAKOUT_GAME_ID } from '@/lib/games/rankings';

export const runtime = 'nodejs';

const GAME_COIN_PRICE = 30;
const GAME_YEN_PRICE = 300;

export async function POST(request: Request) {
  try {
    const user = await requireFirebaseUser(request);
    const body = await request.json() as { method?: unknown };
    if (body.method !== 'coins' && body.method !== 'yen') return NextResponse.json({ error: '購入方法が正しくありません。' }, { status: 400 });
    const { db } = getFirebaseAdminServices();
    const userRef = db.collection('users').doc(user.uid);
    if (body.method === 'coins') {
      await db.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(userRef);
        const data = snapshot.data();
        if (!snapshot.exists || (data?.role !== 'user' && data?.role !== 'admin')) throw new Error('USER_NOT_FOUND');
        if (data.snowBreakoutPurchased === true) throw new Error('ALREADY_OWNED');
        if (typeof data.coins !== 'number' || data.coins < GAME_COIN_PRICE) throw new Error('INSUFFICIENT_COINS');
        transaction.update(userRef, {
          coins: FieldValue.increment(-GAME_COIN_PRICE),
          snowBreakoutPurchased: true,
          updatedAt: FieldValue.serverTimestamp(),
        });
      });
      return NextResponse.json({ ok: true });
    }

    const snapshot = await userRef.get();
    const data = snapshot.data();
    if (!snapshot.exists || (data?.role !== 'user' && data?.role !== 'admin')) throw new Error('USER_NOT_FOUND');
    if (data.snowBreakoutPurchased === true) throw new Error('ALREADY_OWNED');
    if (process.env.NEXT_PUBLIC_STRIPE_PURCHASE_DEBUG === 'true') {
      await db.runTransaction(async (transaction) => {
        const current = await transaction.get(userRef);
        if (current.data()?.role !== 'user' && current.data()?.role !== 'admin') throw new Error('USER_NOT_FOUND');
        if (current.data()?.snowBreakoutPurchased === true) throw new Error('ALREADY_OWNED');
        transaction.update(userRef, { snowBreakoutPurchased: true, updatedAt: FieldValue.serverTimestamp() });
      });
      return NextResponse.json({ ok: true, debug: true });
    }

    const secret = process.env.STRIPE_SECRET_KEY;
    if (!secret) return NextResponse.json({ error: 'Stripeの購入設定が完了していません。' }, { status: 503 });
    const origin = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || new URL(request.url).origin;
    const returnPath = `/games/${SNOW_BREAKOUT_GAME_ID}`;
    const params = new URLSearchParams({
      mode: 'payment',
      success_url: `${origin}${returnPath}?gamePurchase=success`,
      cancel_url: `${origin}${returnPath}?gamePurchase=canceled`,
      client_reference_id: user.uid,
      'payment_method_types[0]': 'card',
      'line_items[0][price_data][currency]': 'jpy',
      'line_items[0][price_data][unit_amount]': String(GAME_YEN_PRICE),
      'line_items[0][price_data][product_data][name]': 'サンタ・クレースの挑戦',
      'line_items[0][quantity]': '1',
      'metadata[kind]': 'snow_breakout_purchase',
      'metadata[uid]': user.uid,
      'metadata[gameId]': SNOW_BREAKOUT_GAME_ID,
    });
    if (typeof data.stripeCustomerId === 'string' && data.stripeCustomerId) params.set('customer', data.stripeCustomerId);
    else {
      params.set('customer_creation', 'always');
      if (user.email) params.set('customer_email', user.email);
    }
    const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
      cache: 'no-store',
    });
    const session = await response.json() as { url?: string };
    if (!response.ok || !session.url) return NextResponse.json({ error: 'Stripeの購入画面を開けませんでした。' }, { status: 502 });
    return NextResponse.json({ url: session.url });
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    if (message === 'AUTH_REQUIRED') return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 });
    if (message === 'ALREADY_OWNED') return NextResponse.json({ error: '購入済みです。' }, { status: 409 });
    if (message === 'INSUFFICIENT_COINS') return NextResponse.json({ error: 'コインが足りません。', code: message }, { status: 409 });
    if (message === 'USER_NOT_FOUND') return NextResponse.json({ error: '購入できるユーザー情報がありません。' }, { status: 403 });
    console.error('[game-purchase] failed', error);
    return NextResponse.json({ error: '購入処理に失敗しました。' }, { status: 500 });
  }
}
