import { NextResponse } from 'next/server';
import { requireFirebaseAdmin } from '@/lib/firebase/admin';
import { readSalesPdfUpload, SalesPdfInputError } from '@/lib/sales-proposals/pdf';
import { replaceSalesProposalPdf, removeSalesProposalPdf } from '@/lib/sales-proposals/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ id: string }> };
const headers = { 'Cache-Control': 'private, no-store' };

function failure(error: unknown) {
  if (error instanceof SalesPdfInputError) return NextResponse.json({ error: error.message }, { status: error.status, headers });
  const code = error instanceof Error ? error.message : '';
  if (code === 'AUTH_REQUIRED' || code.startsWith('Firebase ID token')) {
    return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401, headers });
  }
  if (code === 'ADMIN_REQUIRED') return NextResponse.json({ error: '管理者権限が必要です。' }, { status: 403, headers });
  if (code === 'NOT_FOUND') return NextResponse.json({ error: '営業リンクが見つかりません。' }, { status: 404, headers });
  console.error('[sales-proposals] PDF update failed.');
  return NextResponse.json({ error: 'PDFを更新できませんでした。時間を置いてご確認ください。' }, { status: 500, headers });
}

export async function PUT(request: Request, { params }: Context) {
  try {
    await requireFirebaseAdmin(request);
    const { id } = await params;
    const bytes = await readSalesPdfUpload(request);
    const proposal = await replaceSalesProposalPdf(id, bytes, new URL(request.url).origin);
    return NextResponse.json({ proposal }, { headers });
  } catch (error) {
    return failure(error);
  }
}

export async function DELETE(request: Request, { params }: Context) {
  try {
    await requireFirebaseAdmin(request);
    const { id } = await params;
    const proposal = await removeSalesProposalPdf(id, new URL(request.url).origin);
    return NextResponse.json({ proposal }, { headers });
  } catch (error) {
    return failure(error);
  }
}
