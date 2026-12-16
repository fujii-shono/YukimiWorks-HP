'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useFirebaseAuth } from '@/components/auth/FirebaseAuthProvider';
import { CorporateSelect } from '@/components/corporate/CorporateSelect';
import { corporateProposalDestinations } from '@/data/corporateProposalDestinations';
import {
  filterAndGroupSalesProposals,
  getSalesProposalViewStatus,
  salesProposalViewStatusLabels,
  type SalesProposalRecord,
  type SalesProposalViewStatus,
} from '@/lib/sales-proposals/types';

type FilterValue<T extends string> = 'all' | T;

const viewOptions = [
  { value: 'all', label: 'すべて' },
  { value: 'unconfirmed', label: '未確認' },
  { value: 'once', label: '1回アクセス' },
  { value: 'likely-viewed', label: '2回以上' },
] satisfies readonly { value: FilterValue<SalesProposalViewStatus>; label: string }[];

const destinationOptions = corporateProposalDestinations.map(({ path, label }) => ({ value: path, label }));

const dateFormatter = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

export function SalesLinkManager() {
  const { firebaseUser, profile, authResolved, profileResolved } = useFirebaseAuth();
  const [proposals, setProposals] = useState<SalesProposalRecord[]>([]);
  const [pdfBusy, setPdfBusy] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [viewFilter, setViewFilter] = useState<FilterValue<SalesProposalViewStatus>>('all');
  const [activeOnly, setActiveOnly] = useState(false);
  const companyNameRef = useRef<HTMLInputElement>(null);

  const isAdmin = profile?.role === 'admin';

  const authenticatedFetch = useCallback(async (input: string, init?: RequestInit) => {
    if (!firebaseUser) throw new Error('ログインが必要です。');
    const response = await fetch(input, {
      ...init,
      headers: { ...init?.headers, Authorization: `Bearer ${await firebaseUser.getIdToken()}` },
    });
    const result = (await response.json().catch(() => ({}))) as {
      error?: string;
      proposals?: SalesProposalRecord[];
      proposal?: SalesProposalRecord;
    };
    if (!response.ok) throw new Error(result.error || '営業リンクを処理できませんでした。');
    return result;
  }, [firebaseUser]);

  const loadProposals = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await authenticatedFetch('/api/sales-proposals');
      setProposals(result.proposals || []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '一覧を読み込めませんでした。');
    } finally {
      setLoading(false);
    }
  }, [authenticatedFetch]);

  useEffect(() => {
    if (firebaseUser && isAdmin) void loadProposals();
  }, [firebaseUser, isAdmin, loadProposals]);

  useEffect(() => {
    if (!isCreateOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => companyNameRef.current?.focus(), 0);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !saving) setIsCreateOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isCreateOpen, saving]);

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    const form = event.currentTarget;
    try {
      const result = await authenticatedFetch('/api/sales-proposals', { method: 'POST', body: new FormData(form) });
      if (result.proposal) setProposals((current) => [result.proposal!, ...current]);
      setMessage('営業リンクを発行しました。');
      form.reset();
      setIsCreateOpen(false);
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : '営業リンクを発行できませんでした。');
    } finally {
      setSaving(false);
    }
  };

  const updateProposal = async (id: string, changes: { active: boolean }) => {
    setError(null);
    try {
      const result = await authenticatedFetch(`/api/sales-proposals/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(changes),
      });
      if (result.proposal) setProposals((current) => current.map((item) => item.id === id ? result.proposal! : item));
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : '更新できませんでした。');
    }
  };

  const deleteProposal = async (proposal: SalesProposalRecord) => {
    if (!window.confirm(`${proposal.companyName}の営業リンクを削除します。アクセス集計も元に戻せません。よろしいですか？`)) return;
    setDeletingId(proposal.id);
    setError(null);
    setMessage(null);
    try {
      await authenticatedFetch(`/api/sales-proposals/${encodeURIComponent(proposal.id)}`, { method: 'DELETE' });
      setProposals((current) => current.filter((item) => item.id !== proposal.id));
      setMessage(`${proposal.companyName}の営業リンクを削除しました。`);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : '削除できませんでした。');
    } finally {
      setDeletingId(null);
    }
  };

  const changePdf = async (id: string, file?: File) => {
    setPdfBusy(id);
    setError(null);
    setMessage(null);
    try {
      const result = await authenticatedFetch('/api/sales-proposals/' + encodeURIComponent(id) + '/pdf', file
        ? { method: 'PUT', headers: { 'Content-Type': file.type || 'application/pdf' }, body: file }
        : { method: 'DELETE' });
      if (result.proposal) {
        const updated = result.proposal;
        setProposals((current) => current.map((item) => item.id === id ? updated : item));
      }
      setMessage(file ? 'PDFを保存しました。会社別URLはそのままです。' : 'PDFを取り外しました。同じURLから会社HPに戻ります。');
      return true;
    } catch (pdfError) {
      setError(pdfError instanceof Error ? pdfError.message : 'PDFを更新できませんでした。');
      return false;
    } finally {
      setPdfBusy(null);
    }
  };

  const submitPdf = async (event: FormEvent<HTMLFormElement>, id: string, alreadyAttached: boolean) => {
    event.preventDefault();
    const form = event.currentTarget;
    const file = new FormData(form).get('pdf');
    if (!(file instanceof File) || !file.size) return;
    if (file.size > 3 * 1024 * 1024) {
      setError('PDFは3 MB以内にしてください。');
      return;
    }
    if (alreadyAttached && !window.confirm('このURLで見られるPDFを新しいファイルに差し替えますか？')) return;
    if (await changePdf(id, file)) form.reset();
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setMessage('URLをコピーしました。');
      setError(null);
    } catch {
      setError('URLをコピーできませんでした。');
    }
  };

  const groupedProposals = useMemo(() => filterAndGroupSalesProposals(proposals, {
    search,
    linkType: 'hp',
    viewStatus: viewFilter,
    activeOnly,
  }), [activeOnly, proposals, search, viewFilter]);

  if (!authResolved || !profileResolved) return null;
  if (!firebaseUser || !isAdmin) return null;

  return (
    <div className="sales-link-manager">
      <header className="corporate-section-heading sales-link-page-heading">
        <h1>営業リンク管理</h1>
        <p>会社ごとの専用URL、アクセス数、提案PDFを管理します。</p>
      </header>

      <section className="sales-link-panel" aria-labelledby="sales-link-list-heading">
        <div className="sales-link-list-heading">
          <h2 id="sales-link-list-heading">会社別一覧</h2>
          <button type="button" className="corporate-button corporate-button-secondary" onClick={() => void loadProposals()} disabled={loading}>{loading ? '更新中…' : '最新に更新'}</button>
        </div>
        <div className="sales-link-filters">
          <label>会社名検索<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
          <div className="corporate-select-field">
            <label id="sales-view-filter-label" htmlFor="sales-view-filter">閲覧状況</label>
            <CorporateSelect id="sales-view-filter" labelId="sales-view-filter-label" options={viewOptions} value={viewFilter} onChange={setViewFilter} />
          </div>
          <label className="sales-link-active-filter"><input type="checkbox" checked={activeOnly} onChange={(event) => setActiveOnly(event.target.checked)} />有効なリンクのみ表示</label>
        </div>
        {message ? <p className="sales-link-message" role="status">{message}</p> : null}
        {error && !isCreateOpen ? <p className="sales-link-error" role="alert">{error}</p> : null}
        {!loading && groupedProposals.length === 0 ? <p>該当する営業リンクはありません。</p> : null}
        <div className="sales-company-list">
          {groupedProposals.map((group) => (
            <article className="sales-company-group" key={group.companyName}>
              <h3>{group.companyName}</h3>
              <div className="sales-company-links">
                {group.links.map((proposal) => {
                  const viewStatus = getSalesProposalViewStatus(proposal.accessCount);
                  return (
                    <div className="sales-link-item" key={proposal.id}>
                      <div className="sales-link-item-summary">
                        <span>{proposal.pdf ? 'PDFを表示' : '会社HPを表示'}</span>
                        <span>発行日 {dateFormatter.format(new Date(proposal.issuedAt))}</span>
                        <span className={`sales-link-view-status is-${viewStatus}`}>{salesProposalViewStatusLabels[viewStatus]}</span>
                        {!proposal.active ? <span className="sales-link-disabled">無効</span> : null}
                      </div>
                      <div className="sales-link-url-row"><input readOnly value={proposal.url} aria-label={`${group.companyName}の専用URL`} /><button type="button" onClick={() => void copyUrl(proposal.url)}>コピー</button></div>
                      <dl className="sales-link-stats"><div><dt>アクセス回数</dt><dd>{proposal.accessCount}回</dd></div><div><dt>最終アクセス</dt><dd>{proposal.lastAccessedAt ? dateFormatter.format(new Date(proposal.lastAccessedAt)) : 'なし'}</dd></div></dl>
                      <form className="sales-link-pdf-controls" onSubmit={(event) => void submitPdf(event, proposal.id, Boolean(proposal.pdf))}>
                        <label>
                          <span>提案PDF（3 MBまで）</span>
                          <input type="file" name="pdf" accept="application/pdf,.pdf" required disabled={pdfBusy !== null || deletingId === proposal.id} />
                        </label>
                        <p>{proposal.pdf
                          ? '登録済み' + (proposal.pdf.updatedAt ? '：' + dateFormatter.format(new Date(proposal.pdf.updatedAt)) : '')
                          : '未登録。登録後は同じURLでPDFを表示します。'}</p>
                        <div className="sales-link-item-actions">
                          <button type="submit" disabled={pdfBusy !== null || deletingId === proposal.id}>{pdfBusy === proposal.id ? '処理中…' : proposal.pdf ? 'PDFを差し替える' : 'PDFを登録する'}</button>
                          {proposal.pdf ? (
                            <button type="button" disabled={pdfBusy !== null || deletingId === proposal.id} onClick={() => {
                              if (window.confirm('PDFを取り外し、このURLを会社HPの案内に戻しますか？')) void changePdf(proposal.id);
                            }}>PDFを取り外す</button>
                          ) : null}
                        </div>
                      </form>
                      <div className="sales-link-item-actions">
                        <button type="button" disabled={deletingId === proposal.id} onClick={() => void updateProposal(proposal.id, { active: !proposal.active })}>{proposal.active ? '無効化する' : '再有効化する'}</button>
                        <button type="button" className="sales-link-delete-button" disabled={deletingId === proposal.id} onClick={() => void deleteProposal(proposal)}>{deletingId === proposal.id ? '削除中…' : '削除する'}</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      </section>
      <button type="button" className="sales-link-create-fab" aria-haspopup="dialog" onClick={() => { setError(null); setIsCreateOpen(true); }}>
        <span aria-hidden="true">＋</span>新しいリンクを発行
      </button>

      {isCreateOpen ? (
        <div className="sales-link-modal-backdrop" role="presentation" onMouseDown={() => { if (!saving) setIsCreateOpen(false); }}>
          <section className="sales-link-modal" role="dialog" aria-modal="true" aria-labelledby="sales-link-create-title" onMouseDown={(event) => event.stopPropagation()}>
            <button type="button" className="sales-link-modal-close" aria-label="閉じる" disabled={saving} onClick={() => setIsCreateOpen(false)}>×</button>
            <h2 id="sales-link-create-title">新しいリンクを発行</h2>
            <form className="sales-link-form" onSubmit={handleCreate}>
              <label>会社名<input ref={companyNameRef} name="companyName" maxLength={120} required /></label>
              <label>URL用の短い表記<input name="shortSlug" required minLength={2} maxLength={40} pattern="[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?" placeholder="example" /></label>
              <p className="sales-link-help">URLに表示されます。個人名や非公開の案件名は入れないでください。</p>
              <label className="sales-link-checkbox"><input type="checkbox" name="safeSlugConfirmed" value="true" required />個人名・非公開の案件名を含まないことを確認しました</label>
              <div className="corporate-select-field">
                <label id="sales-link-destination-label" htmlFor="sales-link-destination">リンク先</label>
                <CorporateSelect id="sales-link-destination" labelId="sales-link-destination-label" options={destinationOptions} name="destinationPath" defaultValue="/" />
              </div>
              {error ? <p className="sales-link-error" role="alert">{error}</p> : null}
              <div className="sales-link-modal-actions">
                <button type="button" className="corporate-button corporate-button-secondary" disabled={saving} onClick={() => setIsCreateOpen(false)}>キャンセル</button>
                <button className="corporate-button" type="submit" disabled={saving}>{saving ? '発行中…' : '発行する'}</button>
              </div>
            </form>
          </section>
        </div>
      ) : null}
    </div>
  );
}

