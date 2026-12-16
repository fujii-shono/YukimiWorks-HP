import { NextResponse } from 'next/server';
import { requireFirebaseAdmin } from '@/lib/firebase/admin';
import { deleteSalesProposal, updateSalesProposal } from '@/lib/sales-proposals/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireFirebaseAdmin(request);
    const body = (await request.json().catch(() => null)) as { active?: unknown } | null;
    if (!body) return NextResponse.json({ error: '更新内容が正しくありません。' }, { status: 400 });
    const { id } = await params;
    const proposal = await updateSalesProposal(id, body, new URL(request.url).origin);
    return NextResponse.json({ proposal }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    const message = error instanceof Error ? error.message : '営業リンクを更新できませんでした。';
    if (message === 'AUTH_REQUIRED') return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 });
    if (message === 'ADMIN_REQUIRED') return NextResponse.json({ error: '管理者権限が必要です。' }, { status: 403 });
    if (message === 'NOT_FOUND') return NextResponse.json({ error: '営業リンクが見つかりません。' }, { status: 404 });
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireFirebaseAdmin(request);
    const { id } = await params;
    await deleteSalesProposal(id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    const message = error instanceof Error ? error.message : '営業リンクを削除できませんでした。';
    if (message === 'AUTH_REQUIRED') return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 });
    if (message === 'ADMIN_REQUIRED') return NextResponse.json({ error: '管理者権限が必要です。' }, { status: 403 });
    if (message === 'NOT_FOUND') return NextResponse.json({ error: '営業リンクが見つかりません。' }, { status: 404 });
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

