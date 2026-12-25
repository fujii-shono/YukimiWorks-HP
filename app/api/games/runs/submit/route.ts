import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { NextResponse } from 'next/server';
import { getFirebaseAdminServices, requireFirebaseUser } from '@/lib/firebase/admin';
import { hasActiveTicket } from '@/lib/accountPurchaseProducts';
import {
  getGameRankingKey,
  SNOW_BREAKOUT_GAME_ID,
  SNOW_BREAKOUT_NORMAL_MODE_ID,
  getGameRankingMode,
  GAME_RANKING_COIN_COST,
  normalizeRankingDisplayName,
} from '@/lib/games/rankings';
import { verifyGameRunTicket } from '@/lib/games/rankingTickets.server';
import { verifySubmittedGameReplay } from '@/lib/games/rankingVerification.server';

export const dynamic = 'force-dynamic';

function errorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : '';
  if (message === 'AUTH_REQUIRED') return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 });
  if (message === 'INSUFFICIENT_COINS') {
    return NextResponse.json({ error: 'コインが足りません。', code: 'INSUFFICIENT_COINS' }, { status: 409 });
  }
  if (message === 'ENTITLEMENT_EXPIRED') {
    return NextResponse.json({ error: '青チケットの期限が切れました。もう一度登録してください。', code: 'ENTITLEMENT_EXPIRED' }, { status: 409 });
  }
  if (message === 'RUN_ALREADY_USED') {
    return NextResponse.json({ error: 'このプレイ記録はすでに送信済みです。', code: 'RUN_ALREADY_USED' }, { status: 409 });
  }
  return NextResponse.json({ error: 'ランキングへ登録できませんでした。' }, { status: 400 });
}
export async function POST(request: Request) {
  try {
    const user = await requireFirebaseUser(request);
    const body = await request.json() as { token?: unknown; displayName?: unknown; replay?: unknown; expectedFree?: unknown };
    const ticket = verifyGameRunTicket(body.token);
    const displayName = normalizeRankingDisplayName(body.displayName);
    const replay = verifySubmittedGameReplay(body.replay);
    if (!ticket || !displayName || !replay) throw new Error('INVALID_SUBMISSION');
    if (
      !getGameRankingMode(ticket.gameId, ticket.modeId, ticket.rulesVersion) ||
      ticket.gameId !== (body.replay as { gameId?: unknown }).gameId ||
      ticket.modeId !== (body.replay as { modeId?: unknown }).modeId ||
      ticket.rulesVersion !== (body.replay as { rulesVersion?: unknown }).rulesVersion
    ) throw new Error('INVALID_SUBMISSION');

    const { db } = getFirebaseAdminServices();
    const rankingKey = getGameRankingKey(ticket.gameId, ticket.modeId, ticket.rulesVersion);
    const runRef = db.collection('gameRankingRuns').doc(ticket.runId);
    const userRef = db.collection('users').doc(user.uid);
    const entryRef = db.collection('gameLeaderboards').doc(rankingKey).collection('entries').doc(user.uid);
    const result = await db.runTransaction(async (transaction) => {
      const [runSnapshot, userSnapshot, entrySnapshot] = await Promise.all([
        transaction.get(runRef),
        transaction.get(userRef),
        transaction.get(entryRef),
      ]);
      const coins = userSnapshot.data()?.coins;
      const userData = userSnapshot.data();
      const freeRanking = userData?.snowBreakoutPurchased === true || (userData && hasActiveTicket(userData, 'blue'));
      const coinCost = freeRanking ? 0 : GAME_RANKING_COIN_COST;
      const shouldUnlockHard = ticket.gameId === SNOW_BREAKOUT_GAME_ID && ticket.modeId === SNOW_BREAKOUT_NORMAL_MODE_ID && !userData?.snowBreakoutHardUnlockedAt;
      if (typeof coins !== 'number') throw new Error('INSUFFICIENT_COINS');
      if (runSnapshot.exists) {
        if (runSnapshot.data()?.uid !== user.uid) throw new Error('RUN_ALREADY_USED');
        if (shouldUnlockHard && runSnapshot.data()?.rankingKey === rankingKey) {
          const now = Timestamp.now();
          transaction.update(userRef, { snowBreakoutHardUnlockedAt: now, updatedAt: now });
        }
        return { improvesBest: false, remainingCoins: coins, alreadySubmitted: true };
      }
      if (body.expectedFree === true && coinCost > 0) throw new Error('ENTITLEMENT_EXPIRED');
      if (coins < coinCost) throw new Error('INSUFFICIENT_COINS');

      const existing = entrySnapshot.data();
      const improvesBest = !existing
        || replay.score > existing.score
        || (replay.score === existing.score && replay.clearTimeMs < existing.clearTimeMs);
      const now = Timestamp.now();
      transaction.update(userRef, {
        coins: FieldValue.increment(-coinCost), updatedAt: now,
        ...(shouldUnlockHard ? { snowBreakoutHardUnlockedAt: now } : {}),
      });
      transaction.create(runRef, {
        uid: user.uid,
        rankingKey,
        score: replay.score,
        clearTimeMs: replay.clearTimeMs,
        submittedAt: now,
      });
      if (improvesBest) {
        transaction.set(entryRef, {
          uid: user.uid,
          displayName,
          score: replay.score,
          clearTimeMs: replay.clearTimeMs,
          achievedAt: now,
          updatedAt: now,
        });
      }
      return { improvesBest, remainingCoins: coins - coinCost, alreadySubmitted: false };
    });

    return NextResponse.json({ ok: true, ...result, score: replay.score, clearTimeMs: replay.clearTimeMs });
  } catch (error) {
    if (!(error instanceof Error && ['AUTH_REQUIRED', 'INSUFFICIENT_COINS', 'ENTITLEMENT_EXPIRED', 'RUN_ALREADY_USED', 'INVALID_SUBMISSION'].includes(error.message))) {
      console.error('[game-runs] submit failed.', error);
    }
    return errorResponse(error);
  }
}
