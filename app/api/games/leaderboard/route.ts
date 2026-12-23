import { NextResponse } from 'next/server';
import { getFirebaseAdminServices, requireFirebaseUser } from '@/lib/firebase/admin';
import {
  getGameRankingKey,
  getGameRankingMode,
  getPersonalGameRankingPosition,
  type PersonalGameRankingEntry,
  type PublicGameRankingEntry,
} from '@/lib/games/rankings';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const gameId = url.searchParams.get('gameId') || '';
    const modeId = url.searchParams.get('modeId') || '';
    const rulesVersion = url.searchParams.get('rulesVersion') || '';
    if (!getGameRankingMode(gameId, modeId, rulesVersion)) {
      return NextResponse.json({ error: '対応していないゲームモードです。' }, { status: 400 });
    }
    const { db } = getFirebaseAdminServices();
    const rankingKey = getGameRankingKey(gameId, modeId, rulesVersion);
    const entriesCollection = db.collection('gameLeaderboards').doc(rankingKey).collection('entries');
    const snapshot = await entriesCollection
      .orderBy('score', 'desc').orderBy('clearTimeMs', 'asc').limit(100).get();
    const sortedEntries = snapshot.docs.map((document) => {
      const value = document.data();
      const achievedAt = value.achievedAt && typeof value.achievedAt.toDate === 'function'
        ? value.achievedAt.toDate().toISOString()
        : new Date(0).toISOString();
      return {
        displayName: String(value.displayName || ''),
        score: Number(value.score || 0),
        clearTimeMs: Number(value.clearTimeMs || 0),
        achievedAt,
      };
    }).sort((left, right) => right.score - left.score || left.clearTimeMs - right.clearTimeMs)
      .slice(0, 100);
    let previous: (typeof sortedEntries)[number] | null = null;
    let displayedRank = 0;
    const entries = sortedEntries.map((entry, index): PublicGameRankingEntry => {
      if (!previous || previous.score !== entry.score || previous.clearTimeMs !== entry.clearTimeMs) {
        displayedRank = index + 1;
      }
      previous = entry;
      return { rank: displayedRank, ...entry };
    });

    let mine: PersonalGameRankingEntry | null = null;
    if (request.headers.get('authorization')) {
      try {
        const user = await requireFirebaseUser(request);
        const ownSnapshot = await entriesCollection.doc(user.uid).get();
        const own = ownSnapshot.data();
        if (ownSnapshot.exists && own && typeof own.score === 'number' && typeof own.clearTimeMs === 'number') {
          const [higherScoreCount, sameScoreSnapshot] = await Promise.all([
            entriesCollection.where('score', '>', own.score).count().get(),
            entriesCollection.where('score', '==', own.score).get(),
          ]);
          const sameScoreClearTimes = sameScoreSnapshot.docs
            .map((document) => document.data().clearTimeMs)
            .filter((clearTimeMs): clearTimeMs is number => typeof clearTimeMs === 'number');
          mine = {
            rank: getPersonalGameRankingPosition(higherScoreCount.data().count, sameScoreClearTimes, own.clearTimeMs),
            displayName: String(own.displayName || ''),
            score: own.score,
            clearTimeMs: own.clearTimeMs,
          };
        }
      } catch (error) {
        if (!(error instanceof Error && error.message === 'AUTH_REQUIRED')) throw error;
      }
    }

    return NextResponse.json({ entries, mine });
  } catch (error) {
    console.error('[game-leaderboard] GET failed.', error);
    return NextResponse.json({ error: 'ランキングを読み込めませんでした。' }, { status: 503 });
  }
}
