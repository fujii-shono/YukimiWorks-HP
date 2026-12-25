'use client';

import Image from 'next/image';
import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useFirebaseAuth } from '@/components/auth/FirebaseAuthProvider';
import { hasActiveTicket } from '@/lib/accountPurchaseProducts';
import { formatSnowBreakoutClearTime } from '@/lib/games/snowBreakout';
import {
  GAME_RANKING_COIN_COST,
  GAME_RANKING_MODES,
  type GameRankingMode,
  type PendingGameRankingResult,
  type PersonalGameRankingEntry,
  type PublicGameRankingEntry,
} from '@/lib/games/rankings';
const OPEN_ACCOUNT_EVENT = 'yukimi:open-account';
const RANKING_TABS = [GAME_RANKING_MODES.snowBreakoutNormal, GAME_RANKING_MODES.snowBreakoutHard];

export function SnowBreakoutRankingDialog({
  result,
  onClose,
  onSubmitted,
  mode = GAME_RANKING_MODES.snowBreakoutNormal,
}: {
  result?: PendingGameRankingResult | null;
  onClose: () => void;
  onSubmitted?: () => void;
  mode?: GameRankingMode;
}) {
  const titleId = useId();
  const { firebaseUser, profile, profileLoading, configured, signIn, signOut } = useFirebaseAuth();
  const [displayName, setDisplayName] = useState('');
  const [entries, setEntries] = useState<PublicGameRankingEntry[]>([]);
  const [mine, setMine] = useState<PersonalGameRankingEntry | null>(null);
  const [loadingEntries, setLoadingEntries] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [improved, setImproved] = useState(false);
  const [improvedScore, setImprovedScore] = useState(false);
  const [coinsConsumed, setCoinsConsumed] = useState<number | null>(null);
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [insufficientCoins, setInsufficientCoins] = useState(false);
  const resultMode = RANKING_TABS.find((tab) => tab.modeId === result?.modeId) ?? mode;
  const [activeMode, setActiveMode] = useState<GameRankingMode>(resultMode);
  const latestEntriesRequest = useRef(0);
  const gameId = activeMode.gameId;
  const modeId = activeMode.modeId;
  const rulesVersion = activeMode.rulesVersion;
  const freeRanking = profile?.snowBreakoutPurchased === true || (profile !== null && hasActiveTicket(profile, 'blue'));

  const selectRankingMode = (nextMode: GameRankingMode) => {
    if (activeMode.modeId === nextMode.modeId) return;
    latestEntriesRequest.current += 1;
    setEntries([]);
    setMine(null);
    setLoadingEntries(true);
    setActiveMode(nextMode);
  };

  const loadEntries = useCallback(async () => {
    const requestId = ++latestEntriesRequest.current;
    setLoadingEntries(true);
    try {
      const query = new URLSearchParams({
        gameId,
        modeId,
        rulesVersion,
      });
      const headers: HeadersInit = {};
      if (firebaseUser) {
        try {
          headers.Authorization = `Bearer ${await firebaseUser.getIdToken(true)}`;
        } catch {
          // トークンを更新できない場合も公開ランキングは表示する。
        }
      }
      const response = await fetch(`/api/games/leaderboard?${query}`, { headers, cache: 'no-store' });
      const body = await response.json() as { entries?: PublicGameRankingEntry[]; mine?: PersonalGameRankingEntry | null };
      if (requestId !== latestEntriesRequest.current) return;
      setEntries(response.ok && Array.isArray(body.entries) ? body.entries : []);
      setMine(response.ok ? body.mine ?? null : null);
    } catch {
      if (requestId !== latestEntriesRequest.current) return;
      setEntries([]);
      setMine(null);
    } finally {
      if (requestId === latestEntriesRequest.current) setLoadingEntries(false);
    }
  }, [firebaseUser, gameId, modeId, rulesVersion]);

  useEffect(() => {
    void loadEntries();
  }, [loadEntries]);

  useEffect(() => {
    if (profile) setDisplayName(profile.displayName);
  }, [profile]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!result || !firebaseUser || !profile) return;
    setSubmitting(true);
    setError(null);
    setInsufficientCoins(false);
    try {
      const sendSubmission = async (forceRefresh: boolean) => {
        const response = await fetch('/api/games/runs/submit', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${await firebaseUser.getIdToken(forceRefresh)}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ token: result.ticket.token, displayName, replay: result, expectedFree: freeRanking }),
        });
        const body = await response.json() as { error?: string; code?: string; improvesBest?: boolean; improvesScore?: boolean; coinsConsumed?: number; alreadySubmitted?: boolean };
        return { response, body };
      };

      let submission = await sendSubmission(false);
      if (submission.response.status === 401) {
        try {
          submission = await sendSubmission(true);
        } catch {
          await signOut();
          throw new Error('ログインの有効期限が切れました。もう一度ログインしてください。');
        }
      }
      if (submission.response.status === 401) {
        await signOut();
        throw new Error('ログインの有効期限が切れました。もう一度ログインしてください。');
      }
      const { response, body } = submission;
      if (!response.ok) {
        if (body.code === 'INSUFFICIENT_COINS') setInsufficientCoins(true);
        throw new Error(body.error || 'ランキングへ登録できませんでした。');
      }
      setImproved(body.improvesBest === true);
      setImprovedScore(body.improvesScore === true);
      setCoinsConsumed(typeof body.coinsConsumed === 'number' ? body.coinsConsumed : null);
      setAlreadySubmitted(body.alreadySubmitted === true);
      setSubmitted(true);
      if (activeMode.modeId === resultMode.modeId) await loadEntries();
      else selectRankingMode(resultMode);
      onSubmitted?.();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'ランキングへ登録できませんでした。');
    } finally {
      setSubmitting(false);
    }
  };

  const openPurchases = () => {
    window.dispatchEvent(new CustomEvent(OPEN_ACCOUNT_EVENT, {
      detail: { view: 'settings', returnTo: `${window.location.pathname}${window.location.search}` },
    }));
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, selectedModeId: string) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const nextMode = selectedModeId === GAME_RANKING_MODES.snowBreakoutNormal.modeId
      ? GAME_RANKING_MODES.snowBreakoutHard
      : GAME_RANKING_MODES.snowBreakoutNormal;
    selectRankingMode(nextMode);
    event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`[data-mode-id="${nextMode.modeId}"]`)?.focus();
  };

  return (
    <div className="game-ranking-overlay" role="presentation">
      <section className="game-ranking-dialog" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <h2 id={titleId}>{result ? 'ランキング登録' : 'ランキング'}</h2>
        {result ? <>
          <div className="game-ranking-result">
            <span>SCORE {result.score}</span>
            <span>TIME {formatSnowBreakoutClearTime(result.clearTimeMs, false)}</span>
          </div>
          <p className="game-ranking-cost">
            <Image src="/icons/user/coin.png" alt="コイン" width={24} height={24} className="pixel-image" unoptimized />
            <span>{freeRanking ? '買い切り購入または青チケットの特典で登録は無料です。' : `初回またはベストスコア更新時のみコイン${GAME_RANKING_COIN_COST}枚を消費します。同点・下回った場合は無料です。`}</span>
          </p>
        </> : null}

        {result && !firebaseUser ? (
          <div className="game-ranking-auth">
            <p>ランキングへ登録するにはログインが必要です。ログイン後もこのスコアは維持されます。</p>
            <button type="button" className="pixel-button" disabled={!configured} onClick={() => void signIn()}>
              Googleでログイン
            </button>
          </div>
        ) : result && (profileLoading || !profile) ? (
          <p>アカウント情報を読み込んでいます…</p>
        ) : result && submitted ? (
          <div className="game-ranking-submitted" role="status">
            <p>{alreadySubmitted
              ? 'このプレイ記録はすでに送信済みです。追加のコイン消費はありません。'
              : improved && !improvedScore
                ? 'ベストスコアと同点ですが、クリアタイムを更新しました。コインは消費されません。'
                : !improved
                  ? '今回のスコアは自己ベスト以下のため、コインは消費されません。'
                  : 'ベストスコアをランキングへ登録しました。'}</p>
            {improved && improvedScore && !alreadySubmitted && coinsConsumed !== null ? <p>{coinsConsumed > 0 ? `コイン${coinsConsumed}枚を消費しました。` : 'コインは消費されません。'}</p> : null}
          </div>
        ) : result && profile ? (
          <form className="game-ranking-form" onSubmit={submit}>
            <label htmlFor="game-ranking-name">ランキングに表示する名前</label>
            <input
              id="game-ranking-name"
              value={displayName}
              minLength={1}
              maxLength={30}
              required
              onChange={(event) => setDisplayName(event.target.value)}
            />
            <p className="game-ranking-balance">現在のコイン：{profile.coins}枚</p>
            <button type="submit" className="pixel-button" disabled={submitting}>
              {submitting ? '検証中…' : freeRanking ? '無料で登録' : 'ランキングに送信'}
            </button>
            {insufficientCoins ? (
              <button type="button" className="pixel-button" onClick={openPurchases}>コイン購入画面を開く</button>
            ) : null}
          </form>
        ) : null}

        {error ? <p className="form-error" role="alert">{error}</p> : null}

        <div className="game-ranking-tabs" role="tablist" aria-label="ランキングのモード">
          {RANKING_TABS.map((tab) => (
            <button
              key={tab.modeId}
              id={`${titleId}-${tab.modeId}-tab`}
              type="button"
              role="tab"
              data-mode-id={tab.modeId}
              aria-selected={activeMode.modeId === tab.modeId}
              aria-controls={`${titleId}-ranking-panel`}
              tabIndex={activeMode.modeId === tab.modeId ? 0 : -1}
              onClick={() => selectRankingMode(tab)}
              onKeyDown={(event) => handleTabKeyDown(event, tab.modeId)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <section className="game-ranking-list" id={`${titleId}-ranking-panel`} role="tabpanel" aria-labelledby={`${titleId}-${activeMode.modeId}-tab`}>
          {mine ? (
            <div className="game-ranking-mine">
              <strong>あなたの記録</strong>
              <span>{mine.rank}位</span>
              <span>SCORE {mine.score}</span>
              <span>TIME {formatSnowBreakoutClearTime(mine.clearTimeMs, false)}</span>
            </div>
          ) : null}
          {loadingEntries ? <p>読み込み中…</p> : entries.length === 0 ? <p>まだ登録はありません。</p> : (
            <ol>
              {entries.slice(0, 100).map((entry) => (
                <li key={`${entry.rank}-${entry.displayName}-${entry.achievedAt}`}>
                  <span>{entry.rank}位 {entry.displayName}</span>
                  <span>{entry.score} / {formatSnowBreakoutClearTime(entry.clearTimeMs, false)}</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <button type="button" className="game-ranking-close pixel-button" onClick={onClose}>
          {!result ? '閉じる' : submitted ? 'ゲーム紹介へ戻る' : '登録しない'}
        </button>
      </section>
    </div>
  );
}

export function SnowBreakoutRankingUnavailableDialog({ atStart, onRetry, onPlayUnranked, onBack }: {
  atStart: boolean;
  onRetry: () => void;
  onPlayUnranked: () => void;
  onBack: () => void;
}) {
  const titleId = useId();
  return (
    <div className="game-ranking-overlay" role="presentation">
      <section className="game-ranking-dialog" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <h2 id={titleId}>ランキング登録ができません</h2>
        <div className="game-ranking-auth">
          <p role="alert">{atStart ? 'ランキング対象プレイの準備に失敗しました。再試行するか、ランキングなしで遊ぶことができます。' : 'このプレイのランキング登録に必要な情報が取得できなかったか、有効期限が切れました。登録するには、新しいプレイを開始してください。'}</p>
          <button type="button" className="pixel-button" autoFocus onClick={onRetry}>{atStart ? '再試行' : '新しくプレイする'}</button>
          {atStart ? <button type="button" className="pixel-button" onClick={onPlayUnranked}>ランキングなしで遊ぶ</button> : null}
          <button type="button" className="game-ranking-close pixel-button" onClick={onBack}>ゲーム紹介へ戻る</button>
        </div>
      </section>
    </div>
  );
}
