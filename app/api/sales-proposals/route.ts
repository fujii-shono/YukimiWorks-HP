import { NextResponse } from 'next/server';
import { requireFirebaseAdmin } from '@/lib/firebase/admin';
import { createSalesProposal, listSalesProposals } from '@/lib/sales-proposals/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function errorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : '営業リンクを処理できませんでした。';
  if (message === 'AUTH_REQUIRED') return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 });
  if (message === 'ADMIN_REQUIRED') return NextResponse.json({ error: '管理者権限が必要です。' }, { status: 403 });
  if (message === 'COMPANY_ALREADY_EXISTS') return NextResponse.json({ error: 'この会社の営業リンクはすでに発行されています。' }, { status: 409 });
  return NextResponse.json({ error: message }, { status: 400 });
}

export async function GET(request: Request) {
  try {
    await requireFirebaseAdmin(request);
    const proposals = await listSalesProposals(new URL(request.url).origin);
    return NextResponse.json({ proposals }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireFirebaseAdmin(request);
    const proposal = await createSalesProposal(
      await request.formData(),
      admin.uid,
      new URL(request.url).origin,
    );
    return NextResponse.json({ proposal }, { status: 201, headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    return errorResponse(error);
  }
}

