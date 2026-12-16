import type { SalesProposalViewStatus } from '@/lib/sales-proposals/types';

export const PROPOSAL_ACCESS_DEDUPLICATION_MS = 60_000;

const AUTOMATED_USER_AGENT_PATTERN = /(?:bot|crawler|spider|slurp|preview|facebookexternalhit|facebot|twitterbot|linkedinbot|slackbot|discordbot|telegrambot|whatsapp|googleimageproxy|google-inspectiontool|bingpreview|headlesschrome|lighthouse|pagespeed)/i;

export function isAutomatedProposalRequest(method: string, headers: Headers): boolean {
  if (method.toUpperCase() === 'HEAD') return true;
  const purpose = [headers.get('purpose'), headers.get('sec-purpose'), headers.get('x-purpose')]
    .filter(Boolean)
    .join(' ');
  if (/(?:preview|prefetch|prerender)/i.test(purpose)) return true;
  return AUTOMATED_USER_AGENT_PATTERN.test(headers.get('user-agent') || '');
}

export function isShortIntervalProposalAccess(
  nowMilliseconds: number,
  lastCountedMilliseconds: number | null,
): boolean {
  return lastCountedMilliseconds !== null
    && nowMilliseconds - lastCountedMilliseconds < PROPOSAL_ACCESS_DEDUPLICATION_MS;
}

export function proposalAccessStatus(accessCount: number): SalesProposalViewStatus {
  if (accessCount <= 0) return 'unconfirmed';
  if (accessCount === 1) return 'once';
  return 'likely-viewed';
}

