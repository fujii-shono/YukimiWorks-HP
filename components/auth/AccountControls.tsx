'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useFirebaseAuth } from '@/components/auth/FirebaseAuthProvider';
import type { AccountPurchaseProduct } from '@/lib/accountPurchaseProducts';

const OPEN_ACCOUNT_EVENT = 'yukimi:open-account';
const CLOSE_ACCOUNT_EVENT = 'yukimi:close-account';
const ACCOUNT_MODAL_CLOSED_EVENT = 'yukimi:account-modal-closed';
const COMPACT_ACCOUNT_STATUS_KEY = 'yukimi-account-status-compact';

export function LoginEntryButton() {
  const pathname = usePathname();
  const { firebaseUser, profile, loading } = useFirebaseAuth();
  const adminHref = '/circle/admin';

  if (!loading && firebaseUser && profile?.role === 'admin') {
    return (
      <Link href={adminHref} className="sidebar-login-button">
        管理画面
      </Link>
    );
  }

  return (
    <button
      type="button"
      className="sidebar-login-button"
      disabled={loading}
      onClick={() => window.dispatchEvent(new CustomEvent(OPEN_ACCOUNT_EVENT, { detail: firebaseUser ? 'settings' : 'login' }))}
    >
      {firebaseUser ? 'アカウント' : 'ログイン'}
    </button>
  );
}

export function AccountControls() {
  const pathname = usePathname();
  const titleId = useId();
  const {
    firebaseUser,
    profile,
    loading,
    profileLoading,
    configured,
    error,
    signIn,
    signOut,
    retryFirebaseConnection,
    updateDisplayName,
    updateAdultConfirmation,
    purchaseProduct,
    openBillingPortal,
  } = useFirebaseAuth();
  const [modal, setModal] = useState<'login' | 'settings' | 'coin-purchase' | null>(null);
  const previousModal = useRef<typeof modal>(null);
  const [displayName, setDisplayName] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [purchasing, setPurchasing] = useState<AccountPurchaseProduct | null>(null);
  const [purchaseNotice, setPurchaseNotice] = useState<string | null>(null);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);
  const [adultConfirmationSaving, setAdultConfirmationSaving] = useState(false);
  const [adultConfirmationError, setAdultConfirmationError] = useState<string | null>(null);
  const [compactAccountStatus, setCompactAccountStatus] = useState(false);
  const [purchaseReturnTo, setPurchaseReturnTo] = useState<string | undefined>(undefined);
  const [retryCoinPurchase, setRetryCoinPurchase] = useState(false);

  useEffect(() => {
    try {
      setCompactAccountStatus(window.localStorage.getItem(COMPACT_ACCOUNT_STATUS_KEY) === 'true');
    } catch {
      setCompactAccountStatus(false);
    }
  }, []);

  useEffect(() => {
    const openAccount = (event: Event) => {
      const detail = event instanceof CustomEvent ? event.detail as unknown : null;
      const detailView = detail && typeof detail === 'object' && 'view' in detail ? detail.view : detail;
      const requested = detailView === 'coin-purchase' ? 'coin-purchase' : detailView === 'settings' ? 'settings' : 'login';
      const returnTo = detail && typeof detail === 'object' && 'returnTo' in detail && typeof detail.returnTo === 'string' ? detail.returnTo : undefined;
      setPurchaseReturnTo(returnTo);
      setRetryCoinPurchase(requested === 'coin-purchase' && Boolean(returnTo?.includes('retryPurchase=1')));
      setModal(firebaseUser && requested === 'login' ? 'settings' : requested);
    };
    window.addEventListener(OPEN_ACCOUNT_EVENT, openAccount);
    const closeAccount = () => setModal(null);
    window.addEventListener(CLOSE_ACCOUNT_EVENT, closeAccount);
    return () => {
      window.removeEventListener(OPEN_ACCOUNT_EVENT, openAccount);
      window.removeEventListener(CLOSE_ACCOUNT_EVENT, closeAccount);
    };
  }, [firebaseUser]);

  useEffect(() => {
    if (profile) setDisplayName(profile.displayName);
  }, [profile]);

  useEffect(() => {
    if (previousModal.current === 'coin-purchase' && modal === null) {
      window.dispatchEvent(new Event(ACCOUNT_MODAL_CLOSED_EVENT));
    }
    previousModal.current = modal;
  }, [modal]);

  useEffect(() => {
    if (!modal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setModal(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [modal]);

  useEffect(() => {
    if (!firebaseUser && (modal === 'settings' || modal === 'coin-purchase')) setModal('login');
  }, [firebaseUser, modal]);

  useEffect(() => {
    if (firebaseUser && modal === 'login') setModal(null);
  }, [firebaseUser, modal]);

  useEffect(() => {
    if (!firebaseUser || !profile) return;
    const url = new URL(window.location.href);
    const purchaseResult = url.searchParams.get('purchase');
    const gameCoinPurchase = url.searchParams.get('coinPurchaseForGame') === '1';
    if (!purchaseResult && !gameCoinPurchase) return;

    const retryPurchase = url.searchParams.get('retryPurchase') === '1';
    setRetryCoinPurchase(retryPurchase);
    if (gameCoinPurchase) {
      const returnUrl = new URL(url);
      returnUrl.searchParams.delete('purchase');
      setPurchaseReturnTo(`${returnUrl.pathname}${returnUrl.search}`);
    }
    setModal(retryPurchase || gameCoinPurchase ? 'coin-purchase' : 'settings');
    if (purchaseResult === 'success') {
      setPurchaseNotice('決済が完了しました。購入内容の反映まで少しお待ちください。');
    } else if (purchaseResult === 'canceled') {
      setPurchaseNotice('購入をキャンセルしました。');
    }
    url.searchParams.delete('purchase');
    url.searchParams.delete('retryPurchase');
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  }, [firebaseUser, profile]);

  const submitName = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await updateDisplayName(displayName);
    } catch (updateError) {
      setFormError(updateError instanceof Error ? updateError.message : '名前を更新できませんでした。');
    } finally {
      setSaving(false);
    }
  };

  const changeAdultConfirmation = (checked: boolean) => {
    if (checked && !window.confirm('18歳以上ですか？')) return;
    setAdultConfirmationSaving(true);
    setAdultConfirmationError(null);
    void updateAdultConfirmation(checked)
      .catch(() => setAdultConfirmationError('R18作品の表示設定を更新できませんでした。'))
      .finally(() => setAdultConfirmationSaving(false));
  };

  const changeCompactAccountStatus = (checked: boolean) => {
    setCompactAccountStatus(checked);
    try {
      window.localStorage.setItem(COMPACT_ACCOUNT_STATUS_KEY, checked ? 'true' : 'false');
    } catch {
      // localStorageを利用できない場合も、現在のタブでは設定を反映する。
    }
  };

  const purchase = async (product: AccountPurchaseProduct, label: string) => {
    setPurchasing(product);
    setPurchaseError(null);
    setPurchaseNotice(null);
    try {
      const result = await purchaseProduct(product, purchaseReturnTo);
      if (result === 'debug') setPurchaseNotice(`${label}をデバッグ購入しました。`);
    } catch (purchaseError) {
      setPurchaseError(purchaseError instanceof Error ? purchaseError.message : '購入状態を更新できませんでした。');
    } finally {
      setPurchasing(null);
    }
  };

  const manageSubscription = async () => {
    setPurchasing('blue-ticket');
    setPurchaseError(null);
    try {
      await openBillingPortal();
    } catch (portalError) {
      setPurchaseError(portalError instanceof Error ? portalError.message : '契約管理画面を開けませんでした。');
      setPurchasing(null);
    }
  };

  const isAdmin = profile?.role === 'admin';
  const hasBlueTicket = profile?.tickets.includes('blue') || false;
  const hasNightTicket = profile?.tickets.includes('night') || false;
  const adminHref = '/circle/admin';
  const isCorporatePage =
    pathname === '/' ||
    pathname === '/about' ||
    pathname === '/contact' ||
    pathname.startsWith('/contact/') ||
    pathname.startsWith('/products') ||
    pathname.startsWith('/tech-notes') ||
    pathname.startsWith('/kakaritsuke') ||
    pathname.startsWith('/sales-links');
  const isGamePlayPage = /^\/games\/[^/]+\/play$/.test(pathname);
  const coinPurchasePanel = profile ? (
    <section>
      <h3 className="account-purchase-label"><Image src="/icons/user/coin.png" alt="" width={16} height={16} className="account-item-icon pixel-image" unoptimized />コイン購入</h3>
      <p>現在：{profile.coins}枚</p>
      <div className="account-purchase-list">
        <div className="account-purchase-row">
          <span>コイン10枚</span><span>100円</span>
          <button type="button" disabled={purchasing !== null} onClick={() => void purchase('coin-10', 'コイン10枚')}>購入</button>
        </div>
        <div className="account-purchase-row">
          <span>コイン100+10枚</span><span>1000円</span>
          <button type="button" disabled={purchasing !== null} onClick={() => void purchase('coin-110', 'コイン100+10枚')}>購入</button>
        </div>
      </div>
    </section>
  ) : null;

  if (isCorporatePage) return null;

  return (
    <>
      {!isGamePlayPage && !loading && firebaseUser && profile ? (
        <div className={`account-status${compactAccountStatus ? ' is-compact' : ''}`} aria-label="ログイン中のアカウント情報">
          {!compactAccountStatus ? <>
            <span className="account-welcome">
              ようこそ {isAdmin ? '管理者' : ''}{profile.displayName}さん
            </span>
            {!isAdmin && hasBlueTicket ? (
              <Image src="/icons/user/blue-ticket.png" alt="青チケット" width={16} height={16} className="account-item-icon pixel-image" unoptimized />
            ) : null}
            {!isAdmin && hasNightTicket ? (
              <Image src="/icons/user/yoru-ticket.png" alt="夜チケット" width={16} height={16} className="account-item-icon pixel-image" unoptimized />
            ) : null}
            {!isAdmin ? (
              <span className="account-coins" aria-label={`コイン ${profile.coins}枚`}>
                <Image src="/icons/user/coin.png" alt="" width={16} height={16} className="account-item-icon pixel-image" unoptimized />
                <span>{profile.coins}枚</span>
              </span>
            ) : null}
          </> : null}
          <button type="button" className="account-settings-button" aria-label="設定を開く" title="設定" onClick={() => { setPurchaseReturnTo(undefined); setModal('settings'); }}>
            <Image src="/icons/default/tools.png" alt="" width={32} height={32} className="account-settings-icon pixel-image" unoptimized />
          </button>
        </div>
      ) : null}

      {modal ? (
        <div className="account-modal-overlay" role="presentation" onMouseDown={() => setModal(null)}>
          <section
            className="account-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button type="button" className="account-modal-close" aria-label="閉じる" onClick={() => setModal(null)}>
              ×
            </button>

            {modal === 'login' ? (
              <>
                <h2 id={titleId}>ログイン</h2>
                <p>Googleアカウントでログインすると、名前・プラン・コイン情報をこのサイトで利用できます。</p>
                {!configured ? <p className="form-error">Firebase の環境変数が未設定です。READMEをご確認ください。</p> : null}
                {error ? <p className="form-error">{error}</p> : null}
                {error && configured ? <button type="button" onClick={retryFirebaseConnection}>接続を再確認</button> : null}
                <button type="button" className="pixel-button account-google-button" disabled={!configured || loading} onClick={() => void signIn()}>
                  Googleでログイン
                </button>
              </>
            ) : modal === 'coin-purchase' ? (
              <>
                <h2 id={titleId}>コインが足りません</h2>
                <p>{retryCoinPurchase
                  ? 'リトライにはコイン1枚が必要です。コインを購入すると、自動でリトライを開始します。'
                  : 'この作品の購入にはコイン30枚が必要です。コインを購入後、もう一度作品の購入をお試しください。'}</p>
                {profileLoading ? <p>コイン残高を読み込んでいます…</p> : (
                  <div className="account-purchases">
                    {coinPurchasePanel}
                    <section>
                      <h3 className="account-purchase-label"><Image src="/icons/user/blue-ticket.png" alt="" width={16} height={16} className="account-item-icon pixel-image" unoptimized />青チケットもおすすめ</h3>
                      <p>有効期間中はサンタ・クレースのリトライとランキング登録が無料になり、毎月30コインも受け取れます。買い切り購入には30コインが必要です。</p>
                      <div className="account-purchase-row">
                        <span>青チケット</span><span>500円/月</span>
                        <button type="button" disabled={purchasing !== null || hasBlueTicket} onClick={() => void purchase('blue-ticket', '青チケット')}>{hasBlueTicket ? '購入済み' : '購入'}</button>
                      </div>
                    </section>
                  </div>
                )}
                {process.env.NEXT_PUBLIC_STRIPE_PURCHASE_DEBUG === 'true' ? (
                  <p className="account-purchase-note">現在はデバッグ購入モードです。</p>
                ) : null}
                {purchaseNotice ? <p className="form-success" role="status">{purchaseNotice}</p> : null}
                {purchaseError ? <p className="form-error">{purchaseError}</p> : null}
              </>
            ) : (
              <>
                <h2 id={titleId}>設定</h2>
                {profileLoading ? (
                  <p>ユーザー情報を読み込んでいます…</p>
                ) : !profile ? (
                  <>
                    <p className="form-error">{error || 'ユーザー情報を読み込めませんでした。'}</p>
                    <button type="button" className="pixel-button" onClick={retryFirebaseConnection}>接続を再確認</button>
                  </>
                ) : (
                  <>
                    <form className="account-settings-form" onSubmit={submitName}>
                      <label htmlFor="account-display-name">名前変更</label>
                      <div className="account-name-row">
                        <input
                          id="account-display-name"
                          value={displayName}
                          maxLength={30}
                          required
                          onChange={(event) => setDisplayName(event.target.value)}
                        />
                        <button type="submit" className="pixel-button" disabled={saving}>
                          {saving ? '保存中…' : '保存'}
                        </button>
                      </div>
                      {formError ? <p className="form-error">{formError}</p> : null}
                    </form>

                    <section className="account-display-setting">
                      <label>
                        <input type="checkbox" checked={compactAccountStatus} onChange={(event) => changeCompactAccountStatus(event.target.checked)} />
                        設定アイコンだけ表示
                      </label>
                      <p>この設定はこのブラウザにだけ保存されます。</p>
                    </section>

                    <section className="account-adult-setting">
                      <label className="account-adult-confirmation">
                        <input type="checkbox" checked={profile.adultConfirmed} disabled={adultConfirmationSaving} onChange={(event) => changeAdultConfirmation(event.target.checked)} />
                        R18作品を表示する
                      </label>
                      {adultConfirmationError ? <p className="form-error">{adultConfirmationError}</p> : null}
                    </section>

                    {isAdmin ? (
                      <Link className="pixel-button account-admin-link" href={adminHref} onClick={() => setModal(null)}>
                        管理画面へ
                      </Link>
                    ) : null}
                    <div className="account-purchases">
                      {process.env.NEXT_PUBLIC_STRIPE_PURCHASE_DEBUG === 'true' ? (
                        <p className="account-purchase-note">現在はデバッグ購入モードです。</p>
                      ) : null}
                      {coinPurchasePanel}
                      <section>
                        <h3>チケット購入</h3>
                        <div className="account-purchase-list">
                          <div className="account-purchase-row">
                            <span className="account-purchase-label">
                              <Image src="/icons/user/blue-ticket.png" alt="" width={16} height={16} className="account-item-icon pixel-image" unoptimized />
                              <span>青チケット（ゲーム遊び放題+コイン30枚）</span>
                            </span>
                            <span>500円/月</span>
                            <button type="button" disabled={purchasing !== null || hasBlueTicket} onClick={() => void purchase('blue-ticket', '青チケット')}>
                              {hasBlueTicket ? '購入済み' : '購入'}
                            </button>
                          </div>
                          <div className="account-purchase-row">
                            <span className="account-purchase-label">
                              <Image src="/icons/user/yoru-ticket.png" alt="" width={16} height={16} className="account-item-icon pixel-image" unoptimized />
                              <span>夜チケット（R18作品遊び放題）</span>
                            </span>
                            <span>1000円/月</span>
                            <button type="button" disabled={purchasing !== null || hasNightTicket} onClick={() => void purchase('night-ticket', '夜チケット')}>
                              {hasNightTicket ? '購入済み' : '購入'}
                            </button>
                          </div>
                        </div>
                        {process.env.NEXT_PUBLIC_STRIPE_PURCHASE_DEBUG !== 'true' && (hasBlueTicket || hasNightTicket) ? (
                          <button type="button" className="account-portal-button" disabled={purchasing !== null} onClick={() => void manageSubscription()}>
                            契約内容・解約を管理
                          </button>
                        ) : null}
                      </section>
                      {purchaseNotice ? <p className="form-success" role="status">{purchaseNotice}</p> : null}
                      {purchaseError ? <p className="form-error">{purchaseError}</p> : null}
                    </div>

                    <button
                      type="button"
                      className="account-signout-button"
                      onClick={() => void signOut().then(() => setModal(null))}
                    >
                      ログアウト
                    </button>
                  </>
                )}
              </>
            )}
          </section>
        </div>
      ) : null}
    </>
  );
}
