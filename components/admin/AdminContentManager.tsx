'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ProtectedImage } from '@/components/back-alley/ProtectedImage';
import {
  deleteContentMedia,
  deleteFirebaseContent,
  CONTENT_ATTACHMENT_ACCEPT,
  getContentMedia,
  MAX_CONTENT_ATTACHMENTS,
  MAX_CONTENT_BODY_SEGMENTS,
  MAX_CONTENT_MEDIA,
  saveFirebaseContent,
  subscribeToFirebaseContent,
  uploadContentFiles,
  uploadContentAttachment,
  validateContentAttachment,
  validateContentFiles,
  type ContentKind,
  type FirebaseContentByKind,
} from '@/lib/firebase/content';
import type { FirebaseBackAlleyPortfolioItem, FirebaseContentAttachment, FirebaseContentBodySegment, FirebaseContentMedia, FirebaseDiaryEntry, FirebaseGoodsItem, FirebaseNews, FirebasePortfolioItem, FirebaseTechNote, FirebaseWork } from '@/lib/firebase/types';
import { portfolioItems } from '@/data/portfolio';
import { works } from '@/data/works';
import { isSafeLinkHref } from '@/lib/format';
import { cropImageToThumbnail } from '@/lib/image/crop';
import { BACK_ALLEY_ID_PATTERN, deleteBackAlleyPortfolio, saveBackAlleyPortfolio, subscribeToBackAlleyPortfolio, syncBackAlleyR18Index } from '@/lib/firebase/backAlley';
import { getNextNumericUrlId } from '@/lib/content/urlId';
import { createDraftToken, type PublicationStatus } from '@/lib/content/publication';

const labels: Record<ContentKind, string> = { portfolio: 'ポートフォリオ', works: '作品', goods: 'グッズ', diary: '日記', news: 'ニュース', techNotes: '技術ノート' };
const CONTENT_URL_ID_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,78}[a-z0-9])?$/;
const staticContentIds = {
  portfolio: new Set(portfolioItems.map((item) => item.id)),
  works: new Set(works.map((item) => item.id)),
};
const categories = {
  diary: [['chat', '雑談'], ['report', '報告'], ['development', '開発日誌'], ['behind-the-scenes', '制作秘話'], ['content-creation-tips', 'コンテンツ制作の極意']],
} as const;

function toTokyoInput(date: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date);
  const values = Object.fromEntries(parts.filter((part) => part.type !== 'literal').map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
}

function fromTokyoInput(value: string) {
  return new Date(`${value}:00+09:00`);
}

function emptyForm() {
  return { urlId: '', title: '', description: '', body: '', category: '', tags: '', publishedAt: toTokyoInput(new Date()), featured: false, seoTitle: '', seoDescription: '', noIndex: false, publicationStatus: 'published' as PublicationStatus, draftToken: '' };
}

type FormState = ReturnType<typeof emptyForm>;
type AnyContent = FirebaseContentByKind[ContentKind];
type AdminBodyBlock =
  | { id: string; type: 'text'; value: string }
  | { id: string; type: 'link'; label: string; href: string }
  | { id: string; type: 'file'; label: string; attachment?: FirebaseContentAttachment; selectedFile?: File }
  | { id: string; type: 'media'; media?: FirebaseContentMedia; file?: File };

function bodyBlockId() {
  return crypto.randomUUID();
}

function initialBodyBlocks(): AdminBodyBlock[] {
  return [{ id: 'initial-body-text', type: 'text', value: '' }];
}

function getBodyBlocks(record: FirebaseWork | FirebaseGoodsItem | FirebaseDiaryEntry | FirebaseNews | FirebaseTechNote): AdminBodyBlock[] {
  if (record.bodySegments.length) {
    return record.bodySegments.map((segment) => {
      if (segment.type === 'text') return { id: bodyBlockId(), type: 'text', value: segment.value };
      if (segment.type === 'link') return { id: bodyBlockId(), type: 'link', label: segment.label, href: segment.href };
      if (segment.type === 'file') return { id: bodyBlockId(), type: 'file', label: segment.label, attachment: segment.file };
      return { id: bodyBlockId(), type: 'media', media: segment.media };
    });
  }

  const blocks: AdminBodyBlock[] = record.body ? [{ id: bodyBlockId(), type: 'text', value: record.body }] : [];
  if ('url' in record && record.url) blocks.push({ id: bodyBlockId(), type: 'link', label: 'サービスを見る', href: record.url });
  if ('media' in record) blocks.push(...record.media.map((item) => ({ id: bodyBlockId(), type: 'media' as const, media: item })));
  return blocks.length ? blocks : initialBodyBlocks();
}

function getDiaryListExcerpt(record: FirebaseDiaryEntry, maxLength = 100) {
  const text = (record.bodySegments.length ? record.bodySegments.flatMap((segment) => segment.type === 'text' ? [segment.value] : []).join('\n\n') : record.body)
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > maxLength ? `${text.slice(0, maxLength)}…` : text;
}

function getPublicContentHref(kind: ContentKind, id: string) {
  if (kind === 'works') return `/works/${id}`;
  if (kind === 'goods') return `/goods/${id}`;
  if (kind === 'news') return `/news/${id}`;
  if (kind === 'techNotes') return `/tech-notes/${id}`;
  return null;
}

export function AdminContentManager({ kind, onBack }: { kind: Exclude<ContentKind, never>; onBack: () => void }) {
  const [items, setItems] = useState<AnyContent[]>([]);
  const [backAlleyItems, setBackAlleyItems] = useState<FirebaseBackAlleyPortfolioItem[]>([]);
  const [editing, setEditing] = useState<AnyContent | null>(null);
  const [editingBackAlley, setEditingBackAlley] = useState<FirebaseBackAlleyPortfolioItem | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [primary, setPrimary] = useState<FirebaseContentMedia | undefined>();
  const [portfolioThumbnail, setPortfolioThumbnail] = useState<FirebaseContentMedia | undefined>();
  const [bodyBlocks, setBodyBlocks] = useState<AdminBodyBlock[]>(initialBodyBlocks);
  const [newPrimary, setNewPrimary] = useState<File | null>(null);
  const [newPortfolioThumbnail, setNewPortfolioThumbnail] = useState<File | null>(null);
  const [removedMedia, setRemovedMedia] = useState<Array<FirebaseContentMedia | FirebaseContentAttachment>>([]);
  const [mode, setMode] = useState<'list' | 'form'>('list');
  const [busy, setBusy] = useState(false);
  const [preparingPrimary, setPreparingPrimary] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [backAlley, setBackAlley] = useState(false);
  const [r18, setR18] = useState(false);
  const activeBodyInputRef = useRef<HTMLTextAreaElement | null>(null);
  const [activeBodyBlockId, setActiveBodyBlockId] = useState<string | null>(null);
  const primaryInputRef = useRef<HTMLInputElement | null>(null);
  const textHistoryRef = useRef(new Map<string, { entries: string[]; index: number }>());

  useEffect(() => subscribeToFirebaseContent(kind, (records) => setItems(records as AnyContent[]), () => setError('一覧を読み込めませんでした。')), [kind]);
  useEffect(() => {
    if (kind !== 'works') {
      setBackAlleyItems([]);
      return () => {};
    }
    return subscribeToBackAlleyPortfolio((records) => {
      setBackAlleyItems(records);
      void Promise.all(records.filter((item) => item.r18).map(syncBackAlleyR18Index)).catch(() => undefined);
    }, () => setError('裏Portfolio一覧を読み込めませんでした。'), { includeScheduled: true, includeR18: true });
  }, [kind]);

  const requiresPrimary = kind === 'portfolio' || backAlley;
  const supportsCustomUrlId = kind === 'portfolio' || kind === 'works' || kind === 'goods' || kind === 'techNotes';
  const supportsRichBody = kind === 'works' || kind === 'goods' || kind === 'diary' || kind === 'news' || kind === 'techNotes';
  const supportsDraftLink = kind === 'works' || kind === 'goods' || kind === 'news' || kind === 'techNotes';
  const categoryOptions = kind === 'diary' ? categories.diary : [];
  const now = Date.now();

  const reset = () => {
    setEditing(null);
    setEditingBackAlley(null);
    setForm(emptyForm());
    setPrimary(undefined);
    setPortfolioThumbnail(undefined);
    setBodyBlocks(initialBodyBlocks());
    setNewPrimary(null);
    setNewPortfolioThumbnail(null);
    setRemovedMedia([]);
    setBackAlley(false);
    setR18(false);
    setActiveBodyBlockId(null);
    activeBodyInputRef.current = null;
    textHistoryRef.current.clear();
    setError(null);
  };

  const openNew = () => {
    reset();
    setMode('form');
  };

  const openEdit = (item: AnyContent) => {
    textHistoryRef.current.clear();
    setActiveBodyBlockId(null);
    activeBodyInputRef.current = null;
    setEditing(item);
    setEditingBackAlley(null);
    const common = {
      urlId: item.id,
      title: item.title,
      publishedAt: toTokyoInput(item.publishedAt.toDate()),
      seoTitle: item.seoTitle ?? '',
      seoDescription: item.seoDescription ?? '',
      noIndex: item.noIndex,
      publicationStatus: item.publicationStatus,
      draftToken: item.draftToken ?? '',
    };
    if (kind === 'portfolio') {
      const record = item as FirebasePortfolioItem;
      setForm({ ...emptyForm(), ...common, description: record.description, tags: record.tags.join(', '), featured: record.featured });
      setPrimary(record.media);
      setPortfolioThumbnail(record.thumbnail);
      setBodyBlocks(initialBodyBlocks());
    } else if (kind === 'works') {
      const record = item as FirebaseWork;
      setForm({ ...emptyForm(), ...common, tags: record.tags.join(', '), featured: record.featured });
      setPrimary(record.thumbnail);
      setBodyBlocks(getBodyBlocks(record));
    } else if (kind === 'goods') {
      const record = item as FirebaseGoodsItem;
      setForm({ ...emptyForm(), ...common });
      setPrimary(record.thumbnail);
      setBodyBlocks(getBodyBlocks(record));
    } else if (kind === 'diary') {
      const record = item as FirebaseDiaryEntry;
      setForm({ ...emptyForm(), ...common, category: record.category });
      setPrimary(record.eyecatch);
      setBodyBlocks(getBodyBlocks(record));
    } else {
      const record = item as FirebaseNews | FirebaseTechNote;
      setForm({ ...emptyForm(), ...common, featured: record.featured });
      setPrimary(record.thumbnail);
      setBodyBlocks(getBodyBlocks(record));
    }
    setNewPrimary(null);
    setNewPortfolioThumbnail(null);
    setRemovedMedia([]);
    setError(null);
    setMode('form');
  };

  const openBackAlleyEdit = (item: FirebaseBackAlleyPortfolioItem) => {
    setEditing(null);
    setEditingBackAlley(item);
    setForm({ ...emptyForm(), urlId: item.id, title: item.title, description: item.description, tags: item.tags.join(', '), publishedAt: toTokyoInput(item.publishedAt.toDate()), featured: item.featured });
    setPrimary(undefined);
    setPortfolioThumbnail(undefined);
    setBodyBlocks(initialBodyBlocks());
    setNewPrimary(null);
    setNewPortfolioThumbnail(null);
    setRemovedMedia([]);
    setBackAlley(true);
    setR18(item.r18);
    setError(null);
    setMode('form');
  };

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((current) => ({ ...current, [key]: value }));

  const choosePrimary = async (file: File | undefined) => {
    if (!file) return setNewPrimary(null);
    setPreparingPrimary(true);
    try {
      validateContentFiles([file], 0, kind !== 'portfolio' || backAlley);
      const preparedFile = kind === 'portfolio' || backAlley ? file : await cropImageToThumbnail(file);
      validateContentFiles([preparedFile], 0, kind !== 'portfolio' || backAlley);
      setNewPrimary(preparedFile);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'ファイルを選択できませんでした。');
    } finally {
      setPreparingPrimary(false);
    }
  };

  const choosePortfolioThumbnail = (file: File | undefined) => {
    if (!file) return setNewPortfolioThumbnail(null);
    try {
      validateContentFiles([file], 0, true);
      setNewPortfolioThumbnail(file);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'サムネイル画像を選択できませんでした。');
    }
  };

  const chooseBodyMedia = (blockId: string, file: File | undefined) => {
    if (!file) return;
    try {
      const existingCount = bodyBlocks.filter((block) => block.type === 'media' && block.id !== blockId).length;
      validateContentFiles([file], existingCount, kind === 'goods');
      const currentBlock = bodyBlocks.find((block) => block.id === blockId);
      if (currentBlock?.type === 'media' && currentBlock.media) {
        setRemovedMedia((current) => current.some((item) => item.path === currentBlock.media?.path) ? current : [...current, currentBlock.media as FirebaseContentMedia]);
      }
      setBodyBlocks((current) => current.map((block) => block.id === blockId && block.type === 'media' ? { ...block, file } : block));
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'ファイルを選択できませんでした。');
    }
  };

  const chooseBodyAttachment = (blockId: string, file: File | undefined) => {
    if (!file) return;
    try {
      const existingCount = bodyBlocks.filter((block) => block.type === 'file' && block.id !== blockId).length;
      validateContentAttachment(file, existingCount);
      const currentBlock = bodyBlocks.find((block) => block.id === blockId);
      if (currentBlock?.type === 'file' && currentBlock.attachment) {
        setRemovedMedia((current) => current.some((item) => item.path === currentBlock.attachment?.path) ? current : [...current, currentBlock.attachment as FirebaseContentAttachment]);
      }
      setBodyBlocks((current) => current.map((block) => block.id === blockId && block.type === 'file'
        ? { ...block, label: block.label.trim() ? block.label : file.name, selectedFile: file }
        : block));
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'ファイルを選択できませんでした。');
    }
  };

  const removeExisting = (target: FirebaseContentMedia) => {
    setRemovedMedia((current) => [...current, target]);
    setPrimary(undefined);
  };

  const removePortfolioThumbnail = (target: FirebaseContentMedia) => {
    setRemovedMedia((current) => [...current, target]);
    setPortfolioThumbnail(undefined);
  };

  const insertBodyMedia = () => {
    if (bodyBlocks.length + 2 > MAX_CONTENT_BODY_SEGMENTS || bodyBlocks.filter((block) => block.type === 'media').length >= MAX_CONTENT_MEDIA) return;
    const mediaBlock: AdminBodyBlock = { id: bodyBlockId(), type: 'media' };
    const textBlock: AdminBodyBlock = { id: bodyBlockId(), type: 'text', value: '' };
    setBodyBlocks((current) => {
      const activeIndex = activeBodyBlockId ? current.findIndex((block) => block.id === activeBodyBlockId) : current.length - 1;
      const next = [...current];
      next.splice(activeIndex + 1, 0, mediaBlock, textBlock);
      return next;
    });
    setActiveBodyBlockId(textBlock.id);
  };

  const insertBodyAttachment = () => {
    if (bodyBlocks.length + 2 > MAX_CONTENT_BODY_SEGMENTS || bodyBlocks.filter((block) => block.type === 'file').length >= MAX_CONTENT_ATTACHMENTS) return;
    const fileBlock: AdminBodyBlock = { id: bodyBlockId(), type: 'file', label: '' };
    const textBlock: AdminBodyBlock = { id: bodyBlockId(), type: 'text', value: '' };
    setBodyBlocks((current) => {
      const activeIndex = activeBodyBlockId ? current.findIndex((block) => block.id === activeBodyBlockId) : current.length - 1;
      const next = [...current];
      next.splice(activeIndex + 1, 0, fileBlock, textBlock);
      return next;
    });
    setActiveBodyBlockId(textBlock.id);
  };

  const replaceTextSelection = (transform: (selected: string) => string) => {
    const input = activeBodyInputRef.current;
    if (!input || !activeBodyBlockId) return;
    const block = bodyBlocks.find((item) => item.id === activeBodyBlockId);
    if (!block || block.type !== 'text') return;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const replacement = transform(block.value.slice(start, end));
    updateTextBlock(block.id, `${block.value.slice(0, start)}${replacement}${block.value.slice(end)}`);
    requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(start, start + replacement.length);
    });
  };

  const updateTextBlock = (id: string, value: string, recordHistory = true) => {
    if (recordHistory) {
      const current = textHistoryRef.current.get(id);
      const entries = current ? current.entries.slice(0, current.index + 1) : [];
      if (entries.at(-1) !== value) entries.push(value);
      const limitedEntries = entries.slice(-100);
      textHistoryRef.current.set(id, { entries: limitedEntries, index: limitedEntries.length - 1 });
    }
    updateBodyBlock(id, { value });
  };

  const initializeTextHistory = (id: string, value: string) => {
    if (!textHistoryRef.current.has(id)) textHistoryRef.current.set(id, { entries: [value], index: 0 });
  };

  const moveTextHistory = (direction: -1 | 1) => {
    if (!activeBodyBlockId) return;
    const history = textHistoryRef.current.get(activeBodyBlockId);
    if (!history) return;
    const nextIndex = history.index + direction;
    if (nextIndex < 0 || nextIndex >= history.entries.length) return;
    textHistoryRef.current.set(activeBodyBlockId, { ...history, index: nextIndex });
    updateTextBlock(activeBodyBlockId, history.entries[nextIndex], false);
    requestAnimationFrame(() => activeBodyInputRef.current?.focus());
  };

  const prefixSelectedLines = (prefix: string) => replaceTextSelection((selected) => {
    const value = selected || '';
    return value.split('\n').map((line, index) => `${prefix === '1. ' ? `${index + 1}. ` : prefix}${line.replace(/^(##\s+|-\s+|\d+\.\s+)/, '')}`).join('\n');
  });

  const alignSelection = (alignment: 'left' | 'center' | 'right') => replaceTextSelection((selected) => `:::${alignment}\n${selected}\n:::`);

  const insertTableOfContents = () => {
    const input = activeBodyInputRef.current;
    if (!input || !activeBodyBlockId) return;
    const block = bodyBlocks.find((item) => item.id === activeBodyBlockId);
    if (!block || block.type !== 'text') return;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const before = block.value.slice(0, start);
    const after = block.value.slice(end);
    const leadingNewline = before && !before.endsWith('\n') ? '\n' : '';
    const trailingNewline = after && !after.startsWith('\n') ? '\n' : '';
    const replacement = `${leadingNewline}[[toc]]${trailingNewline}`;
    const cursor = start + replacement.length;
    updateTextBlock(block.id, `${before}${replacement}${after}`);
    requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(cursor, cursor);
    });
  };

  const insertInlineLink = () => {
    const input = activeBodyInputRef.current;
    if (!input || !activeBodyBlockId) return;
    const block = bodyBlocks.find((item) => item.id === activeBodyBlockId);
    if (!block || block.type !== 'text') return;
    const selected = block.value.slice(input.selectionStart, input.selectionEnd);
    const label = selected || window.prompt('リンクの表示テキストを入力してください。') || '';
    if (!label) return;
    const href = window.prompt('リンク先URLを入力してください。', 'https://')?.trim() ?? '';
    if (!isSafeLinkHref(href)) {
      setError('リンクURLはhttp(s) URLまたはサイト内の「/」から始まるパスを入力してください。');
      return;
    }
    replaceTextSelection(() => `[${label}](${href})`);
  };

  const updateBodyBlock = (id: string, values: Partial<AdminBodyBlock>) => {
    setBodyBlocks((current) => current.map((block) => block.id === id ? { ...block, ...values } as AdminBodyBlock : block));
  };

  const moveBodyBlock = (index: number, direction: -1 | 1) => {
    setBodyBlocks((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const removeBodyBlock = (index: number) => {
    const target = bodyBlocks[index];
    if (target?.type === 'media' && target.media) setRemovedMedia((removed) => [...removed, target.media as FirebaseContentMedia]);
    if (target?.type === 'file' && target.attachment) setRemovedMedia((removed) => [...removed, target.attachment as FirebaseContentAttachment]);
    setBodyBlocks((current) => current.filter((_, currentIndex) => currentIndex !== index));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    let uploaded: Array<FirebaseContentMedia | FirebaseContentAttachment> = [];
    try {
      const requestedUrlId = form.urlId.trim();
      const existingId = editing?.id ?? editingBackAlley?.id;
      const usedIds = new Set([
        ...(kind === 'portfolio' ? staticContentIds.portfolio : kind === 'works' ? staticContentIds.works : []),
        ...items.map((item) => item.id),
        ...(kind === 'works' ? backAlleyItems.map((item) => item.id) : []),
      ]);
      if (existingId) usedIds.delete(existingId);
      const resolvedUrlId = supportsCustomUrlId && !requestedUrlId ? getNextNumericUrlId(usedIds) : requestedUrlId;
      const urlIdChanged = supportsCustomUrlId && resolvedUrlId !== existingId;
      if (supportsCustomUrlId && (!existingId || urlIdChanged)) {
        if (!CONTENT_URL_ID_PATTERN.test(resolvedUrlId)) {
          throw new Error('URL IDは半角小文字の英数字とハイフンだけで入力してください（例: my-new-item）。先頭・末尾にハイフンは使えません。');
        }
        if (usedIds.has(resolvedUrlId)) {
          throw new Error(`URL ID「${resolvedUrlId}」はすでに${labels[kind]}で使われています。「${resolvedUrlId}-2」など別のIDを入力してください。`);
        }
      }
      const recordId = supportsCustomUrlId ? resolvedUrlId : (editing?.id ?? crypto.randomUUID());
      if (requiresPrimary && !primary && !editingBackAlley?.image && !newPrimary) throw new Error('作品ファイルを選択してください。');
      if (kind === 'works' && backAlley) {
        if (editing) throw new Error('既存の通常作品はR18作品へ変更できません。R18作品として新規追加してください。');
        if (!BACK_ALLEY_ID_PATTERN.test(recordId)) throw new Error('URL IDは半角小文字の英数字とハイフンで入力してください。');
        if (newPrimary?.type.startsWith('video/')) throw new Error('R18作品は画像だけ登録できます。');
        if (!newPrimary && (!editingBackAlley || editingBackAlley.r18 !== r18)) throw new Error('作品画像を選択してください。');
        await saveBackAlleyPortfolio({
          id: recordId,
          previous: editingBackAlley ?? undefined,
          title: form.title,
          description: form.description,
          tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
          publishedAt: fromTokyoInput(form.publishedAt),
          featured: form.featured,
          r18: true,
          imageFile: newPrimary ?? undefined,
        });
        setNotice(`R18作品を保存しました。${requestedUrlId ? '' : ` URL IDは「${recordId}」です。`}`);
        reset();
        setMode('list');
        return;
      }
      const uploadedPrimary = newPrimary ? await uploadContentFiles(kind, recordId, [newPrimary], kind !== 'portfolio') : [];
      uploaded.push(...uploadedPrimary);
      const resolvedPrimary = uploadedPrimary[0] ? { ...uploadedPrimary[0], alt: `${form.title}の${uploadedPrimary[0].type === 'video' ? '動画' : '画像'}` } : primary;
      const uploadedPortfolioThumbnail = kind === 'portfolio' && resolvedPrimary?.type === 'video' && newPortfolioThumbnail
        ? await uploadContentFiles(kind, recordId, [newPortfolioThumbnail], true)
        : [];
      uploaded.push(...uploadedPortfolioThumbnail);
      const resolvedPortfolioThumbnail = uploadedPortfolioThumbnail[0]
        ? { ...uploadedPortfolioThumbnail[0], alt: `${form.title}の動画サムネイル` }
        : portfolioThumbnail;
      if (kind === 'portfolio' && resolvedPrimary?.type === 'video' && !resolvedPortfolioThumbnail) {
        throw new Error('動画作品にはサムネイル画像が必要です。');
      }
      const resolvedBodySegments: FirebaseContentBodySegment[] = [];
      for (const block of bodyBlocks) {
        if (block.type === 'text') {
          if (block.value.trim()) resolvedBodySegments.push({ type: 'text', value: block.value });
        } else if (block.type === 'link') {
          if (!block.label.trim() && !block.href.trim()) continue;
          if (!block.label.trim() || !block.href.trim()) throw new Error('外部リンクは表示テキストとURLの両方を入力してください。');
          if (!isSafeLinkHref(block.href.trim())) throw new Error('リンクURLはhttp(s) URLまたはサイト内の「/」から始まるパスを入力してください。');
          resolvedBodySegments.push({ type: 'link', label: block.label.trim(), href: block.href.trim() });
        } else if (block.type === 'file') {
          if (!block.label.trim()) throw new Error('本文ファイルの表示テキストを入力してください。');
          let resolvedAttachment = block.attachment;
          if (block.selectedFile) {
            resolvedAttachment = await uploadContentAttachment(kind, recordId, block.selectedFile);
            uploaded.push(resolvedAttachment);
          }
          if (!resolvedAttachment) throw new Error('PDFまたはテキストファイル（.txt）を選択してください。');
          resolvedBodySegments.push({ type: 'file', label: block.label.trim(), file: resolvedAttachment });
        } else {
          let resolvedMedia = block.media;
          if (block.file) {
            const uploadedFiles = await uploadContentFiles(kind, recordId, [block.file], kind === 'goods');
            uploaded.push(...uploadedFiles);
            resolvedMedia = uploadedFiles[0] ? { ...uploadedFiles[0], alt: `${form.title}の${uploadedFiles[0].type === 'video' ? '動画' : '画像'}` } : undefined;
          }
          if (!resolvedMedia) throw new Error('本文メディアのファイルを選択してください。');
          resolvedBodySegments.push({ type: 'media', media: resolvedMedia });
        }
      }
      const resolvedMedia = resolvedBodySegments.flatMap((segment) => segment.type === 'media' ? [segment.media] : []);
      const fallbackBody = resolvedBodySegments.flatMap((segment) => segment.type === 'text' ? [segment.value] : []).join('\n\n');
      const draftToken = supportsDraftLink && form.publicationStatus === 'draft' ? (form.draftToken || createDraftToken()) : null;
      const publication = supportsDraftLink ? { publicationStatus: form.publicationStatus, draftToken } : {};
      const common = { title: form.title, publishedAt: fromTokyoInput(form.publishedAt), seoTitle: form.seoTitle.trim() || null, seoDescription: form.seoDescription.trim() || null, noIndex: form.noIndex, ...publication };
      let value: Record<string, unknown> & { title: string; publishedAt: Date };
      if (kind === 'portfolio') value = { ...common, description: form.description.trim(), tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean), media: resolvedPrimary, thumbnail: resolvedPrimary?.type === 'video' ? resolvedPortfolioThumbnail : null, featured: form.featured };
      else if (kind === 'works') value = { ...common, body: fallbackBody, bodySegments: resolvedBodySegments, tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean), thumbnail: resolvedPrimary ?? null, media: resolvedMedia, url: null, featured: form.featured };
      else if (kind === 'goods') value = { ...common, body: fallbackBody, bodySegments: resolvedBodySegments, description: fallbackBody, thumbnail: resolvedPrimary ?? null, image: null, media: resolvedMedia };
      else if (kind === 'diary') value = { ...common, body: fallbackBody, bodySegments: resolvedBodySegments, category: form.category, eyecatch: resolvedPrimary ?? null };
      else value = { ...common, body: fallbackBody, bodySegments: resolvedBodySegments, thumbnail: resolvedPrimary ?? null, media: resolvedMedia, featured: form.featured };
      await saveFirebaseContent(kind, recordId, value, !editing, editing?.id);
      const replacedPrimary = newPrimary && primary ? [primary] : [];
      const replacedPortfolioThumbnail = newPortfolioThumbnail && portfolioThumbnail ? [portfolioThumbnail] : [];
      const unusedPortfolioThumbnail = kind === 'portfolio' && resolvedPrimary?.type === 'image' && portfolioThumbnail ? [portfolioThumbnail] : [];
      await deleteContentMedia([...removedMedia, ...replacedPrimary, ...replacedPortfolioThumbnail, ...unusedPortfolioThumbnail]);
      setNotice(`${labels[kind]}を${form.publicationStatus === 'draft' && supportsDraftLink ? '下書きリンク公開で' : ''}保存しました。${supportsCustomUrlId && !requestedUrlId ? ` URL IDは「${recordId}」です。` : ''}`);
      reset();
      setMode('list');
    } catch (cause) {
      await deleteContentMedia(uploaded);
      setError(cause instanceof Error ? cause.message : '保存できませんでした。');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (item: AnyContent) => {
    if (!window.confirm(`「${item.title}」を削除しますか？`)) return;
    setBusy(true);
    setError(null);
    try {
      await deleteFirebaseContent(kind, item);
      setNotice(`${labels[kind]}を削除しました。`);
    } catch {
      setError('削除できませんでした。');
    } finally {
      setBusy(false);
    }
  };

  const removeBackAlley = async (item: FirebaseBackAlleyPortfolioItem) => {
    if (!window.confirm(`「${item.title}」を削除しますか？`)) return;
    setBusy(true);
    setError(null);
    try {
      await deleteBackAlleyPortfolio(item);
      setNotice('R18作品を削除しました。');
    } catch {
      setError('削除できませんでした。');
    } finally {
      setBusy(false);
    }
  };

  if (mode === 'list') return (
    <div className="admin-message-manager">
      <div className="admin-subpage-header"><h2>{labels[kind]}</h2><button type="button" onClick={onBack}>管理項目へ戻る</button></div>
      {kind === 'techNotes' ? <p><Link href="/tech-notes" className="pixel-button">公開中の技術ノートを見る</Link></p> : null}
      <section className="admin-message-list">
        <div className="admin-list-heading"><h3>登録済み{labels[kind]}</h3><button type="button" className="pixel-button" onClick={openNew}>新規追加</button></div>
        {notice ? <p className="form-success">{notice}</p> : null}{error ? <p className="form-error">{error}</p> : null}
        {!items.length && !(kind === 'works' && backAlleyItems.length) ? <p>Firebaseに登録されたデータはありません。コード内の既存データはここには表示されません。</p> : null}
        {items.map((item) => {
          const diaryExcerpt = kind === 'diary' ? getDiaryListExcerpt(item as FirebaseDiaryEntry) : '';
          const isDraft = supportsDraftLink && item.publicationStatus === 'draft';
          const publicHref = getPublicContentHref(kind, item.id);
          return (
            <article key={item.id}>
              <time>{item.publishedAt.toDate().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' })}</time>
              {isDraft ? <span className="admin-message-x-status">下書きリンク公開</span> : item.publishedAt.toMillis() > now ? <span className="admin-message-x-status">公開予約</span> : null}
              <p>{item.title}</p>
              {diaryExcerpt ? <p className="admin-content-list-summary">{diaryExcerpt}</p> : null}
              <div>
                {isDraft && item.draftToken ? <Link href={`/draft/${item.draftToken}`} target="_blank" rel="noopener noreferrer" className="admin-content-public-link">下書きURLを開く</Link> : null}
                {!isDraft && publicHref && item.publishedAt.toMillis() <= now ? <Link href={publicHref} className="admin-content-public-link">公開ページ</Link> : null}
                <button type="button" onClick={() => openEdit(item)} disabled={busy}>編集</button>
                <button type="button" onClick={() => void remove(item)} disabled={busy}>削除</button>
              </div>
            </article>
          );
        })}
        {kind === 'works' ? backAlleyItems.filter((item) => item.r18).map((item) => (
          <article key={`r18-${item.id}`} className="admin-portfolio-list-item">
            {item.image ? <ProtectedImage path={item.image.path} alt="" className="admin-portfolio-list-image" /> : null}
            <div className="admin-portfolio-list-labels"><span>R18</span></div>
            <time>{item.publishedAt.toDate().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' })}</time>
            <p>{item.title}</p>
            <div><button type="button" onClick={() => openBackAlleyEdit(item)} disabled={busy}>編集</button><button type="button" onClick={() => void removeBackAlley(item)} disabled={busy}>削除</button></div>
          </article>
        )) : null}
      </section>
    </div>
  );

  return (
    <div className="admin-message-manager">
      <div className="admin-subpage-header"><h2>{editing || editingBackAlley ? `${labels[kind]}編集` : `新しい${labels[kind]}`}</h2><button type="button" onClick={() => { reset(); setMode('list'); }} disabled={busy || preparingPrimary}>一覧へ戻る</button></div>
      <form className="admin-message-form admin-content-form" onSubmit={submit}>
        {supportsCustomUrlId ? <><label htmlFor="content-url-id">URL ID（/{kind === 'works' ? 'works' : kind === 'goods' ? 'goods' : kind === 'techNotes' ? 'tech-notes' : 'portfolio'}/ の後ろ、任意）</label><input id="content-url-id" value={form.urlId} maxLength={80} disabled={Boolean(editingBackAlley)} autoCapitalize="none" spellCheck={false} onChange={(event) => update('urlId', event.target.value)} placeholder="空欄の場合は番号を自動付与" /><p className="admin-content-thumbnail-note">未入力で保存すると、未使用の番号を自動で付与します。手入力では半角小文字の英数字とハイフンを使用できます。変更すると以前のURLは使えなくなります。</p></> : null}
        <label htmlFor="content-title">タイトル</label><input id="content-title" value={form.title} maxLength={120} required onChange={(event) => update('title', event.target.value)} />
        {supportsDraftLink && !backAlley ? <><label htmlFor="content-publication-status">公開方法</label><select id="content-publication-status" value={form.publicationStatus} onChange={(event) => update('publicationStatus', event.target.value as PublicationStatus)}><option value="published">通常公開</option><option value="draft">下書きリンク公開</option></select>{form.publicationStatus === 'draft' ? <p className="admin-content-thumbnail-note">サイト内の一覧や新着には表示されず、ランダムURLを知る人だけが閲覧できます。通常公開に切り替えるとこのURLは無効になります。</p> : null}{form.publicationStatus === 'draft' && form.draftToken ? <p><Link href={`/draft/${form.draftToken}`} target="_blank" rel="noopener noreferrer" className="admin-content-public-link">現在の下書きURLを開く</Link></p> : null}</> : null}
        {kind === 'portfolio' || backAlley ? <><label htmlFor="content-description">説明</label><textarea id="content-description" value={form.description} rows={4} required onChange={(event) => update('description', event.target.value)} /></> : null}
        {supportsRichBody && !backAlley ? (
          <fieldset className="admin-body-editor">
            <legend>本文（文章・外部リンク・メディア・ファイル）</legend>
            <div className="admin-editor-eyecatch-row">
              <strong>{kind === 'diary' ? 'アイキャッチ' : 'ヘッダー画像'}</strong>
              <button type="button" onClick={() => primaryInputRef.current?.click()}>{kind === 'diary' ? 'アイキャッチを設定' : 'ヘッダー画像を設定'}</button>
            </div>
            <div className="admin-editor-toolbar" role="toolbar" aria-label="本文の書式設定" onMouseDown={(event) => event.preventDefault()}>
              <button type="button" onClick={() => moveTextHistory(-1)} aria-label="戻る">戻る</button>
              <button type="button" onClick={() => moveTextHistory(1)} aria-label="進む">進む</button>
              <button type="button" onClick={() => prefixSelectedLines('## ')}>見出し</button>
              <button type="button" onClick={insertTableOfContents}>目次</button>
              <button type="button" onClick={() => prefixSelectedLines('- ')}>箇条書き</button>
              <button type="button" onClick={() => prefixSelectedLines('1. ')}>番号リスト</button>
              <button type="button" onClick={() => replaceTextSelection(() => '\n---\n')}>区切りを追加</button>
              <button type="button" onClick={() => replaceTextSelection((selected) => `**${selected}**`)}>太字</button>
              <button type="button" onClick={() => replaceTextSelection((selected) => `*${selected}*`)}>斜体</button>
              <button type="button" onClick={() => alignSelection('left')}>左揃え</button>
              <button type="button" onClick={() => alignSelection('center')}>中央揃え</button>
              <button type="button" onClick={() => alignSelection('right')}>右揃え</button>
              <button type="button" onClick={insertInlineLink}>リンク</button>
              <button type="button" onClick={insertBodyMedia} disabled={bodyBlocks.length + 2 > MAX_CONTENT_BODY_SEGMENTS || bodyBlocks.filter((block) => block.type === 'media').length >= MAX_CONTENT_MEDIA}>画像</button>
              <button type="button" onClick={insertBodyAttachment} disabled={bodyBlocks.length + 2 > MAX_CONTENT_BODY_SEGMENTS || bodyBlocks.filter((block) => block.type === 'file').length >= MAX_CONTENT_ATTACHMENTS}>ファイル</button>
            </div>
            {bodyBlocks.map((block, index) => (
              <section className="admin-body-block" key={block.id}>
                <div className="admin-body-block-heading">
                  <strong>ブロック {index + 1}</strong>
                  <div>
                    <button type="button" onClick={() => moveBodyBlock(index, -1)} disabled={index === 0}>↑</button>
                    <button type="button" onClick={() => moveBodyBlock(index, 1)} disabled={index === bodyBlocks.length - 1}>↓</button>
                    <button type="button" onClick={() => removeBodyBlock(index)}>削除</button>
                  </div>
                </div>
                {block.type === 'text' ? (
                  <><label htmlFor={`content-body-text-${block.id}`}>文章</label><textarea id={`content-body-text-${block.id}`} rows={12} value={block.value} ref={activeBodyBlockId === block.id ? activeBodyInputRef : undefined} onFocus={(event) => { activeBodyInputRef.current = event.currentTarget; setActiveBodyBlockId(block.id); initializeTextHistory(block.id, block.value); }} onChange={(event) => updateTextBlock(block.id, event.target.value)} placeholder="本文を入力し、選択した文字に上のツールバーから書式を設定できます。" /></>
                ) : null}
                {block.type === 'link' ? (
                  <div className="admin-body-link-fields">
                    <label htmlFor={`content-body-link-label-${block.id}`}>表示テキスト</label><input id={`content-body-link-label-${block.id}`} value={block.label} onChange={(event) => updateBodyBlock(block.id, { label: event.target.value })} />
                    <label htmlFor={`content-body-link-url-${block.id}`}>リンクURL</label><input id={`content-body-link-url-${block.id}`} value={block.href} required={Boolean(block.label || block.href)} onChange={(event) => updateBodyBlock(block.id, { href: event.target.value })} placeholder="https://example.com または /works/..." />
                  </div>
                ) : null}
                {block.type === 'media' ? (
                  <div className="admin-body-media-field">
                    {block.media ? <a href={block.media.url} target="_blank" rel="noreferrer">登録済み{block.media.type === 'video' ? '動画' : '画像'}</a> : null}
                    <label htmlFor={`content-body-media-${block.id}`}>{block.media ? '差し替える' : kind === 'goods' ? '画像を選択' : '画像・動画を選択'}</label>
                    <input id={`content-body-media-${block.id}`} type="file" accept={kind === 'goods' ? 'image/*' : 'image/*,video/*'} required={!block.media && !block.file} onChange={(event) => chooseBodyMedia(block.id, event.target.files?.[0])} />
                    {block.file ? <span>{block.file.name}</span> : null}
                  </div>
                ) : null}
                {block.type === 'file' ? (
                  <div className="admin-body-link-fields">
                    <label htmlFor={`content-body-file-label-${block.id}`}>表示テキスト</label>
                    <input id={`content-body-file-label-${block.id}`} value={block.label} required onChange={(event) => updateBodyBlock(block.id, { label: event.target.value })} placeholder="例: 資料を開く" />
                    {block.attachment ? <a href={block.attachment.url} target="_blank" rel="noreferrer">登録済みファイルを開く</a> : null}
                    <label htmlFor={`content-body-file-${block.id}`}>{block.attachment ? '差し替える' : 'PDFまたはテキストファイルを選択'}</label>
                    <input id={`content-body-file-${block.id}`} type="file" accept={CONTENT_ATTACHMENT_ACCEPT} required={!block.attachment && !block.selectedFile} onChange={(event) => chooseBodyAttachment(block.id, event.target.files?.[0])} />
                    <span>{block.selectedFile?.name ?? block.attachment?.name ?? ''}</span>
                    <small>PDFまたは.txt、1件10MBまで。記事内では通常のリンクとして表示します。</small>
                  </div>
                ) : null}
              </section>
            ))}
          </fieldset>
        ) : null}
        {categoryOptions.length && !backAlley ? <><label htmlFor="content-category">カテゴリ</label><select id="content-category" value={form.category} required onChange={(event) => update('category', event.target.value)}><option value="">選択してください</option>{categoryOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></> : null}
        {kind === 'portfolio' || kind === 'works' ? <><label htmlFor="content-tags">タグ（カンマ区切り）</label><input id="content-tags" value={form.tags} onChange={(event) => update('tags', event.target.value)} /></> : null}
        <label htmlFor="content-published-at">公開日時（日本時間）</label><input id="content-published-at" type="datetime-local" value={form.publishedAt} required onChange={(event) => update('publishedAt', event.target.value)} />
        <label htmlFor="content-primary">{backAlley ? 'R18作品画像' : kind === 'portfolio' ? '作品ファイル（画像・動画）' : kind === 'goods' ? 'グッズ画像（任意）' : kind === 'diary' ? 'アイキャッチ（任意）' : 'サムネイル（任意）'}</label><input ref={primaryInputRef} id="content-primary" type="file" accept={kind === 'portfolio' && !backAlley ? 'image/*,video/*' : 'image/*'} required={requiresPrimary && !primary && !editingBackAlley?.image} disabled={busy || preparingPrimary} onChange={(event) => void choosePrimary(event.target.files?.[0])} />
        {kind !== 'portfolio' && !backAlley ? <p className="admin-content-thumbnail-note">アイキャッチ・サムネイルは16:9で中央トリミングして保存します。本文メディアは元画像のままです。</p> : null}
        {primary ? <div className="admin-media-row"><a href={primary.url} target="_blank" rel="noreferrer">登録済み{primary.type === 'video' ? '動画' : '画像'}</a><button type="button" onClick={() => removeExisting(primary)}>削除</button></div> : null}
        {editingBackAlley?.image ? <ProtectedImage path={editingBackAlley.image.path} alt={editingBackAlley.image.alt} /> : null}
        {newPrimary ? <p>{preparingPrimary ? 'ファイルを準備中…' : newPrimary.name}</p> : null}
        {kind === 'portfolio' && !backAlley && (newPrimary?.type.startsWith('video/') || (!newPrimary && primary?.type === 'video')) ? <><label htmlFor="content-portfolio-thumbnail">動画サムネイル画像</label><input id="content-portfolio-thumbnail" type="file" accept="image/*" required={!portfolioThumbnail && !newPortfolioThumbnail} disabled={busy} onChange={(event) => choosePortfolioThumbnail(event.target.files?.[0])} /><p className="admin-content-thumbnail-note">一覧・トップ・SNS共有で表示する画像です。</p>{portfolioThumbnail ? <div className="admin-media-row"><a href={portfolioThumbnail.url} target="_blank" rel="noreferrer">登録済みサムネイル</a><button type="button" onClick={() => removePortfolioThumbnail(portfolioThumbnail)}>削除</button></div> : null}{newPortfolioThumbnail ? <p>{newPortfolioThumbnail.name}</p> : null}</> : null}
        {kind === 'works' && !editing && !editingBackAlley ? <label className="admin-x-post-toggle"><input type="checkbox" checked={r18} onChange={(event) => { setR18(event.target.checked); setBackAlley(event.target.checked); }} />R18作品にする</label> : null}
        {kind === 'portfolio' || kind === 'works' || kind === 'news' ? <label className="admin-x-post-toggle"><input type="checkbox" checked={form.featured} onChange={(event) => update('featured', event.target.checked)} />注目表示</label> : null}
        {!backAlley ? <details><summary>SEO設定（任意）</summary><div className="admin-content-seo"><label htmlFor="content-seo-title">SEOタイトル</label><input id="content-seo-title" value={form.seoTitle} onChange={(event) => update('seoTitle', event.target.value)} /><label htmlFor="content-seo-description">SEO説明</label><textarea id="content-seo-description" rows={3} value={form.seoDescription} onChange={(event) => update('seoDescription', event.target.value)} /><label className="admin-x-post-toggle"><input type="checkbox" checked={form.noIndex} onChange={(event) => update('noIndex', event.target.checked)} />検索結果に掲載しない</label></div></details> : null}
        {error ? <p className="form-error">{error}</p> : null}<div className="admin-form-actions"><button type="submit" className="pixel-button" disabled={busy || preparingPrimary}>{busy ? '保存中…' : preparingPrimary ? 'ファイルを準備中…' : '保存'}</button></div>
      </form>
    </div>
  );
}
