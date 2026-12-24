'use client';

import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getStoredTickets, type AccountPurchaseProduct } from '@/lib/accountPurchaseProducts';
import { getFirebaseServices, isFirebaseConfigured } from '@/lib/firebase/client';
import type { SiteUser } from '@/lib/firebase/types';

const FIREBASE_INITIALIZATION_TIMEOUT_MS = 10_000;

type AuthContextValue = {
  firebaseUser: User | null;
  profile: SiteUser | null;
  loading: boolean;
  profileLoading: boolean;
  authResolved: boolean;
  profileResolved: boolean;
  configured: boolean;
  error: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  retryFirebaseConnection: () => void;
  updateDisplayName: (displayName: string) => Promise<void>;
  updateBackAlleyConfirmation: (confirmed: boolean) => Promise<void>;
  updateAdultConfirmation: (confirmed: boolean) => Promise<void>;
  unlockSnowBreakoutHardMode: () => Promise<void>;
  purchaseProduct: (product: AccountPurchaseProduct, returnTo?: string) => Promise<'debug' | 'redirect'>;
  openBillingPortal: () => Promise<void>;
};

const FirebaseAuthContext = createContext<AuthContextValue | null>(null);

function parseSiteUser(value: unknown): SiteUser | null {
  if (!value || typeof value !== 'object') return null;
  const candidate = value as Partial<SiteUser>;
  const valid =
    typeof candidate.displayName === 'string' &&
    (candidate.plan === 'none' || candidate.plan === 'blue' || candidate.plan === 'night') &&
    typeof candidate.coins === 'number' &&
    (candidate.snowBreakoutPurchased === undefined || typeof candidate.snowBreakoutPurchased === 'boolean') &&
    Array.isArray(candidate.purchasedWorkIds) &&
    (candidate.role === 'user' || candidate.role === 'admin') &&
    (candidate.snowBreakoutControlsUnlockedAt === undefined || (
      typeof candidate.snowBreakoutControlsUnlockedAt === 'object' &&
      candidate.snowBreakoutControlsUnlockedAt !== null &&
      'toMillis' in candidate.snowBreakoutControlsUnlockedAt &&
      typeof candidate.snowBreakoutControlsUnlockedAt.toMillis === 'function'
    )) &&
    (candidate.snowBreakoutHardUnlockedAt === undefined || (
      typeof candidate.snowBreakoutHardUnlockedAt === 'object' &&
      candidate.snowBreakoutHardUnlockedAt !== null &&
      'toMillis' in candidate.snowBreakoutHardUnlockedAt &&
      typeof candidate.snowBreakoutHardUnlockedAt.toMillis === 'function'
    )) &&
    (candidate.tickets === undefined ||
      (Array.isArray(candidate.tickets) && candidate.tickets.every((ticket) => ticket === 'blue' || ticket === 'night')));
  if (!valid) return null;

  return {
    ...candidate,
    backAlleyConfirmed: candidate.backAlleyConfirmed === true,
    adultConfirmed: candidate.adultConfirmed === true,
    tickets: getStoredTickets(candidate as Record<string, unknown>),
  } as SiteUser;
}

async function ensureUserProfile(user: User) {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase が設定されていません。');

  const userRef = doc(services.db, 'users', user.uid);
  const snapshot = await getDoc(userRef);
  if (snapshot.exists()) {
    if (typeof snapshot.data().adultConfirmed !== 'boolean' || typeof snapshot.data().backAlleyConfirmed !== 'boolean') {
      await updateDoc(userRef, {
        adultConfirmed: snapshot.data().adultConfirmed === true,
        backAlleyConfirmed: snapshot.data().backAlleyConfirmed === true,
        updatedAt: serverTimestamp(),
      });
    }
    return;
  }

  await setDoc(userRef, {
    displayName: (user.displayName || 'ゲスト').trim().slice(0, 30),
    plan: 'none',
    tickets: [],
    coins: 10,
    purchasedWorkIds: [],
    role: 'user',
    backAlleyConfirmed: false,
    adultConfirmed: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export function FirebaseAuthProvider({ children }: { children: React.ReactNode }) {
  const configured = isFirebaseConfigured();
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<SiteUser | null>(null);
  const [loading, setLoading] = useState(configured);
  const [profileLoading, setProfileLoading] = useState(false);
  const [authResolved, setAuthResolved] = useState(!configured);
  const [profileResolved, setProfileResolved] = useState(!configured);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setProfile((current) => {
        if (!current) return current;
        const tickets = getStoredTickets(current);
        return tickets.length === current.tickets.length && tickets.every((ticket, index) => ticket === current.tickets[index])
          ? current
          : { ...current, tickets };
      });
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    let receivedState = false;
    let unsubscribe = () => {};
    let initializationTimer = 0;
    const timeout = window.setTimeout(() => {
      if (!active || receivedState) return;
      setLoading(false);
      setError('ログイン状態を確認できませんでした。通信状態を確認して、もう一度お試しください。');
    }, FIREBASE_INITIALIZATION_TIMEOUT_MS);

    const initializeFirebase = () => {
      if (!active) return;
      try {
        const services = getFirebaseServices();
        if (!services) {
          window.clearTimeout(timeout);
          setLoading(false);
          setAuthResolved(true);
          setProfileResolved(true);
          return;
        }

        unsubscribe = onAuthStateChanged(
          services.auth,
          (user) => {
            if (!active) return;
            receivedState = true;
            window.clearTimeout(timeout);
            setFirebaseUser(user);
            setProfile(null);
            setAuthResolved(true);
            setProfileResolved(!user);
            setProfileLoading(Boolean(user));
            setError(null);
            setLoading(false);
          },
          () => {
            if (!active) return;
            receivedState = true;
            window.clearTimeout(timeout);
            setLoading(false);
            setError('ログイン状態を確認できませんでした。通信状態を確認して、もう一度お試しください。');
          },
        );
      } catch {
        window.clearTimeout(timeout);
        setLoading(false);
        setError('ログイン機能を初期化できませんでした。通信状態を確認して、もう一度お試しください。');
      }
    };

    if (window.location.pathname.startsWith('/games/')) {
      initializationTimer = window.setTimeout(initializeFirebase, 250);
    } else {
      initializeFirebase();
    }

    return () => {
      active = false;
      window.clearTimeout(timeout);
      window.clearTimeout(initializationTimer);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    const services = getFirebaseServices();
    if (!services || !firebaseUser) {
      setProfile(null);
      setProfileLoading(false);
      setProfileResolved(true);
      return;
    }

    let active = true;
    let unsubscribeProfile = () => {};
    setProfileResolved(false);
    setProfileLoading(true);
    const timeout = window.setTimeout(() => {
      if (!active) return;
      setProfileLoading(false);
      setError('ユーザー情報を確認できませんでした。通信状態を確認して、もう一度お試しください。');
    }, FIREBASE_INITIALIZATION_TIMEOUT_MS);

    void ensureUserProfile(firebaseUser)
      .then(() => {
        if (!active) return;
        unsubscribeProfile = onSnapshot(
          doc(services.db, 'users', firebaseUser.uid),
          (snapshot) => {
            const data = snapshot.data({ serverTimestamps: 'estimate' });
            setProfile(parseSiteUser(data));
            setProfileResolved(true);
            setProfileLoading(false);
            window.clearTimeout(timeout);
            setError(null);
          },
          () => {
            setError('ユーザー情報を読み込めませんでした。');
            setProfileLoading(false);
            window.clearTimeout(timeout);
          },
        );
      })
      .catch(() => {
        if (!active) return;
        setError('ユーザー情報を作成できませんでした。');
        setProfileLoading(false);
        window.clearTimeout(timeout);
      });

    return () => {
      active = false;
      window.clearTimeout(timeout);
      unsubscribeProfile();
    };
  }, [firebaseUser]);

  const retryFirebaseConnection = useCallback(() => {
    window.location.reload();
  }, []);

  const signIn = useCallback(async () => {
    const services = getFirebaseServices();
    if (!services) {
      setError('Firebase の環境変数が設定されていません。');
      return;
    }

    setError(null);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      const credential = await signInWithPopup(services.auth, provider);
      // SafariでAuth observerの通知が遅延しても、Popup成功結果を直ちに画面へ反映する。
      setFirebaseUser(credential.user);
      setProfile(null);
      setAuthResolved(true);
      setProfileResolved(false);
      setProfileLoading(true);
      setLoading(false);
    } catch (signInError) {
      const code = typeof signInError === 'object' && signInError && 'code' in signInError ? String(signInError.code) : '';
      if (code !== 'auth/popup-closed-by-user') {
        setError(code === 'auth/network-request-failed' ? 'ログイン通信に失敗しました。通信状態を確認して、もう一度お試しください。' : 'Googleログインに失敗しました。もう一度お試しください。');
      }
    }
  }, []);

  const signOut = useCallback(async () => {
    const services = getFirebaseServices();
    if (!services) return;
    setError(null);
    await firebaseSignOut(services.auth);
  }, []);

  const updateDisplayName = useCallback(
    async (displayName: string) => {
      const services = getFirebaseServices();
      const normalizedName = displayName.trim();
      if (!services || !firebaseUser) throw new Error('ログインが必要です。');
      if (!normalizedName || normalizedName.length > 30) throw new Error('名前は1〜30文字で入力してください。');

      await updateDoc(doc(services.db, 'users', firebaseUser.uid), {
        displayName: normalizedName,
        updatedAt: serverTimestamp(),
      });
    },
    [firebaseUser],
  );

  const updateAdultConfirmation = useCallback(async (confirmed: boolean) => {
    const services = getFirebaseServices();
    if (!services || !firebaseUser) throw new Error('ログインが必要です。');
    await updateDoc(doc(services.db, 'users', firebaseUser.uid), {
      adultConfirmed: confirmed,
      updatedAt: serverTimestamp(),
    });
  }, [firebaseUser]);

  const updateBackAlleyConfirmation = useCallback(async (confirmed: boolean) => {
    const services = getFirebaseServices();
    if (!services || !firebaseUser) throw new Error('ログインが必要です。');
    await updateDoc(doc(services.db, 'users', firebaseUser.uid), {
      backAlleyConfirmed: confirmed,
      updatedAt: serverTimestamp(),
    });
  }, [firebaseUser]);

  const unlockSnowBreakoutHardMode = useCallback(async () => {
    const services = getFirebaseServices();
    if (!services || !firebaseUser) throw new Error('ログインが必要です。');
    await updateDoc(doc(services.db, 'users', firebaseUser.uid), {
      snowBreakoutHardUnlockedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }, [firebaseUser]);

  const purchaseProduct = useCallback(
    async (product: AccountPurchaseProduct, returnTo?: string) => {
      const services = getFirebaseServices();
      if (!services || !firebaseUser) throw new Error('ログインが必要です。');

      const response = await fetch('/api/account/checkout', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${await firebaseUser.getIdToken()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ product, returnTo }),
      });
      const result = (await response.json()) as { debug?: boolean; url?: string; error?: string };
      if (!response.ok) throw new Error(result.error || '購入処理に失敗しました。');
      if (result.debug) return 'debug';
      if (!result.url) throw new Error('Stripeの購入画面URLを取得できませんでした。');

      window.location.assign(result.url);
      return 'redirect';
    },
    [firebaseUser],
  );

  const openBillingPortal = useCallback(async () => {
    if (!firebaseUser) throw new Error('ログインが必要です。');
    const response = await fetch('/api/account/portal', {
      method: 'POST',
      headers: { Authorization: `Bearer ${await firebaseUser.getIdToken()}` },
    });
    const result = (await response.json()) as { url?: string; error?: string };
    if (!response.ok || !result.url) throw new Error(result.error || '契約管理画面を開けませんでした。');
    window.location.assign(result.url);
  }, [firebaseUser]);

  const value = useMemo(
    () => ({
      firebaseUser,
      profile,
      loading,
      profileLoading,
      authResolved,
      profileResolved,
      configured,
      error,
      signIn,
      signOut,
      retryFirebaseConnection,
      updateDisplayName,
      updateBackAlleyConfirmation,
      updateAdultConfirmation,
      unlockSnowBreakoutHardMode,
      purchaseProduct,
      openBillingPortal,
    }),
    [authResolved, configured, error, firebaseUser, loading, openBillingPortal, profile, profileLoading, profileResolved, purchaseProduct, retryFirebaseConnection, signIn, signOut, unlockSnowBreakoutHardMode, updateAdultConfirmation, updateBackAlleyConfirmation, updateDisplayName],
  );

  return <FirebaseAuthContext.Provider value={value}>{children}</FirebaseAuthContext.Provider>;
}

export function useFirebaseAuth() {
  const context = useContext(FirebaseAuthContext);
  if (!context) throw new Error('useFirebaseAuth must be used inside FirebaseAuthProvider.');
  return context;
}
