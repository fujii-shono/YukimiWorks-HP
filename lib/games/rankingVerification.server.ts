import {
  getGameRankingMode,
  type GamePointerSample,
  type GameScoreEvent,
} from './rankings.ts';

const MIN_CLEAR_TIME_MS = 60_000;
const MAX_CLEAR_TIME_MS = 30 * 60_000;
const MAX_SCORE = 25_000;
const MAX_POINTER_SAMPLES = 60_000;
const MAX_SCORE_EVENTS = 25_000;

type SubmittedReplay = {
  gameId?: unknown;
  modeId?: unknown;
  rulesVersion?: unknown;
  score?: unknown;
  clearTimeMs?: unknown;
  scoreEvents?: unknown;
  pointerSamples?: unknown;
  debugRun?: unknown;
};

export type VerifiedGameResult = {
  score: number;
  clearTimeMs: number;
  scoreEvents: GameScoreEvent[];
  pointerSamples: GamePointerSample[];
};

function isFiniteInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && Number.isInteger(value);
}
export function verifySubmittedGameReplay(value: unknown): VerifiedGameResult | null {
  if (!value || typeof value !== 'object') return null;
  const replay = value as SubmittedReplay;
  if (
    typeof replay.gameId !== 'string' ||
    typeof replay.modeId !== 'string' ||
    typeof replay.rulesVersion !== 'string' ||
    replay.debugRun !== false
  ) return null;
  const mode = getGameRankingMode(replay.gameId, replay.modeId, replay.rulesVersion);
  if (!mode || !isFiniteInteger(replay.score) || !isFiniteInteger(replay.clearTimeMs)) return null;
  if (replay.score < 1000 || replay.score > MAX_SCORE) return null;
  if (replay.clearTimeMs < MIN_CLEAR_TIME_MS || replay.clearTimeMs > MAX_CLEAR_TIME_MS) return null;
  if (!Array.isArray(replay.scoreEvents) || replay.scoreEvents.length === 0 || replay.scoreEvents.length > MAX_SCORE_EVENTS) return null;
  if (!Array.isArray(replay.pointerSamples) || replay.pointerSamples.length === 0 || replay.pointerSamples.length > MAX_POINTER_SAMPLES) return null;

  let previousScoreAt = -1;
  let recomputedScore = 0;
  let bossDefeatCount = 0;
  const scoreEvents: GameScoreEvent[] = [];
  for (const candidate of replay.scoreEvents) {
    if (!candidate || typeof candidate !== 'object') return null;
    const { atMs, value: scoreValue } = candidate as Partial<GameScoreEvent>;
    if (!isFiniteInteger(atMs) || ![1, 10, 20, 1000].includes(scoreValue as number)) return null;
    if (atMs < previousScoreAt || atMs < 0 || atMs > replay.clearTimeMs) return null;
    previousScoreAt = atMs;
    recomputedScore += scoreValue as number;
    if (scoreValue === 1000) bossDefeatCount += 1;
    scoreEvents.push({ atMs, value: scoreValue as GameScoreEvent['value'] });
  }
  if (bossDefeatCount !== 1 || scoreEvents.at(-1)?.value !== 1000 || recomputedScore !== replay.score) return null;

  let previousPointerAt = -1;
  const pointerSamples: GamePointerSample[] = [];
  for (const candidate of replay.pointerSamples) {
    if (!candidate || typeof candidate !== 'object') return null;
    const { atMs, x, y } = candidate as Partial<GamePointerSample>;
    if (!isFiniteInteger(atMs) || !isFiniteInteger(x) || !isFiniteInteger(y)) return null;
    if (atMs < previousPointerAt || atMs < 0 || atMs > replay.clearTimeMs) return null;
    if (x < 0 || x > mode.logicalWidth || y < 0 || y > mode.logicalHeight) return null;
    previousPointerAt = atMs;
    pointerSamples.push({ atMs, x, y });
  }

  // 1ms単位の大量入力や、プレイ時間に対して物理的に不可能な加点数を処理前に拒否する。
  if (pointerSamples.length > Math.ceil(replay.clearTimeMs / 8) + 2) return null;
  if (scoreEvents.filter((event) => event.value === 1).length > Math.ceil(replay.clearTimeMs / 40)) return null;
  if (scoreEvents.filter((event) => event.value === 10 || event.value === 20).length > Math.ceil(replay.clearTimeMs / 500)) return null;

  return { score: recomputedScore, clearTimeMs: replay.clearTimeMs, scoreEvents, pointerSamples };
}
