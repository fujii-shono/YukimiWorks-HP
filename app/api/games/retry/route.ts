import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { NextResponse } from 'next/server';
import { getFirebaseAdminServices, requireFirebaseUser } from '@/lib/firebase/admin';
import { GAME_RETRY_COIN_COST } from '@/lib/games/rankings';

export const dynamic = 'force-dynamic';

function errorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : '';
  if (message === 'AUTH_REQUIRED') return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 });
  if (message === 'INSUFFICIENT_COINS') {
    return NextResponse.json({ error: 'コインが足りません。', code: 'INSUFFICIENT_COINS' }, { status: 409 });
  }
  return NextResponse.json({ error: 'リトライを開始できませんでした。' }, { status: 400 });
}

export async function POST(request: Request) {
  try {
    const user = await requireFirebaseUser(request);
    const body = await request.json() as { retryId?: unknown; gameId?: unknown };
    if (
      typeof body.retryId !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.retryId) ||
      body.gameId !== 'snow-breakout'
    ) throw new Error('INVALID_RETRY');

    const { db } = getFirebaseAdminServices();
    const userRef = db.collection('users').doc(user.uid);
    const chargeRef = db.collection('gameRetryCharges').doc(`${user.uid}__${body.retryId}`);
    const result = await db.runTransaction(async (transaction) => {
      const [userSnapshot, chargeSnapshot] = await Promise.all([
        transaction.get(userRef),
        transaction.get(chargeRef),
      ]);
      const coins = userSnapshot.data()?.coins;
      const purchased = userSnapshot.data()?.snowBreakoutPurchased === true;
      const coinCost = purchased ? 0 : GAME_RETRY_COIN_COST;
      if (typeof coins !== 'number') throw new Error('INSUFFICIENT_COINS');
      if (chargeSnapshot.exists) {
        return { remainingCoins: coins, alreadyCharged: true };
      }
      if (coins < coinCost) throw new Error('INSUFFICIENT_COINS');

      const now = Timestamp.now();
      transaction.update(userRef, {
        coins: FieldValue.increment(-coinCost),
        updatedAt: now,
      });
      transaction.create(chargeRef, {
        uid: user.uid,
        gameId: body.gameId,
        retryId: body.retryId,
        coinCost,
        createdAt: now,
      });
      return { remainingCoins: coins - coinCost, alreadyCharged: false };
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    if (!(error instanceof Error && ['AUTH_REQUIRED', 'INSUFFICIENT_COINS', 'INVALID_RETRY'].includes(error.message))) {
      console.error('[game-retry] charge failed.', error);
    }
    return errorResponse(error);
  }
}
