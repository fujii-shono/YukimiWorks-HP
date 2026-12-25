import { NextResponse } from 'next/server';
import { getFirebaseAdminServices, requireFirebaseUser } from '@/lib/firebase/admin';
import { GAME_RANKING_MODES, getGameRankingKey } from '@/lib/games/rankings';
import { hasVerifiedNormalRankingEntry } from '@/lib/games/snowBreakoutUnlock';

export const dynamic = 'force-dynamic';

// Historic verified normal rankings are also proof of a clear. Read only:
// do not rewrite prior rankings, charge coins, or grant access to another UID.
export async function GET(request: Request) {
  try {
    const user = await requireFirebaseUser(request);
    const { db } = getFirebaseAdminServices();
    const profile = await db.collection('users').doc(user.uid).get();
    if (profile.data()?.snowBreakoutHardUnlockedAt) return NextResponse.json({ unlocked: true });
    const normal = GAME_RANKING_MODES.snowBreakoutNormal;
    const rankingKey = getGameRankingKey(normal.gameId, normal.modeId, normal.rulesVersion);
    const entry = await db.collection('gameLeaderboards').doc(rankingKey).collection('entries').doc(user.uid).get();
    return NextResponse.json({ unlocked: hasVerifiedNormalRankingEntry(entry.data()) });
  } catch (error) {
    if (error instanceof Error && error.message === 'AUTH_REQUIRED') {
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 });
    }
    console.error('[game-hard-mode] access check failed.', error);
    return NextResponse.json({ error: 'ハードモードの解放状態を確認できませんでした。' }, { status: 503 });
  }
}
