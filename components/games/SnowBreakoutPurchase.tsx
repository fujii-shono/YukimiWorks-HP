'use client';

import Image from 'next/image';
import { useEffect, useId, useState } from 'react';
import { useFirebaseAuth } from '@/components/auth/FirebaseAuthProvider';

export function SnowBreakoutPurchase() {
  const { firebaseUser, profile } = useFirebaseAuth();
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [waitForLogin, setWaitForLogin] = useState(false);
  const [waitingForCoinPurchase, setWaitingForCoinPurchase] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (waitForLogin && firebaseUser && profile) {
      setWaitForLogin(false);
      setOpen(true);
    }
  }, [firebaseUser, profile, waitForLogin]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get('coinPurchaseForGame') === '1') setWaitingForCoinPurchase(true);
    const result = url.searchParams.get('gamePurchase');
    if (!result) return;
    setNotice(result === 'success' ? '決済が完了しました。購入内容の反映まで少しお待ちください。' : '購入をキャンセルしました。');
    url.searchParams.delete('gamePurchase');
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  }, []);

  useEffect(() => {
    if (!waitingForCoinPurchase) return;
    const restorePurchase = () => {
      setWaitingForCoinPurchase(false);
      if (!profile?.snowBreakoutPurchased) setOpen(true);
      const url = new URL(window.location.href);
      if (url.searchParams.has('coinPurchaseForGame')) {
        url.searchParams.delete('coinPurchaseForGame');
        window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
      }
    };
    window.addEventListener('yukimi:account-modal-closed', restorePurchase);
    return () => window.removeEventListener('yukimi:account-modal-closed', restorePurchase);
  }, [profile?.snowBreakoutPurchased, waitingForCoinPurchase]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const startPurchase = () => {
    setError(null);
    if (!firebaseUser) {
      setWaitForLogin(true);
      window.dispatchEvent(new CustomEvent('yukimi:open-account', { detail: 'login' }));
      return;
    }
    setOpen(true);
  };

  const purchase = async (method: 'coins' | 'yen') => {
    if (!firebaseUser || busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch('/api/games/purchase', {
        method: 'POST',
        headers: { Authorization: `Bearer ${await firebaseUser.getIdToken()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ method }),
      });
      const body = await response.json() as { error?: string; code?: string; url?: string };
      if (!response.ok) {
        if (body.code === 'INSUFFICIENT_COINS') {
          setOpen(false);
          setWaitingForCoinPurchase(true);
          const returnUrl = new URL(window.location.href);
          returnUrl.searchParams.set('coinPurchaseForGame', '1');
          window.dispatchEvent(new CustomEvent('yukimi:open-account', {
            detail: { view: 'coin-purchase', returnTo: `${returnUrl.pathname}${returnUrl.search}` },
          }));
          return;
        }
        throw new Error(body.error || '購入できませんでした。');
      }
      if (body.url) {
        window.location.assign(body.url);
        return;
      }
      setOpen(false);
      setNotice('購入しました。リトライとランキング登録は無料です。');
    } catch (purchaseError) {
      setError(purchaseError instanceof Error ? purchaseError.message : '購入できませんでした。');
    } finally {
      setBusy(false);
    }
  };

  if (profile?.snowBreakoutPurchased) return <>
    <button type="button" className="pixel-button game-purchase-button" disabled>購入済み</button>
    <p className="game-purchase-note">リトライとランキング登録は無料です。</p>
  </>;

  return <>
    <button type="button" className="pixel-button game-purchase-button" onClick={startPurchase}>
      <span>購入</span>
      <span className="game-purchase-price"><Image src="/icons/user/coin.png" alt="コイン" width={20} height={20} className="pixel-image" unoptimized /> 30 ｜ 300円</span>
    </button>
    <p className="game-purchase-note">購入後はリトライとランキング登録でコインを消費しません。ご支援いただけると嬉しいです。</p>
    {notice ? <p role="status" className="game-purchase-note">{notice}</p> : null}
    {open ? <div className="account-modal-overlay" role="presentation" onMouseDown={() => setOpen(false)}>
      <section
        className="account-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button type="button" className="account-modal-close" aria-label="閉じる" onClick={() => setOpen(false)}>×</button>
        <h2 id={titleId}>サンタ・クレースの挑戦を購入</h2>
        <p>購入方法を選んでください。</p>
        <p>青チケットの無料特典は契約中だけです。買い切り購入は期限なく有効で、青チケット契約中も30コインまたは300円が必要です。</p>
        <div className="account-purchases">
          <section>
            <p>現在のコイン：{profile?.coins ?? '確認中'}枚</p>
            <div className="account-purchase-list">
              <button type="button" className="pixel-button" disabled={busy || !profile} onClick={() => void purchase('coins')}><span className="game-purchase-price"><Image src="/icons/user/coin.png" alt="" width={16} height={16} className="pixel-image" unoptimized />30コインで購入</span></button>
              <button type="button" className="pixel-button" disabled={busy || !profile} onClick={() => void purchase('yen')}>300円で購入</button>
            </div>
          </section>
        </div>
        {error ? <p className="form-error" role="alert">{error}</p> : null}
      </section>
    </div> : null}
  </>;
}
