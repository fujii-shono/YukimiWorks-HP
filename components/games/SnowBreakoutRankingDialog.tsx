'use client';

import Image from 'next/image';
import { useCallback, useEffect, useId, useState, type FormEvent } from 'react';
import { useFirebaseAuth } from '@/components/auth/FirebaseAuthProvider';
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
  const [error, setError] = useState<string | null>(null);
  const [insufficientCoins, setInsufficientCoins] = useState(false);
  const gameId = result?.gameId ?? mode.gameId;
  const modeId = result?.modeId ?? mode.modeId;
  const rulesVersion = result?.rulesVersion ?? mode.rulesVersion;

  const loadEntries = useCallback(async () => {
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
      setEntries(response.ok && Array.isArray(body.entries) ? body.entries : []);
      setMine(response.ok ? body.mine ?? null : null);
    } catch {
      setEntries([]);
      setMine(null);
    } finally {
      setLoadingEntries(false);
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
          body: JSON.stringify({ token: result.ticket.token, displayName, replay: result }),
        });
        const body = await response.json() as { error?: string; code?: string; improvesBest?: boolean };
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
      setSubmitted(true);
      await loadEntries();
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
            <span>登録にコイン3枚を消費します。</span>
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
            <p>{improved ? 'ベストスコアをランキングへ登録しました。' : '記録を送信しました。ベストスコアはそのままです。'}</p>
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
            <button type="submit" className="pixel-button" disabled={submitting || profile.coins < GAME_RANKING_COIN_COST}>
              {submitting ? '検証中…' : 'コイン3枚で登録'}
            </button>
            {profile.coins < GAME_RANKING_COIN_COST || insufficientCoins ? (
              <button type="button" className="pixel-button" onClick={openPurchases}>コイン購入画面を開く</button>
            ) : null}
          </form>
        ) : null}

        {error ? <p className="form-error" role="alert">{error}</p> : null}

        <section className="game-ranking-list" aria-labelledby={`${titleId}-list`}>
          <h3 id={`${titleId}-list`}>通常モード</h3>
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
          {!result ? '閉じる' : submitted ? '閉じて最初から' : '登録しない'}
        </button>
      </section>
    </div>
  );
}
