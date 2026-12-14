import { NextResponse } from 'next/server';
import { getGameRankingMode } from '@/lib/games/rankings';
import { issueGameRunTicket } from '@/lib/games/rankingTickets.server';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json() as { gameId?: unknown; modeId?: unknown; rulesVersion?: unknown };
    if (
      typeof body.gameId !== 'string' ||
      typeof body.modeId !== 'string' ||
      typeof body.rulesVersion !== 'string' ||
      !getGameRankingMode(body.gameId, body.modeId, body.rulesVersion)
    ) {
      return NextResponse.json({ error: '対応していないゲームモードです。' }, { status: 400 });
    }

    return NextResponse.json({ ticket: issueGameRunTicket(body.gameId, body.modeId, body.rulesVersion) });
  } catch (error) {
    console.error('[game-runs] ticket issue failed.', error);
    return NextResponse.json({ error: 'ランキング対象プレイを開始できません。' }, { status: 503 });
  }
}
