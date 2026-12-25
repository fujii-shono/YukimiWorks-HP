'use client';

import { notFound } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { useFirebaseAuth } from '@/components/auth/FirebaseAuthProvider';
import { RestrictedLink as Link } from '@/components/ui/RestrictedLink';
import { hasHardModeUnlock, hasHardModeUnlockCookie } from '@/lib/games/snowBreakoutUnlock';

function useHardModeAccess(testMode: boolean) {
  const { firebaseUser, profile, authResolved, profileResolved, error } = useFirebaseAuth();
  const [cookieUnlocked, setCookieUnlocked] = useState<boolean | null>(null);
  const [rankAccess, setRankAccess] = useState<{ uid: string; status: 'unlocked' | 'locked' | 'error' } | null>(null);
  const databaseUnlocked = Boolean(profile?.snowBreakoutHardUnlockedAt);

  useEffect(() => {
    if (authResolved && !firebaseUser) setCookieUnlocked(hasHardModeUnlockCookie(document.cookie));
  }, [authResolved, firebaseUser]);

  useEffect(() => {
    if (testMode || !authResolved || !profileResolved || !firebaseUser || databaseUnlocked) return;
    let active = true;
    const uid = firebaseUser.uid;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10_000);
    setRankAccess(null);
    void (async () => {
      try {
        const response = await fetch('/api/games/hard-mode-access', {
          headers: { Authorization: `Bearer ${await firebaseUser.getIdToken()}` },
          signal: controller.signal, cache: 'no-store',
        });
        const result = await response.json() as { unlocked?: boolean };
        if (!response.ok || typeof result.unlocked !== 'boolean') throw new Error('ACCESS_CHECK_FAILED');
        if (active) setRankAccess({ uid, status: result.unlocked ? 'unlocked' : 'locked' });
      } catch {
        if (active) setRankAccess({ uid, status: 'error' });
      } finally {
        window.clearTimeout(timeout);
      }
    })();
    return () => { active = false; controller.abort(); window.clearTimeout(timeout); };
  }, [authResolved, databaseUnlocked, firebaseUser, profileResolved, testMode]);

  if (testMode) return 'unlocked';
  if (!authResolved || (firebaseUser && !profileResolved)) return error ? 'error' : 'loading';
  if (firebaseUser && !databaseUnlocked) return rankAccess?.uid === firebaseUser.uid ? rankAccess.status : 'loading';
  if (!firebaseUser && cookieUnlocked === null) return 'loading';
  return hasHardModeUnlock(Boolean(firebaseUser), databaseUnlocked, cookieUnlocked === true) ? 'unlocked' : 'locked';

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
