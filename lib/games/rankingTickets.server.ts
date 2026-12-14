import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import type { GameRunTicket } from './rankings.ts';

const RUN_TICKET_LIFETIME_MS = 2 * 60 * 60 * 1000;

type TicketPayload = Omit<GameRunTicket, 'token'>;

function getSigningSecret() {
  const configured = process.env.GAME_RUN_SIGNING_SECRET?.trim();
  if (configured) return configured;
  if (process.env.NODE_ENV !== 'production') return 'local-game-run-signing-secret-change-me';
  throw new Error('GAME_RUN_SIGNING_SECRET is not configured.');
}
function encode(value: string) {
  return Buffer.from(value, 'utf8').toString('base64url');
}

function sign(encodedPayload: string) {
  return createHmac('sha256', getSigningSecret()).update(encodedPayload).digest('base64url');
}

export function issueGameRunTicket(gameId: string, modeId: string, rulesVersion: string): GameRunTicket {
  const issuedAt = Date.now();
  const payload: TicketPayload = {
    runId: randomUUID(),
    gameId,
    modeId,
    rulesVersion,
    issuedAt,
    expiresAt: issuedAt + RUN_TICKET_LIFETIME_MS,
  };
  const encodedPayload = encode(JSON.stringify(payload));
  return { ...payload, token: `${encodedPayload}.${sign(encodedPayload)}` };
}

export function verifyGameRunTicket(token: unknown): TicketPayload | null {
  if (typeof token !== 'string') return null;
  const [encodedPayload, signature, extra] = token.split('.');
  if (!encodedPayload || !signature || extra) return null;
  const expected = Buffer.from(sign(encodedPayload));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as Partial<TicketPayload>;
    if (
      typeof parsed.runId !== 'string' ||
      typeof parsed.gameId !== 'string' ||
      typeof parsed.modeId !== 'string' ||
      typeof parsed.rulesVersion !== 'string' ||
      typeof parsed.issuedAt !== 'number' ||
      typeof parsed.expiresAt !== 'number' ||
      parsed.expiresAt < Date.now() ||
      parsed.issuedAt > Date.now() + 60_000
    ) return null;
    return parsed as TicketPayload;
  } catch {
    return null;
  }
}
