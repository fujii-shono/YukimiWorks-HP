import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GAME_RANKING_MODES,
  GAME_RANKING_COIN_COST,
  GAME_RETRY_COIN_COST,
  getGameRankingKey,
  getGameRankingMode,
  getPersonalGameRankingPosition,
  normalizeRankingDisplayName,
  getRankingSubmissionOutcome,
  canRequestRankingTicket,
  isRankingTicketUsable,
} from '../../lib/games/rankings.ts';
import { verifySubmittedGameReplay } from '../../lib/games/rankingVerification.server.ts';
import { issueGameRunTicket, verifyGameRunTicket } from '../../lib/games/rankingTickets.server.ts';

const normal = GAME_RANKING_MODES.snowBreakoutNormal;

function validReplay(overrides = {}) {
  return {
    gameId: normal.gameId,
    modeId: normal.modeId,
    rulesVersion: normal.rulesVersion,
    score: 1011,
    clearTimeMs: 90_000,
    scoreEvents: [
      { atMs: 65_000, value: 10 },
      { atMs: 70_000, value: 1 },
      { atMs: 89_000, value: 1000 },
    ],
    pointerSamples: [
      { atMs: 100, x: 270, y: 700 },
      { atMs: 500, x: 280, y: 690 },
    ],
    debugRun: false,
    ...overrides,
  };
}

test('ランキングはゲーム・モード・ルール版で分離する', () => {
  assert.equal(GAME_RANKING_COIN_COST, 3);
  assert.equal(GAME_RETRY_COIN_COST, 1);
  assert.equal(getGameRankingKey('snow-breakout', 'normal', '1'), 'snow-breakout__normal__v1');
  assert.equal(getGameRankingKey('snow-breakout', 'hard', '1'), 'snow-breakout__hard__v1');
  assert.equal(getGameRankingMode(normal.gameId, normal.modeId, normal.rulesVersion)?.label, '通常モード');
  assert.equal(getGameRankingMode(normal.gameId, 'hard', normal.rulesVersion)?.label, 'ハードモード');
  assert.notEqual(getGameRankingKey(normal.gameId, 'hard', normal.rulesVersion), getGameRankingKey(normal.gameId, normal.modeId, normal.rulesVersion));
});
test('run ticketはモードを署名し、改ざんされた署名を拒否する', () => {
  const ticket = issueGameRunTicket(normal.gameId, normal.modeId, normal.rulesVersion);
  assert.equal(verifyGameRunTicket(ticket.token)?.runId, ticket.runId);
  assert.equal(verifyGameRunTicket(`${ticket.token.slice(0, -1)}x`), null);
});

test('本人の順位は高スコアと同スコアの高速記録から求める', () => {
  assert.equal(getPersonalGameRankingPosition(3, [80_000, 90_000, 100_000], 90_000), 5);
  assert.equal(getPersonalGameRankingPosition(0, [90_000, 90_000], 90_000), 1);
});

test('ランキング名は正規化し、空文字と31文字以上を拒否する', () => {
  assert.equal(normalizeRankingDisplayName('  ｙｕｋｉｍｉ  '), 'yukimi');
  assert.equal(normalizeRankingDisplayName('   '), null);
  assert.equal(normalizeRankingDisplayName('a'.repeat(31)), null);
});

test('加点履歴からスコアを再計算する', () => {
  assert.deepEqual(verifySubmittedGameReplay(validReplay())?.score, 1011);
  assert.deepEqual(verifySubmittedGameReplay(validReplay({ modeId: 'hard' }))?.score, 1011);
  assert.equal(verifySubmittedGameReplay(validReplay({ score: 9999 })), null);
});

test('デバッグ記録、ボス撃破のない記録、座標範囲外を拒否する', () => {
  assert.equal(verifySubmittedGameReplay(validReplay({ debugRun: true })), null);
  assert.equal(verifySubmittedGameReplay(validReplay({ score: 11, scoreEvents: validReplay().scoreEvents.slice(0, 2) })), null);
  assert.equal(verifySubmittedGameReplay(validReplay({ pointerSamples: [{ atMs: 100, x: 541, y: 700 }] })), null);
});


test('ランキング用チケットは開始前だけ発行し、プレイ中およびクリア後には発行しない', () => {
  assert.equal(canRequestRankingTicket('ready', false), true);
  assert.equal(canRequestRankingTicket('control-select', false), true);
  for (const phase of ['tutorial-one-character-spawn', 'tutorial-one-countdown', 'road-playing', 'boss-playing', 'won', 'lost']) assert.equal(canRequestRankingTicket(phase, false), false);
  assert.equal(canRequestRankingTicket('ready', true), false);
});

test('チケットが無効・期限切れ・別モードの場合はランキング登録を開始できない', () => {
  const ticket = issueGameRunTicket(normal.gameId, normal.modeId, normal.rulesVersion);
  assert.equal(isRankingTicketUsable(ticket, normal), true);
  assert.equal(isRankingTicketUsable(null, normal), false);
  assert.equal(isRankingTicketUsable({ ...ticket, token: '' }, normal), false);
  assert.equal(isRankingTicketUsable({ ...ticket, expiresAt: Date.now() - 100 }, normal), false);
  assert.equal(isRankingTicketUsable(ticket, GAME_RANKING_MODES.snowBreakoutHard), false);
});


test('ランキングは初回・厳密な高スコアのみ3枚、同点タイム更新は無料、未更新も無料', () => {
  const old = { score: 2000, clearTimeMs: 120000 };
  assert.deepEqual(getRankingSubmissionOutcome(old, null, false), { improvesBest: true, improvesScore: true, coinCost: 3 });
  assert.deepEqual(getRankingSubmissionOutcome({ score: 2001, clearTimeMs: 180000 }, old, false), { improvesBest: true, improvesScore: true, coinCost: 3 });
  assert.deepEqual(getRankingSubmissionOutcome({ score: 2000, clearTimeMs: 119999 }, old, false), { improvesBest: true, improvesScore: false, coinCost: 0 });
  assert.deepEqual(getRankingSubmissionOutcome(old, old, false), { improvesBest: false, improvesScore: false, coinCost: 0 });
  assert.deepEqual(getRankingSubmissionOutcome({ score: 1999, clearTimeMs: 60000 }, old, false), { improvesBest: false, improvesScore: false, coinCost: 0 });
  assert.deepEqual(getRankingSubmissionOutcome({ score: 2001, clearTimeMs: 180000 }, old, true), { improvesBest: true, improvesScore: true, coinCost: 0 });
  assert.deepEqual(getRankingSubmissionOutcome(old, null, true), { improvesBest: true, improvesScore: true, coinCost: 0 });
});
