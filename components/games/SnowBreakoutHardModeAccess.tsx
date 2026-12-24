'use client';

import { notFound } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { useFirebaseAuth } from '@/components/auth/FirebaseAuthProvider';
import { RestrictedLink as Link } from '@/components/ui/RestrictedLink';
import { hasHardModeUnlock, hasHardModeUnlockCookie } from '@/lib/games/snowBreakoutUnlock';

function useHardModeAccess(testMode: boolean) {
  const { firebaseUser, profile, authResolved, profileResolved, error } = useFirebaseAuth();
  const [cookieUnlocked, setCookieUnlocked] = useState<boolean | null>(null);

  useEffect(() => {
    if (authResolved && !firebaseUser) setCookieUnlocked(hasHardModeUnlockCookie(document.cookie));
  }, [authResolved, firebaseUser]);

  if (testMode) return 'unlocked';
  if (!authResolved || (firebaseUser && !profileResolved)) return error ? 'error' : 'loading';
  if (!firebaseUser && cookieUnlocked === null) return 'loading';
  return hasHardModeUnlock(Boolean(firebaseUser), Boolean(profile?.snowBreakoutHardUnlockedAt), cookieUnlocked === true)
    ? 'unlocked' : 'locked';
}

export function SnowBreakoutHardModeLink({ gameId, testMode }: { gameId: string; testMode: boolean }) {
  const access = useHardModeAccess(testMode);
  if (access !== 'unlocked') return null;
  return (
    <Link href={`/games/${gameId}/play?mode=hard`} className="pixel-button browser-game-boss-start-button">
      ハードモード
    </Link>
  );
}

export function SnowBreakoutHardModeGate({ testMode, children }: { testMode: boolean; children: ReactNode }) {
  const access = useHardModeAccess(testMode);
  if (access === 'loading') return null;
  if (access === 'error') return <p>ログイン状態を確認できませんでした。ページを再読み込みしてください。</p>;
  if (access === 'locked') notFound();
  return children;
}
