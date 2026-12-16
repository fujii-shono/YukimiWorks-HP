import { NextResponse } from 'next/server';
import { getFirebaseAdminServices, requireFirebaseAdmin } from '@/lib/firebase/admin';

export const runtime = 'nodejs';

const SALES_ADMIN_SESSION_COOKIE = 'yw_sales_admin';
const SESSION_DURATION_SECONDS = 60 * 60;

export async function POST(request: Request) {
  try {
    await requireFirebaseAdmin(request);
    const authorization = request.headers.get('authorization');
    const idToken = authorization?.slice('Bearer '.length).trim();
    if (!idToken) return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 });

    const { auth } = getFirebaseAdminServices();
    const sessionCookie = await auth.createSessionCookie(idToken, {
      expiresIn: SESSION_DURATION_SECONDS * 1000,
    });
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SALES_ADMIN_SESSION_COOKIE, sessionCookie, {
      httpOnly: true,
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production',
      maxAge: SESSION_DURATION_SECONDS,
      path: '/sales-links',
    });
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    if (message === 'AUTH_REQUIRED') return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 });
    return NextResponse.json({ error: 'ページが見つかりません。' }, { status: 404 });
  }
}
