'use client';

import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  type DocumentData,
  type QueryDocumentSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { getFirebaseServices } from '@/lib/firebase/client';
import { isSafeLinkHref } from '@/lib/format';
import { isDraftPublication, isValidDraftToken } from '@/lib/content/publication';
import type {
  FirebaseContentMedia,
  FirebaseContentAttachment,
  FirebaseContentBodySegment,
  FirebaseDiaryEntry,
  FirebaseGoodsItem,
  FirebaseNews,
  FirebasePortfolioItem,
  FirebaseTechNote,
  FirebaseWork,
} from '@/lib/firebase/types';

export type ContentKind = 'portfolio' | 'works' | 'goods' | 'diary' | 'news' | 'techNotes';
export type FirebaseContentByKind = {
  portfolio: FirebasePortfolioItem;
  works: FirebaseWork;
  goods: FirebaseGoodsItem;
  diary: FirebaseDiaryEntry;
  news: FirebaseNews;
  techNotes: FirebaseTechNote;
};

export const contentCollectionNames: Record<ContentKind, string> = {
  portfolio: 'portfolioItems',
  works: 'works',
  goods: 'goods',
  diary: 'diaryEntries',
  news: 'news',
  techNotes: 'techNotes',
};

export const MAX_CONTENT_MEDIA = 8;
export const MAX_CONTENT_BODY_SEGMENTS = 50;
export const MAX_CONTENT_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_CONTENT_VIDEO_BYTES = 100 * 1024 * 1024;
export const MAX_CONTENT_ATTACHMENTS = 8;
export const MAX_CONTENT_ATTACHMENT_BYTES = 10 * 1024 * 1024;
export const CONTENT_ATTACHMENT_ACCEPT = '.pdf,.txt,application/pdf,text/plain';

function attachmentContentType(file: File): FirebaseContentAttachment['contentType'] | null {
  const extension = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
  if (extension === '.pdf' && (file.type === 'application/pdf' || !file.type)) return 'application/pdf';
  if (extension === '.txt' && (file.type === 'text/plain' || !file.type)) return 'text/plain';
  return null;
}

function isAttachment(value: unknown): value is FirebaseContentAttachment {
  if (!value || typeof value !== 'object') return false;
  const file = value as Partial<FirebaseContentAttachment>;
  return typeof file.url === 'string'
    && isSafeLinkHref(file.url)
    && typeof file.path === 'string'
    && typeof file.name === 'string'
    && (file.contentType === 'application/pdf' || file.contentType === 'text/plain')
    && typeof file.size === 'number'
    && file.size >= 0
    && file.size <= MAX_CONTENT_ATTACHMENT_BYTES;
}

function isMedia(value: unknown): value is FirebaseContentMedia {
  if (!value || typeof value !== 'object') return false;
  const media = value as Partial<FirebaseContentMedia>;
  return (
    (media.type === 'image' || media.type === 'video') &&
    typeof media.url === 'string' &&
    typeof media.path === 'string' &&
    typeof media.alt === 'string'
  );
}

function isBodySegment(value: unknown): value is FirebaseContentBodySegment {
  if (!value || typeof value !== 'object' || !('type' in value)) return false;
  const segment = value as Partial<FirebaseContentBodySegment> & { type?: unknown };
  if (segment.type === 'text') return 'value' in segment && typeof segment.value === 'string';
  if (segment.type === 'link') return 'label' in segment && typeof segment.label === 'string' && 'href' in segment && typeof segment.href === 'string' && isSafeLinkHref(segment.href);
  if (segment.type === 'file') return 'label' in segment && typeof segment.label === 'string' && 'file' in segment && isAttachment(segment.file);
  return segment.type === 'media' && 'media' in segment && isMedia(segment.media);
}

function optionalString(data: DocumentData, key: string) {
  return typeof data[key] === 'string' && data[key].trim() ? data[key] : undefined;
}

function common(snapshot: QueryDocumentSnapshot<DocumentData>) {
  const data = snapshot.data();
  if (typeof data.title !== 'string' || !(data.publishedAt instanceof Timestamp)) return null;
  return {
    id: snapshot.id,
    title: data.title,
    publishedAt: data.publishedAt,
    seoTitle: optionalString(data, 'seoTitle'),
    seoDescription: optionalString(data, 'seoDescription'),
    noIndex: data.noIndex === true,
    publicationStatus: isDraftPublication(data.publicationStatus) ? 'draft' as const : 'published' as const,
    draftToken: isValidDraftToken(data.draftToken) ? data.draftToken : null,
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt : undefined,
    updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt : undefined,
  };
}

function parseContent<K extends ContentKind>(kind: K, snapshot: QueryDocumentSnapshot<DocumentData>): FirebaseContentByKind[K] | null {
  const data = snapshot.data();
  const base = common(snapshot);
  if (!base) return null;

  if (kind === 'portfolio') {
    const media = isMedia(data.media) ? data.media : isMedia(data.image) && data.image.type === 'image' ? data.image : null;
    const thumbnail = isMedia(data.thumbnail) && data.thumbnail.type === 'image' ? data.thumbnail : undefined;
    if (typeof data.description !== 'string' || !Array.isArray(data.tags) || !media || (media.type === 'video' && !thumbnail)) return null;
    return { ...base, description: data.description, tags: data.tags.filter((tag: unknown) => typeof tag === 'string'), media, thumbnail, featured: data.featured === true } as FirebaseContentByKind[K];
  }
  if (kind === 'works') {
    if (typeof data.body !== 'string' || !Array.isArray(data.tags) || !Array.isArray(data.media)) return null;
    const bodySegments = Array.isArray(data.bodySegments) ? data.bodySegments.filter(isBodySegment).slice(0, MAX_CONTENT_BODY_SEGMENTS) : [];
    return { ...base, body: data.body, bodySegments, tags: data.tags.filter((tag: unknown) => typeof tag === 'string'), thumbnail: isMedia(data.thumbnail) && data.thumbnail.type === 'image' ? data.thumbnail : undefined, media: data.media.filter(isMedia).slice(0, MAX_CONTENT_MEDIA), url: optionalString(data, 'url'), featured: data.featured === true } as FirebaseContentByKind[K];
  }
  if (kind === 'goods') {
    const legacyDescription = typeof data.description === 'string' ? data.description : '';
    const body = typeof data.body === 'string' ? data.body : legacyDescription;
    const bodySegments = Array.isArray(data.bodySegments) ? data.bodySegments.filter(isBodySegment).slice(0, MAX_CONTENT_BODY_SEGMENTS) : [];
    const thumbnail = isMedia(data.thumbnail) && data.thumbnail.type === 'image'
      ? data.thumbnail
      : isMedia(data.image) && data.image.type === 'image' ? data.image : undefined;
    const media = Array.isArray(data.media) ? data.media.filter(isMedia).slice(0, MAX_CONTENT_MEDIA) : [];
    return { ...base, body, bodySegments, description: legacyDescription || body, thumbnail, image: thumbnail, media } as FirebaseContentByKind[K];
  }
  if (kind === 'diary') {
    if (typeof data.body !== 'string' || !['chat', 'report', 'development', 'behind-the-scenes', 'content-creation-tips'].includes(data.category)) return null;
    const bodySegments = Array.isArray(data.bodySegments) ? data.bodySegments.filter(isBodySegment).slice(0, MAX_CONTENT_BODY_SEGMENTS) : [];
    return { ...base, body: data.body, bodySegments, category: data.category, eyecatch: isMedia(data.eyecatch) && data.eyecatch.type === 'image' ? data.eyecatch : undefined } as FirebaseContentByKind[K];
  }
  if (typeof data.body !== 'string' || !Array.isArray(data.media)) return null;
  const bodySegments = Array.isArray(data.bodySegments) ? data.bodySegments.filter(isBodySegment).slice(0, MAX_CONTENT_BODY_SEGMENTS) : [];
  return { ...base, body: data.body, bodySegments, thumbnail: isMedia(data.thumbnail) && data.thumbnail.type === 'image' ? data.thumbnail : undefined, media: data.media.filter(isMedia).slice(0, MAX_CONTENT_MEDIA), featured: data.featured === true } as FirebaseContentByKind[K];
}

export function subscribeToFirebaseContent<K extends ContentKind>(kind: K, onItems: (items: FirebaseContentByKind[K][]) => void, onError?: () => void): Unsubscribe {
  const services = getFirebaseServices();
  if (!services) {
    onItems([]);
    return () => {};
  }
  const contentQuery = query(collection(services.db, contentCollectionNames[kind]), orderBy('publishedAt', 'desc'));
  return onSnapshot(contentQuery, (snapshot) => onItems(snapshot.docs.map((item) => parseContent(kind, item)).filter((item): item is FirebaseContentByKind[K] => item !== null)), () => onError?.());
}

export function validateContentFiles(files: File[], existingCount: number, imageOnly = false) {
  if (files.length + existingCount > MAX_CONTENT_MEDIA) throw new Error(`メディアは最大${MAX_CONTENT_MEDIA}件までです。`);
  for (const file of files) {
    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');
    if (!isImage && (!isVideo || imageOnly)) throw new Error(imageOnly ? '画像ファイルだけアップロードできます。' : '画像または動画だけアップロードできます。');
    if (isImage && file.size > MAX_CONTENT_IMAGE_BYTES) throw new Error('画像1枚の上限は10MBです。');
    if (isVideo && file.size > MAX_CONTENT_VIDEO_BYTES) throw new Error('動画1本の上限は100MBです。');
  }
}

export function validateContentAttachment(file: File, existingCount: number) {
  if (existingCount >= MAX_CONTENT_ATTACHMENTS) throw new Error(`本文ファイルは最大${MAX_CONTENT_ATTACHMENTS}件までです。`);
  if (!attachmentContentType(file)) throw new Error('PDFまたはテキストファイル（.txt）を選択してください。');
  if (file.size > MAX_CONTENT_ATTACHMENT_BYTES) throw new Error('本文ファイル1件の上限は10MBです。');
}

export async function uploadContentAttachment(kind: ContentKind, recordId: string, file: File): Promise<FirebaseContentAttachment> {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase が設定されていません。');
  validateContentAttachment(file, 0);
  const contentType = attachmentContentType(file);
  if (!contentType) throw new Error('PDFまたはテキストファイル（.txt）を選択してください。');
  const extension = contentType === 'application/pdf' ? '.pdf' : '.txt';
  const path = `content/${kind}/${recordId}/${crypto.randomUUID()}${extension}`;
  const fileRef = ref(services.storage, path);
  try {
    await uploadBytes(fileRef, file, { contentType, contentDisposition: 'inline' });
    return { url: await getDownloadURL(fileRef), path, name: file.name, contentType, size: file.size };
  } catch (error) {
    await deleteObject(fileRef).catch(() => undefined);
    throw error;
  }
}

export async function uploadContentFiles(kind: ContentKind | 'links', recordId: string, files: File[], imageOnly = false) {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase が設定されていません。');
  validateContentFiles(files, 0, imageOnly);
  const uploaded: FirebaseContentMedia[] = [];
  try {
    for (const file of files) {
      const extension = file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.')).toLowerCase() : '';
      const path = `content/${kind}/${recordId}/${crypto.randomUUID()}${extension}`;
      const fileRef = ref(services.storage, path);
      await uploadBytes(fileRef, file, { contentType: file.type });
      uploaded.push({ type: file.type.startsWith('video/') ? 'video' : 'image', url: await getDownloadURL(fileRef), path, alt: '' });
    }
    return uploaded;
  } catch (error) {
    await Promise.allSettled(uploaded.map((item) => deleteObject(ref(services.storage, item.path))));
    throw error;
  }
}

export async function saveFirebaseContent(kind: ContentKind, id: string | undefined, value: Record<string, unknown> & { title: string; publishedAt: Date }, creating = !id, previousId = id) {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase が設定されていません。');
  if (!value.title.trim() || Number.isNaN(value.publishedAt.getTime())) throw new Error('タイトルと公開日時を入力してください。');
  const recordRef = id ? doc(services.db, contentCollectionNames[kind], id) : doc(collection(services.db, contentCollectionNames[kind]));
  const storedValue = { ...value, title: value.title.trim(), publishedAt: Timestamp.fromDate(value.publishedAt), updatedAt: serverTimestamp(), ...(creating ? { createdAt: serverTimestamp() } : {}) };
  if (creating) {
    await runTransaction(services.db, async (transaction) => {
      if ((await transaction.get(recordRef)).exists()) {
        throw new Error(`URL ID「${recordRef.id}」はすでに登録されています。別のIDを入力してください。`);
      }
      transaction.set(recordRef, storedValue);
    });
  } else if (previousId && previousId !== recordRef.id) {
    const previousRef = doc(services.db, contentCollectionNames[kind], previousId);
    await runTransaction(services.db, async (transaction) => {
      const [previousSnapshot, targetSnapshot] = await Promise.all([transaction.get(previousRef), transaction.get(recordRef)]);
      if (!previousSnapshot.exists()) throw new Error('URL IDの変更元データが見つかりません。画面を再読み込みして、もう一度お試しください。');
      if (targetSnapshot.exists()) throw new Error(`URL ID「${recordRef.id}」はすでに登録されています。別のIDを入力してください。`);
      const migratedValue: Record<string, unknown> = { ...previousSnapshot.data(), ...storedValue };
      delete migratedValue.showToc;
      if (kind === 'news') delete migratedValue.summary;
      if (kind === 'works') delete migratedValue.description;
      if (kind === 'news' || kind === 'works') delete migratedValue.category;
      if (kind === 'portfolio') delete migratedValue.image;
      transaction.set(recordRef, migratedValue);
      transaction.delete(previousRef);
    });
  } else {
    await setDoc(recordRef, { ...storedValue, ...(kind === 'portfolio' ? { image: deleteField() } : { showToc: deleteField() }), ...(kind === 'news' ? { summary: deleteField(), category: deleteField() } : {}), ...(kind === 'works' ? { description: deleteField(), category: deleteField() } : {}) }, { merge: true });
  }
  return recordRef.id;
}

export async function deleteFirebaseContent(kind: ContentKind, item: FirebaseContentByKind[ContentKind]) {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase が設定されていません。');
  await deleteDoc(doc(services.db, contentCollectionNames[kind], item.id));
  await deleteContentMedia([...getContentMedia(kind, item), ...getContentAttachments(item)]);
}

export function getContentMedia(kind: ContentKind, item: FirebaseContentByKind[ContentKind]): FirebaseContentMedia[] {
  if (kind === 'portfolio') {
    const portfolio = item as FirebasePortfolioItem;
    return [portfolio.media, ...(portfolio.thumbnail ? [portfolio.thumbnail] : [])]
      .filter((media, index, all) => all.findIndex((candidate) => candidate.path === media.path) === index);
  }
  if (kind === 'diary') {
    const diary = item as FirebaseDiaryEntry;
    const bodyMedia = diary.bodySegments.flatMap((segment) => segment.type === 'media' ? [segment.media] : []);
    return [...(diary.eyecatch ? [diary.eyecatch] : []), ...bodyMedia].filter((media, index, all) => all.findIndex((candidate) => candidate.path === media.path) === index);
  }
  if (kind === 'goods') {
    const goods = item as FirebaseGoodsItem;
    const bodyMedia = goods.bodySegments.flatMap((segment) => segment.type === 'media' ? [segment.media] : []);
    return [...(goods.thumbnail ? [goods.thumbnail] : []), ...goods.media, ...bodyMedia]
      .filter((media, index, all) => all.findIndex((candidate) => candidate.path === media.path) === index);
  }
  const rich = item as FirebaseWork | FirebaseNews | FirebaseTechNote;
  const bodyMedia = rich.bodySegments.flatMap((segment) => segment.type === 'media' ? [segment.media] : []);
  return [...(rich.thumbnail ? [rich.thumbnail] : []), ...rich.media, ...bodyMedia].filter((media, index, all) => all.findIndex((candidate) => candidate.path === media.path) === index);
}

export function getContentAttachments(item: FirebaseContentByKind[ContentKind]): FirebaseContentAttachment[] {
  if (!('bodySegments' in item)) return [];
  return item.bodySegments.flatMap((segment) => segment.type === 'file' ? [segment.file] : []);
}

export async function deleteContentMedia(media: Array<{ path: string }>) {
  const services = getFirebaseServices();
  if (!services) return;
  await Promise.allSettled(media.map((item) => deleteObject(ref(services.storage, item.path))));
}
