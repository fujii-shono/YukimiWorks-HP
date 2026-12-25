export const SNOW_BREAKOUT_GAME_ID = 'snow-breakout';
export const SNOW_BREAKOUT_RULES_VERSION = '1';
export const SNOW_BREAKOUT_NORMAL_MODE_ID = 'normal';
export const SNOW_BREAKOUT_HARD_MODE_ID = 'hard';
export const GAME_RANKING_COIN_COST = 3;
export const GAME_RETRY_COIN_COST = 1;

export type GameRankingMode = {
  gameId: string;
  modeId: string;
  rulesVersion: string;
  label: string;
  logicalWidth: number;
  logicalHeight: number;
};

export const GAME_RANKING_MODES = {
  snowBreakoutNormal: {
    gameId: SNOW_BREAKOUT_GAME_ID,
    modeId: SNOW_BREAKOUT_NORMAL_MODE_ID,
    rulesVersion: SNOW_BREAKOUT_RULES_VERSION,
    label: '通常モード',
    logicalWidth: 540,
    logicalHeight: 800,
  },
  snowBreakoutHard: {
    gameId: SNOW_BREAKOUT_GAME_ID,
    modeId: SNOW_BREAKOUT_HARD_MODE_ID,
    rulesVersion: SNOW_BREAKOUT_RULES_VERSION,
    label: 'ハードモード',
    logicalWidth: 540,
    logicalHeight: 800,
  },
} as const satisfies Record<string, GameRankingMode>;

export type GameRunTicket = {
  token: string;
  runId: string;
  gameId: string;
  modeId: string;
  rulesVersion: string;
  issuedAt: number;
  expiresAt: number;
};

export type RankingTicketState = 'loading' | 'ready' | 'failed' | 'unranked';

export function isRankingTicketUsable(ticket: GameRunTicket | null | undefined, mode: Pick<GameRankingMode, 'gameId' | 'modeId' | 'rulesVersion'>, now = Date.now()): ticket is GameRunTicket {
  return !!ticket && typeof ticket.token === 'string' && ticket.token.length > 0 &&
    typeof ticket.runId === 'string' && ticket.runId.length > 0 &&
    ticket.gameId === mode.gameId && ticket.modeId === mode.modeId && ticket.rulesVersion === mode.rulesVersion &&
    Number.isFinite(ticket.issuedAt) && Number.isFinite(ticket.expiresAt) && ticket.expiresAt > now;
}

export function canRequestRankingTicket(phase: string, debugRun: boolean) {
  return !debugRun && (phase === 'ready' || phase === 'control-select');
}

export type GameScoreEvent = {
  atMs: number;
  value: 1 | 10 | 20 | 1000;
};

export type GamePointerSample = {
  atMs: number;
  x: number;
  y: number;
};

export type PendingGameRankingResult = {
  ticket: GameRunTicket;
  gameId: string;
  modeId: string;
  rulesVersion: string;
  score: number;
  clearTimeMs: number;
  scoreEvents: GameScoreEvent[];
  pointerSamples: GamePointerSample[];
  debugRun: false;
  completedAt: number;
};

export type PublicGameRankingEntry = {
  rank: number;
  displayName: string;
  score: number;
  clearTimeMs: number;
  achievedAt: string;
};

export type PersonalGameRankingEntry = Omit<PublicGameRankingEntry, 'achievedAt'>;

export function getGameRankingMode(gameId: string, modeId: string, rulesVersion: string) {
  return Object.values(GAME_RANKING_MODES).find(
    (mode) => mode.gameId === gameId && mode.modeId === modeId && mode.rulesVersion === rulesVersion,
  ) ?? null;
}
export function getGameRankingKey(gameId: string, modeId: string, rulesVersion: string) {
  return `${gameId}__${modeId}__v${rulesVersion}`;
}

export function normalizeRankingDisplayName(value: unknown) {
  if (typeof value !== 'string') return null;
  const normalized = value.normalize('NFKC').replace(/[\u0000-\u001f\u007f]/g, '').trim();
  if (!normalized || normalized.length > 30) return null;
  return normalized;
}

// Compare within a single mode/rules-version entry. Time still breaks ties,
// but a faster run with the same score is never charged.
export function getRankingSubmissionOutcome(
  replay: { score: number; clearTimeMs: number },
  existing: { score: number; clearTimeMs: number } | null | undefined,
  freeRanking: boolean,
) {
  const improvesScore = !existing || replay.score > existing.score;
  const improvesBest = improvesScore || (replay.score === existing?.score && replay.clearTimeMs < existing.clearTimeMs);
  const coinCost = improvesScore && !freeRanking ? GAME_RANKING_COIN_COST : 0;
  return { improvesBest, improvesScore, coinCost };
}

export function getPersonalGameRankingPosition(
  higherScoreCount: number,
  sameScoreClearTimes: number[],
  ownClearTimeMs: number,
) {
  return higherScoreCount + sameScoreClearTimes.filter((clearTimeMs) => clearTimeMs < ownClearTimeMs).length + 1;
}
