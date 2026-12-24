export const HARD_MODE_UNLOCK_COOKIE_NAME = 'snow-breakout-hard-unlocked';
export const HARD_MODE_UNLOCK_COOKIE = `${HARD_MODE_UNLOCK_COOKIE_NAME}=1; Path=/games; Max-Age=315360000; SameSite=Lax`;

export function hasHardModeUnlockCookie(cookieHeader: string) {
  return cookieHeader.split(';').some((cookie) => cookie.trim() === `${HARD_MODE_UNLOCK_COOKIE_NAME}=1`);
}

export function hasHardModeUnlock(signedIn: boolean, databaseUnlocked: boolean, cookieUnlocked: boolean) {
  return signedIn ? databaseUnlocked : cookieUnlocked;
}
