import { createHash, randomBytes } from 'node:crypto';
import { FieldValue, Timestamp, type DocumentData, type QueryDocumentSnapshot } from 'firebase-admin/firestore';
import { corporateProposalDestinationPaths } from '@/data/corporateProposalDestinations';
import { getFirebaseAdminServices } from '@/lib/firebase/admin';
import { isShortIntervalProposalAccess } from '@/lib/sales-proposals/tracking';
import type {
  SalesProposalLinkType,
  SalesProposalRecord,
} from '@/lib/sales-proposals/types';

const COLLECTION = 'salesProposals';
const COMPANY_LOCK_COLLECTION = 'salesProposalCompanies';
const SHORT_SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,38}[a-z0-9]$/;
const PROPOSAL_ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,38}[a-z0-9]-[A-Za-z0-9_-]{22}$/;

type StoredSalesProposal = {
  companyName: string;
  companyKey?: string;
  shortSlug: string;
  linkType: SalesProposalLinkType;
  destinationPath: string | null;
  active: boolean;
  pdfVersion?: string;
  pdfSize?: number;
  pdfUpdatedAt?: Timestamp;
  accessCount: number;
  lastAccessedAt: Timestamp | null;
  lastCountedAt: Timestamp | null;
  createdBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

function normalizeCompanyName(companyName: string) {
  return companyName.normalize('NFKC').replace(/\s+/g, ' ').trim().toLocaleLowerCase('ja');
}

function companyLockId(companyKey: string) {
  return createHash('sha256').update(companyKey).digest('hex');
}

function timestampToIso(value: unknown): string | null {
  return value instanceof Timestamp ? value.toDate().toISOString() : null;
}

function serializeProposal(
  snapshot: QueryDocumentSnapshot<DocumentData> | { id: string; data(): DocumentData },
  origin: string,
): SalesProposalRecord {
  const data = snapshot.data() as StoredSalesProposal;
  return {
    id: snapshot.id,
    companyName: data.companyName,
    shortSlug: data.shortSlug,
    linkType: data.linkType,
    destinationPath: data.destinationPath || null,
    active: data.active === true,
    pdf: isPdfVersion(data.pdfVersion)
      ? { size: data.pdfSize || 0, updatedAt: timestampToIso(data.pdfUpdatedAt) }
      : null,
    accessCount: Number.isInteger(data.accessCount) ? data.accessCount : 0,
    lastAccessedAt: timestampToIso(data.lastAccessedAt),
    issuedAt: timestampToIso(data.createdAt) || new Date(0).toISOString(),
    createdAt: timestampToIso(data.createdAt) || new Date(0).toISOString(),
    updatedAt: timestampToIso(data.updatedAt) || new Date(0).toISOString(),
    url: `${origin}/proposal/${snapshot.id}`,
  };
}

function requiredString(formData: FormData, key: string, maxLength: number) {
  const value = formData.get(key);
  if (typeof value !== 'string' || !value.trim() || value.trim().length > maxLength) {
    throw new Error(`${key}が正しくありません。`);
  }
  return value.trim();
}

export async function listSalesProposals(origin: string): Promise<SalesProposalRecord[]> {
  const { db } = getFirebaseAdminServices();
  const snapshot = await db.collection(COLLECTION).orderBy('updatedAt', 'desc').get();
  return snapshot.docs.map((doc) => serializeProposal(doc, origin));
}

export async function createSalesProposal(formData: FormData, createdBy: string, origin: string) {
  const companyName = requiredString(formData, 'companyName', 120);
  const companyKey = normalizeCompanyName(companyName);
  const shortSlug = requiredString(formData, 'shortSlug', 40).toLowerCase();
  if (!SHORT_SLUG_PATTERN.test(shortSlug)) throw new Error('URL用の短い表記は小文字英数字とハイフンのみで2〜40文字にしてください。');
  if (formData.get('safeSlugConfirmed') !== 'true') {
    throw new Error('URL用表記に個人名や非公開の案件名が含まれないことを確認してください。');
  }

  const id = `${shortSlug}-${randomBytes(16).toString('base64url')}`;
  const now = Timestamp.now();
  const destinationPath = requiredString(formData, 'destinationPath', 160);
  if (!corporateProposalDestinationPaths.has(destinationPath)) {
    throw new Error('選択できないリンク先です。');
  }
  const { db } = getFirebaseAdminServices();

  const proposalRef = db.collection(COLLECTION).doc(id);
  const lockRef = db.collection(COMPANY_LOCK_COLLECTION).doc(companyLockId(companyKey));
  await db.runTransaction(async (transaction) => {
    const [lockSnapshot, proposalSnapshot] = await Promise.all([
      transaction.get(lockRef),
      transaction.get(db.collection(COLLECTION)),
    ]);
    const companyAlreadyExists = proposalSnapshot.docs.some((doc) => {
      const existingCompanyName = doc.data().companyName;
      return typeof existingCompanyName === 'string' && normalizeCompanyName(existingCompanyName) === companyKey;
    });
    if (lockSnapshot.exists || companyAlreadyExists) throw new Error('COMPANY_ALREADY_EXISTS');
    transaction.create(proposalRef, {
      companyName,
      companyKey,
      shortSlug,
      linkType: 'hp',
      destinationPath,
      active: true,
      accessCount: 0,
      lastAccessedAt: null,
      lastCountedAt: null,
      createdBy,
      createdAt: now,
      updatedAt: now,
    } satisfies StoredSalesProposal);
    transaction.create(lockRef, { companyKey, proposalId: id, createdAt: now });
  });

  const snapshot = await db.collection(COLLECTION).doc(id).get();
  return serializeProposal({ id: snapshot.id, data: () => snapshot.data() || {} }, origin);
}

export async function deleteSalesProposal(id: string) {
  if (!PROPOSAL_ID_PATTERN.test(id)) throw new Error('営業リンクIDが正しくありません。');
  const { db } = getFirebaseAdminServices();
  const ref = db.collection(COLLECTION).doc(id);
  const pdfVersion = await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists) throw new Error('NOT_FOUND');
    const data = snapshot.data() as StoredSalesProposal;
    const companyKey = data.companyKey || normalizeCompanyName(data.companyName);
    const lockRef = db.collection(COMPANY_LOCK_COLLECTION).doc(companyLockId(companyKey));
    const lockSnapshot = await transaction.get(lockRef);
    transaction.delete(ref);
    if (lockSnapshot.data()?.proposalId === id) transaction.delete(lockRef);
    return data.pdfVersion;
  });
  await deleteStoredPdf(id, pdfVersion);
}

export async function updateSalesProposal(
  id: string,
  changes: { active?: unknown },
  origin: string,
) {
  if (!PROPOSAL_ID_PATTERN.test(id)) throw new Error('営業リンクIDが正しくありません。');
  const update: Record<string, unknown> = { updatedAt: Timestamp.now() };
  if (changes.active !== undefined) {
    if (typeof changes.active !== 'boolean') throw new Error('有効状態が正しくありません。');
    update.active = changes.active;
  }
  if (Object.keys(update).length === 1) throw new Error('更新項目がありません。');

  const { db } = getFirebaseAdminServices();
  const ref = db.collection(COLLECTION).doc(id);
  const existing = await ref.get();
  if (!existing.exists) throw new Error('NOT_FOUND');
  await ref.update(update);
  const snapshot = await ref.get();
  return serializeProposal({ id: snapshot.id, data: () => snapshot.data() || {} }, origin);
}

export async function getActiveSalesProposal(id: string) {
  if (!PROPOSAL_ID_PATTERN.test(id)) return null;
  const { db } = getFirebaseAdminServices();
  const snapshot = await db.collection(COLLECTION).doc(id).get();
  if (!snapshot.exists) return null;
  const data = snapshot.data() as StoredSalesProposal;
  if (!data.active) return null;
  return { id: snapshot.id, ...data };
}


function storedPdfFile(id: string, version: string) {
  return getFirebaseAdminServices().storage.bucket().file('private/sales-proposals/' + id + '/' + version + '.pdf');
}

function isPdfVersion(version: unknown): version is string {
  return typeof version === 'string' && /^[a-f0-9]{32}$/.test(version);
}

async function deleteStoredPdf(id: string, version: unknown) {
  if (!isPdfVersion(version)) return;
  try {
    await storedPdfFile(id, version).delete({ ignoreNotFound: true });
  } catch {
    // Access has already been revoked in Firestore; a cleanup failure cannot publish an old object.
    console.warn('[sales-proposals] Could not remove a private PDF object.');
  }
}

export async function replaceSalesProposalPdf(id: string, bytes: Buffer, origin: string) {
  if (!PROPOSAL_ID_PATTERN.test(id)) throw new Error('NOT_FOUND');
  const ref = getFirebaseAdminServices().db.collection(COLLECTION).doc(id);
  if (!(await ref.get()).exists) throw new Error('NOT_FOUND');
  const version = randomBytes(16).toString('hex');
  const file = storedPdfFile(id, version);

  let previousVersion: unknown;
  try {
    await file.save(bytes, {
      resumable: false,
      metadata: { contentType: 'application/pdf', cacheControl: 'private, no-store' },
    });
    previousVersion = await getFirebaseAdminServices().db.runTransaction(async (transaction) => {
      const current = await transaction.get(ref);
      if (!current.exists) throw new Error('NOT_FOUND');
      const now = Timestamp.now();
      transaction.update(ref, { pdfVersion: version, pdfSize: bytes.length, pdfUpdatedAt: now, updatedAt: now });
      return current.data()?.pdfVersion;
    });
  } catch (error) {
    // A timed-out commit may have succeeded. Only remove an object we can confirm is not referenced.
    const current = await ref.get().catch(() => null);
    if (current && current.data()?.pdfVersion !== version) await deleteStoredPdf(id, version);
    throw error;
  }
  await deleteStoredPdf(id, previousVersion);
  const updated = await ref.get();
  if (!updated.exists) throw new Error('NOT_FOUND');
  return serializeProposal({ id, data: () => updated.data() || {} }, origin);
}

export async function removeSalesProposalPdf(id: string, origin: string) {
  if (!PROPOSAL_ID_PATTERN.test(id)) throw new Error('NOT_FOUND');
  const { db } = getFirebaseAdminServices();
  const ref = db.collection(COLLECTION).doc(id);
  const version = await db.runTransaction(async (transaction) => {
    const current = await transaction.get(ref);
    if (!current.exists) throw new Error('NOT_FOUND');
    transaction.update(ref, {
      pdfVersion: FieldValue.delete(),
      pdfSize: FieldValue.delete(),
      pdfUpdatedAt: FieldValue.delete(),
      updatedAt: Timestamp.now(),
    });
    return current.data()?.pdfVersion;
  });
  await deleteStoredPdf(id, version);
  const updated = await ref.get();
  if (!updated.exists) throw new Error('NOT_FOUND');
  return serializeProposal({ id, data: () => updated.data() || {} }, origin);
}

export async function readActiveSalesProposalPdf(id: string, version: string) {
  if (!PROPOSAL_ID_PATTERN.test(id) || !isPdfVersion(version)) return null;
  let bytes: Buffer;
  try {
    [bytes] = await storedPdfFile(id, version).download();
  } catch {
    return null;
  }
  // If the link or file changed during the Storage read, never serve the stale version.
  const current = await getActiveSalesProposal(id);
  return current?.pdfVersion === version ? new Uint8Array(bytes) : null;
}

export async function recordSalesProposalAccess(id: string, now = Timestamp.now()) {
  const { db } = getFirebaseAdminServices();
  const ref = db.collection(COLLECTION).doc(id);
  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists || snapshot.data()?.active !== true) return false;
    const lastCountedAt = snapshot.data()?.lastCountedAt;
    const lastMilliseconds = lastCountedAt instanceof Timestamp ? lastCountedAt.toMillis() : null;
    if (isShortIntervalProposalAccess(now.toMillis(), lastMilliseconds)) return false;
    transaction.update(ref, {
      accessCount: FieldValue.increment(1),
      lastAccessedAt: now,
      lastCountedAt: now,
      updatedAt: now,
    });
    return true;
  });
}

