export const HARD_MODE_UNLOCK_COOKIE_NAME = 'snow-breakout-hard-unlocked';
export const HARD_MODE_UNLOCK_COOKIE = `${HARD_MODE_UNLOCK_COOKIE_NAME}=1; Path=/games; Max-Age=315360000; SameSite=Lax`;

export function hasHardModeUnlockCookie(cookieHeader: string) {
  return cookieHeader.split(';').some((cookie) => cookie.trim() === `${HARD_MODE_UNLOCK_COOKIE_NAME}=1`);
}

export function hasHardModeUnlock(signedIn: boolean, databaseUnlocked: boolean, cookieUnlocked: boolean) {
  return signedIn ? databaseUnlocked : cookieUnlocked;
}


// Called only with the server-owned normal leaderboard entry of the signed-in UID.
export function hasVerifiedNormalRankingEntry(value: unknown) {
  if (!value || typeof value !== 'object') return false;
  const entry = value as { score?: unknown; clearTimeMs?: unknown };
  return typeof entry.score === 'number' && Number.isInteger(entry.score) && entry.score >= 1000 &&
    typeof entry.clearTimeMs === 'number' && Number.isInteger(entry.clearTimeMs) && entry.clearTimeMs > 0;
}
