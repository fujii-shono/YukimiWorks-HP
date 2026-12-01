import 'server-only';

import { unstable_noStore as noStore } from 'next/cache';
import { diaryEntries, getDiaryId, getDiaryPublishedTime, isDiaryPublished, type DiaryBodySegment, type DiaryEntry } from '@/data/diary';
import { buildNewsItems, manualNews, type News, type NewsBodySegment } from '@/data/news';
import { portfolioItems, type PortfolioItem } from '@/data/portfolio';
import { works, type Work, type WorkBodySegment } from '@/data/works';
import type { TechNote } from '@/data/techNotes';
import { isDraftPublication, isValidDraftToken } from '@/lib/content/publication';
import { getFirebaseAdminServices } from '@/lib/firebase/admin';
import { isSafeLinkHref } from '@/lib/format';

type AdminTimestamp = { toDate: () => Date };
type FirebaseDocument = { id: string; data: () => Record<string, unknown> };
type StoredMedia = { type: 'image' | 'video'; url: string; path: string; alt: string };
type StoredAttachment = { url: string; path: string; name: string; contentType: 'application/pdf' | 'text/plain'; size: number };
type StoredBodySegment =
  | { type: 'text'; value: string }
  | { type: 'link'; label: string; href: string }
  | { type: 'file'; label: string; file: StoredAttachment }
  | { type: 'media'; media: StoredMedia };

export type GoodsItem = {
  id: string;
  title: string;
  body: WorkBodySegment[] | string;
  thumbnail: string;
  media: Work['media'];
  publishedAt: string;
  seoTitle?: string;
  seoDescription?: string;
  noIndex?: boolean;
};

export type PublicSiteLink = {
  id: string;
  label: string;
  url: string;
  banner?: { src: string; alt: string };
  order: number;
};

export type PublicDraftContent =
  | { kind: 'works'; item: Work }
  | { kind: 'goods'; item: GoodsItem }
  | { kind: 'news'; item: News }
  | { kind: 'techNotes'; item: TechNote };

function timestampDate(value: unknown): Date | null {
  if (!value || typeof value !== 'object' || !('toDate' in value) || typeof (value as AdminTimestamp).toDate !== 'function') return null;
  const date = (value as AdminTimestamp).toDate();
  return Number.isNaN(date.getTime()) ? null : date;
}

function isMedia(value: unknown): value is StoredMedia {
  if (!value || typeof value !== 'object') return false;
  const media = value as Partial<StoredMedia>;
  return (media.type === 'image' || media.type === 'video') && typeof media.url === 'string' && typeof media.path === 'string' && typeof media.alt === 'string';
}

function isAttachment(value: unknown): value is StoredAttachment {
  if (!value || typeof value !== 'object') return false;
  const file = value as Partial<StoredAttachment>;
  return typeof file.url === 'string'
    && isSafeLinkHref(file.url)
    && typeof file.path === 'string'
    && typeof file.name === 'string'
    && (file.contentType === 'application/pdf' || file.contentType === 'text/plain')
    && typeof file.size === 'number'
    && file.size >= 0
    && file.size <= 10 * 1024 * 1024;
}

function isBodySegment(value: unknown): value is StoredBodySegment {
  if (!value || typeof value !== 'object' || !('type' in value)) return false;
  const segment = value as Record<string, unknown>;
  if (segment.type === 'text') return typeof segment.value === 'string';
  if (segment.type === 'link') return typeof segment.label === 'string' && typeof segment.href === 'string' && isSafeLinkHref(segment.href);
  if (segment.type === 'file') return typeof segment.label === 'string' && isAttachment(segment.file);
  return segment.type === 'media' && isMedia(segment.media);
}

function toPublicBodySegment(segment: StoredBodySegment): WorkBodySegment | DiaryBodySegment {
  if (segment.type === 'media') return { type: 'media', src: segment.media.url, mediaType: segment.media.type, alt: segment.media.alt || undefined };
  if (segment.type === 'file') return { type: 'link', label: segment.label, href: segment.file.url };
  return segment;
}

function strings(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function optionalString(value: unknown) {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function tokyoDate(date: Date) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

function tokyoDateTime(date: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date);
  const values = Object.fromEntries(parts.filter((part) => part.type !== 'literal').map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day} ${values.hour}:${values.minute}`;
}

async function getDocuments(collectionName: string, includeScheduled = false): Promise<FirebaseDocument[]> {
  noStore();
  try {
    const { db } = getFirebaseAdminServices();
    const snapshot = await db.collection(collectionName).orderBy('publishedAt', 'desc').get();
    const now = Date.now();
    return snapshot.docs.filter((document) => {
      if (isDraftPublication(document.data().publicationStatus)) return false;
      if (includeScheduled) return true;
      const publishedAt = timestampDate(document.data().publishedAt);
      return publishedAt !== null && publishedAt.getTime() <= now;
    });
  } catch (error) {
    if (process.env.NODE_ENV === 'development') console.warn(`[firebase-content] ${collectionName} could not be loaded`, error);
    return [];
  }
}

function parseWorkDocument(document: FirebaseDocument): Work | null {
  const data = document.data();
  const publishedAt = timestampDate(data.publishedAt);
  if (
    !publishedAt
    || typeof data.title !== 'string'
    || typeof data.body !== 'string'
    || typeof data.category === 'string'
    || !Array.isArray(data.tags)
    || !Array.isArray(data.media)
  ) return null;
  const thumbnail = isMedia(data.thumbnail) && data.thumbnail.type === 'image' ? data.thumbnail.url : '';
  const media = data.media.filter(isMedia).map((item) => ({ type: item.type, src: item.url, alt: item.alt || undefined }));
  const storedSegments = Array.isArray(data.bodySegments) ? data.bodySegments.filter(isBodySegment).slice(0, 50) : [];
  const body = storedSegments.length ? storedSegments.map(toPublicBodySegment) : data.body;
  return { id: document.id, title: data.title, body, tags: strings(data.tags), thumbnail, ...(storedSegments.length ? {} : { media }), date: tokyoDate(publishedAt), publishedAt: publishedAt.toISOString(), url: optionalString(data.url), featured: data.featured === true, seoTitle: optionalString(data.seoTitle), seoDescription: optionalString(data.seoDescription), noIndex: data.noIndex === true };
}

function parseGoodsDocument(document: FirebaseDocument): GoodsItem | null {
  const data = document.data();
  const publishedAt = timestampDate(data.publishedAt);
  if (!publishedAt || typeof data.title !== 'string') return null;
  const legacyDescription = typeof data.description === 'string' ? data.description : '';
  const storedSegments = Array.isArray(data.bodySegments) ? data.bodySegments.filter(isBodySegment).slice(0, 50) : [];
  const body = storedSegments.length ? storedSegments.map(toPublicBodySegment) as WorkBodySegment[] : typeof data.body === 'string' ? data.body : legacyDescription;
  const thumbnailMedia = isMedia(data.thumbnail) && data.thumbnail.type === 'image'
    ? data.thumbnail
    : isMedia(data.image) && data.image.type === 'image' ? data.image : null;
  const media = Array.isArray(data.media)
    ? data.media.filter(isMedia).map((item) => ({ type: item.type, src: item.url, alt: item.alt || undefined }))
    : [];
  return { id: document.id, title: data.title, body, thumbnail: thumbnailMedia?.url ?? '', media, publishedAt: publishedAt.toISOString(), seoTitle: optionalString(data.seoTitle), seoDescription: optionalString(data.seoDescription), noIndex: data.noIndex === true };
}

function parseNewsDocument(document: FirebaseDocument): News | null {
  const data = document.data();
  const publishedAt = timestampDate(data.publishedAt);
  if (!publishedAt || typeof data.title !== 'string' || typeof data.body !== 'string') return null;
  const storedSegments = Array.isArray(data.bodySegments) ? data.bodySegments.filter(isBodySegment).slice(0, 50) : [];
  const mediaSegments: NewsBodySegment[] = Array.isArray(data.media) ? data.media.filter(isMedia).map((item) => ({ type: 'media', src: item.url, mediaType: item.type, alt: item.alt || undefined })) : [];
  const body: NewsBodySegment[] | string = storedSegments.length
    ? storedSegments.map(toPublicBodySegment)
    : mediaSegments.length ? [{ type: 'text', value: data.body }, ...mediaSegments] : data.body;
  const thumbnail = isMedia(data.thumbnail) && data.thumbnail.type === 'image' ? data.thumbnail.url : '';
  return { id: document.id, title: data.title, body, thumbnail, date: tokyoDate(publishedAt), publishedAt: publishedAt.toISOString(), featured: data.featured === true, seoTitle: optionalString(data.seoTitle), seoDescription: optionalString(data.seoDescription), ogImage: thumbnail || undefined, noIndex: data.noIndex === true, source: 'manual' };
}

function parseTechNoteDocument(document: FirebaseDocument): TechNote | null {
  const data = document.data();
  const publishedAt = timestampDate(data.publishedAt);
  if (!publishedAt || typeof data.title !== 'string' || typeof data.body !== 'string') return null;
  const storedSegments = Array.isArray(data.bodySegments) ? data.bodySegments.filter(isBodySegment).slice(0, 50) : [];
  const mediaSegments = Array.isArray(data.media)
    ? data.media.filter(isMedia).map((item) => ({ type: 'media' as const, src: item.url, mediaType: item.type, alt: item.alt || undefined }))
    : [];
  const body = storedSegments.length
    ? storedSegments.map(toPublicBodySegment)
    : mediaSegments.length ? [{ type: 'text' as const, value: data.body }, ...mediaSegments] : data.body;
  const thumbnail = isMedia(data.thumbnail) && data.thumbnail.type === 'image' ? data.thumbnail.url : undefined;
  return { id: document.id, title: data.title, body, thumbnail, publishedAt: publishedAt.toISOString(), seoTitle: optionalString(data.seoTitle), seoDescription: optionalString(data.seoDescription), noIndex: data.noIndex === true };
}

function mergeById<T extends { id: string }>(staticItems: T[], firebaseItems: T[], getDate: (item: T) => string) {
  const existingIds = new Set(staticItems.map((item) => item.id));
  return [...staticItems, ...firebaseItems.filter((item) => !existingIds.has(item.id))].sort((a, b) => getDate(b).localeCompare(getDate(a)));
}

export async function getAllWorks(): Promise<Work[]> {
  const documents = await getDocuments('works');
  // 管理画面で扱えない旧形式・不完全な成果物は、公開一覧と作品由来ニュースの両方から除外する。
  const firebaseItems = documents.flatMap((document) => {
    const item = parseWorkDocument(document);
    return item ? [item] : [];
  });
  return mergeById(works, firebaseItems, (item) => item.publishedAt ?? item.date ?? '');
}

export async function getAllGoods(): Promise<GoodsItem[]> {
  const documents = await getDocuments('goods');
  return documents.flatMap((document) => {
    const item = parseGoodsDocument(document);
    return item ? [item] : [];
  });
}

export async function getAllSiteLinks(): Promise<PublicSiteLink[]> {
  noStore();
  try {
    const { db } = getFirebaseAdminServices();
    const snapshot = await db.collection('links').orderBy('order', 'asc').get();
    return snapshot.docs.flatMap((document): PublicSiteLink[] => {
      const data = document.data();
      if (typeof data.label !== 'string' || typeof data.url !== 'string' || !isSafeLinkHref(data.url)) return [];
      const banner = isMedia(data.banner) && data.banner.type === 'image'
        ? { src: data.banner.url, alt: data.banner.alt || `${data.label}のバナー` }
        : undefined;
      return [{ id: document.id, label: data.label, url: data.url, banner, order: typeof data.order === 'number' ? data.order : 0 }];
    });
  } catch (error) {
    if (process.env.NODE_ENV === 'development') console.warn('[firebase-content] links could not be loaded', error);
    return [];
  }
}

export async function getAllPortfolioItems(): Promise<PortfolioItem[]> {
  const documents = await getDocuments('portfolioItems');
  const firebaseItems = documents.flatMap((document): PortfolioItem[] => {
    const data = document.data();
    const publishedAt = timestampDate(data.publishedAt);
    const media = isMedia(data.media) ? data.media : isMedia(data.image) && data.image.type === 'image' ? data.image : null;
    const thumbnail = isMedia(data.thumbnail) && data.thumbnail.type === 'image' ? data.thumbnail : null;
    if (!publishedAt || typeof data.title !== 'string' || typeof data.description !== 'string' || !media || (media.type === 'video' && !thumbnail)) return [];
    const content: PortfolioItem['content'] = media.type === 'video'
      ? { kind: 'video', src: media.url, poster: thumbnail!.url, alt: media.alt || data.title }
      : { kind: 'image', src: media.url, alt: media.alt || data.title };
    return [{ id: document.id, title: data.title, href: `/portfolio/${document.id}`, category: 'illustration', content, description: data.description, date: tokyoDate(publishedAt), publishedAt: publishedAt.toISOString(), year: Number(tokyoDate(publishedAt).slice(0, 4)), tags: strings(data.tags), featured: data.featured === true, seoTitle: optionalString(data.seoTitle), seoDescription: optionalString(data.seoDescription), noIndex: data.noIndex === true }];
  });
  return mergeById(portfolioItems, firebaseItems, (item) => item.publishedAt ?? item.date ?? String(item.year ?? ''));
}

export async function getAllDiaryEntries(): Promise<DiaryEntry[]> {
  const documents = await getDocuments('diaryEntries');
  const firebaseItems = documents.flatMap((document): DiaryEntry[] => {
    const data = document.data();
    const publishedAt = timestampDate(data.publishedAt);
    if (!publishedAt || typeof data.title !== 'string' || typeof data.body !== 'string' || !['chat', 'report', 'development', 'behind-the-scenes', 'content-creation-tips'].includes(String(data.category))) return [];
    const eyecatch = isMedia(data.eyecatch) && data.eyecatch.type === 'image' ? data.eyecatch : undefined;
    const storedSegments = Array.isArray(data.bodySegments) ? data.bodySegments.filter(isBodySegment).slice(0, 50) : [];
    const body = storedSegments.length ? storedSegments.map(toPublicBodySegment) as DiaryBodySegment[] : data.body;
    return [{ id: document.id, title: data.title, body, category: data.category as DiaryEntry['category'], publishedAt: tokyoDateTime(publishedAt), eyecatch: eyecatch?.url, eyecatchAlt: eyecatch?.alt || undefined, seoTitle: optionalString(data.seoTitle), seoDescription: optionalString(data.seoDescription), noIndex: data.noIndex === true }];
  });
  const existingIds = new Set(diaryEntries.map(getDiaryId));
  return [...diaryEntries.filter((entry) => isDiaryPublished(entry)), ...firebaseItems.filter((entry) => !existingIds.has(entry.id ?? ''))].sort((a, b) => getDiaryPublishedTime(b).localeCompare(getDiaryPublishedTime(a)));
}

export async function getAllManualNews(): Promise<News[]> {
  const documents = await getDocuments('news');
  const firebaseItems = documents.flatMap((document) => {
    const item = parseNewsDocument(document);
    return item ? [item] : [];
  });
  return mergeById(manualNews, firebaseItems, (item) => item.publishedAt ?? item.date);
}

export async function getAllNewsItems() {
  const [manualItems, workItems] = await Promise.all([getAllManualNews(), getAllWorks()]);
  return buildNewsItems(manualItems, workItems);
}

export async function getAllTechNotes(): Promise<TechNote[]> {
  const documents = await getDocuments('techNotes');
  return documents.flatMap((document) => {
    const item = parseTechNoteDocument(document);
    return item ? [item] : [];
  });
}

export async function getDraftContentByToken(token: string): Promise<PublicDraftContent | null> {
  noStore();
  if (!isValidDraftToken(token)) return null;

  try {
    const { db } = getFirebaseAdminServices();
    const kinds = ['works', 'goods', 'news', 'techNotes'] as const;
    const snapshots = await Promise.all(kinds.map((kind) => db.collection(kind).where('draftToken', '==', token).limit(1).get()));

    for (let index = 0; index < snapshots.length; index += 1) {
      const document = snapshots[index].docs[0];
      if (!document || !isDraftPublication(document.data().publicationStatus)) continue;
      const kind = kinds[index];
      if (kind === 'works') {
        const item = parseWorkDocument(document);
        if (item) return { kind, item };
      } else if (kind === 'goods') {
        const item = parseGoodsDocument(document);
        if (item) return { kind, item };
      } else if (kind === 'news') {
        const item = parseNewsDocument(document);
        if (item) return { kind, item };
      } else {
        const item = parseTechNoteDocument(document);
        if (item) return { kind, item };
      }
    }
  } catch (error) {
    if (process.env.NODE_ENV === 'development') console.warn('[firebase-content] draft could not be loaded', error);
  }

  return null;
}
