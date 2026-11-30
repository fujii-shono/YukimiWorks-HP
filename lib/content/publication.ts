export type PublicationStatus = 'published' | 'draft';

export const DRAFT_TOKEN_PATTERN = /^[a-f0-9]{32}$/;

export function createDraftToken() {
  return crypto.randomUUID().replaceAll('-', '');
}

export function isDraftPublication(value: unknown): value is 'draft' {
  return value === 'draft';
}

export function isValidDraftToken(value: unknown): value is string {
  return typeof value === 'string' && DRAFT_TOKEN_PATTERN.test(value);
}
