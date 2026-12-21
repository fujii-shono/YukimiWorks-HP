import { FieldValue, type DocumentData, type DocumentReference } from 'firebase-admin/firestore';
import {
  ACCOUNT_PURCHASE_PRODUCTS,
  getStoredTickets,
  hasActiveTicket,
  isAccountPurchaseProduct,
  subscriptionPeriodEnd,
  type AccountPurchaseProduct,
} from '@/lib/accountPurchaseProducts';
import { getFirebaseAdminServices } from '@/lib/firebase/admin';
import type { UserTicket } from '@/lib/firebase/types';

type StripeCheckoutSession = {
  id?: string;
  client_reference_id?: string | null;
  customer?: string | { id?: string } | null;
  metadata?: Record<string, string> | null;
  mode?: string;
  payment_status?: string;
  amount_total?: number;
  currency?: string;
  status?: string | null;
  subscription?: string | { id?: string } | null;
};

type StripeSubscription = {
  id?: string;
  customer?: string | { id?: string } | null;
  metadata?: Record<string, string> | null;
  status?: string;
  current_period_end?: number;
  items?: { data?: Array<{ current_period_end?: number }> };
};

type StripeInvoice = {
  id?: string;
  billing_reason?: string | null;
  subscription?: string | { id?: string } | null;
  parent?: {
    subscription_details?: {
      subscription?: string | { id?: string } | null;
    } | null;
  } | null;
};

const ACTIVE_SUBSCRIPTION_STATUSES = new Set(['active', 'trialing']);

async function fetchStripeSubscription(subscriptionId: string): Promise<StripeSubscription> {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) throw new Error('STRIPE_NOT_CONFIGURED');
  const response = await fetch(`https://api.stripe.com/v1/subscriptions/${encodeURIComponent(subscriptionId)}`, {
    headers: { Authorization: `Bearer ${secretKey}` },
    cache: 'no-store',
  });
  if (!response.ok) throw new Error('STRIPE_SUBSCRIPTION_FETCH_FAILED');
  return response.json() as Promise<StripeSubscription>;
}

function objectId(value: string | { id?: string } | null | undefined) {
  if (typeof value === 'string') return value;
  return value?.id || null;
}

function productTicket(product: AccountPurchaseProduct) {
  const definition = ACCOUNT_PURCHASE_PRODUCTS[product];
  return 'ticket' in definition ? definition.ticket : null;
}

function rawTickets(data: DocumentData) {
  return Array.isArray(data.tickets)
    ? data.tickets.filter((ticket: unknown): ticket is UserTicket => ticket === 'blue' || ticket === 'night')
    : [];
}

function addTicket(tickets: UserTicket[], ticket: UserTicket) {
  return tickets.includes(ticket) ? tickets : [...tickets, ticket];
}

function removeTicket(tickets: UserTicket[], ticket: UserTicket) {
  return tickets.filter((storedTicket) => storedTicket !== ticket);
}

function eventReference(eventId: string) {
  return getFirebaseAdminServices().db.collection('stripePurchaseEvents').doc(eventId);
}

export async function applyDebugPurchase(uid: string, product: AccountPurchaseProduct) {
  const { db } = getFirebaseAdminServices();
  const userRef = db.collection('users').doc(uid);
  const definition = ACCOUNT_PURCHASE_PRODUCTS[product];

  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(userRef);
    const data = snapshot.data();
    if (!snapshot.exists || !data || (data.role !== 'user' && data.role !== 'admin')) throw new Error('USER_NOT_FOUND');

    const ticket = productTicket(product);
    if (ticket && getStoredTickets(data).includes(ticket)) throw new Error('ALREADY_OWNED');

    const update: Record<string, unknown> = { updatedAt: FieldValue.serverTimestamp() };
    if (definition.coinAmount > 0) update.coins = FieldValue.increment(definition.coinAmount);
    if (ticket) {
      update.tickets = addTicket(rawTickets(data), ticket);
      const expires = Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60;
      update[`stripeSubscriptions.${ticket}`] = {
        subscriptionId: null,
        customerId: null,
        status: 'active',
        currentPeriodEnd: expires,
      };
    }
    transaction.update(userRef, update);
  });
}

async function findSubscriptionOwner(subscriptionId: string) {
  const { db } = getFirebaseAdminServices();
  for (const ticket of ['blue', 'night'] as const) {
    const snapshot = await db
      .collection('users')
      .where(`stripeSubscriptions.${ticket}.subscriptionId`, '==', subscriptionId)
      .limit(1)
      .get();
    const user = snapshot.docs[0];
    if (user) return { userRef: user.ref, ticket };
  }
  return null;
}

async function runIdempotentUserUpdate(
  eventId: string,
  userRef: DocumentReference,
  createUpdate: (data: DocumentData) => Record<string, unknown> | null,
) {
  const { db } = getFirebaseAdminServices();
  const processedEventRef = eventReference(eventId);

  await db.runTransaction(async (transaction) => {
    const [eventSnapshot, userSnapshot] = await Promise.all([
      transaction.get(processedEventRef),
      transaction.get(userRef),
    ]);
    if (eventSnapshot.exists) return;
    const data = userSnapshot.data();
    if (!userSnapshot.exists || !data) throw new Error('USER_NOT_FOUND');

    const update = createUpdate(data);
    if (update) transaction.update(userRef, update);
    transaction.create(processedEventRef, {
      userId: userRef.id,
      processedAt: FieldValue.serverTimestamp(),
    });
  });
}

export async function handleAccountCheckoutCompleted(eventId: string, session: StripeCheckoutSession) {
  if (session.metadata?.kind !== 'account_purchase') return;
  if (!isAccountPurchaseProduct(session.metadata.product)) return;
  if (session.status !== 'complete') return;
  if (session.payment_status !== 'paid' && session.payment_status !== 'no_payment_required') return;

  const uid = session.client_reference_id || session.metadata.uid;
  if (!uid) return;
  const product = session.metadata.product;
  const definition = ACCOUNT_PURCHASE_PRODUCTS[product];
  if (definition.mode === 'payment' && session.payment_status !== 'paid') return;
  const ticket = productTicket(product);
  const customerId = objectId(session.customer);
  const subscriptionId = objectId(session.subscription);
  if (ticket && !subscriptionId) throw new Error('STRIPE_SUBSCRIPTION_MISSING');
  const subscription = ticket && subscriptionId ? await fetchStripeSubscription(subscriptionId) : null;
  const periodEnd = subscription ? subscriptionPeriodEnd(subscription) : null;
  const active = Boolean(subscription && ACTIVE_SUBSCRIPTION_STATUSES.has(subscription.status || '') && typeof periodEnd === 'number' && periodEnd > Date.now() / 1000);
  const { db } = getFirebaseAdminServices();

  await runIdempotentUserUpdate(eventId, db.collection('users').doc(uid), (data) => {
    const update: Record<string, unknown> = {
      updatedAt: FieldValue.serverTimestamp(),
    };
    if (customerId) update.stripeCustomerId = customerId;
    if (definition.coinAmount > 0 && session.payment_status === 'paid') update.coins = FieldValue.increment(definition.coinAmount);
    if (ticket) {
      const storedId = data.stripeSubscriptions?.[ticket]?.subscriptionId;
      if (!storedId || storedId === subscriptionId || !hasActiveTicket(data, ticket)) {
        update.tickets = active ? addTicket(rawTickets(data), ticket) : removeTicket(rawTickets(data), ticket);
        update[`stripeSubscriptions.${ticket}`] = {
          subscriptionId,
          customerId,
          status: subscription?.status || 'unknown',
          currentPeriodEnd: periodEnd,
          updatedAt: FieldValue.serverTimestamp(),
        };
      }
    }
    return update;
  });
}

export async function handleAccountSubscriptionChanged(eventId: string, subscription: StripeSubscription) {
  if (!subscription.id || subscription.metadata?.kind !== 'account_purchase') return;
  if (!isAccountPurchaseProduct(subscription.metadata.product)) return;
  const ticket = productTicket(subscription.metadata.product);
  const uid = subscription.metadata.uid;
  if (!ticket || !uid) return;

  const currentSubscription = subscription.status === 'canceled' ? subscription : await fetchStripeSubscription(subscription.id);
  const customerId = objectId(currentSubscription.customer);
  const periodEnd = subscriptionPeriodEnd(currentSubscription);
  const active = ACTIVE_SUBSCRIPTION_STATUSES.has(currentSubscription.status || '') && typeof periodEnd === 'number' && periodEnd > Date.now() / 1000;
  const { db } = getFirebaseAdminServices();
  await runIdempotentUserUpdate(eventId, db.collection('users').doc(uid), (data) => {
    const storedId = data.stripeSubscriptions?.[ticket]?.subscriptionId;
    if (storedId && storedId !== subscription.id) return null;
    return {
      tickets: active ? addTicket(rawTickets(data), ticket) : removeTicket(rawTickets(data), ticket),
      [`stripeSubscriptions.${ticket}`]: {
        subscriptionId: subscription.id,
        customerId,
        status: currentSubscription.status || 'unknown',
        currentPeriodEnd: periodEnd,
        updatedAt: FieldValue.serverTimestamp(),
      },
      updatedAt: FieldValue.serverTimestamp(),
    };
  });
}

function invoiceSubscriptionId(invoice: StripeInvoice) {
  return objectId(invoice.subscription) || objectId(invoice.parent?.subscription_details?.subscription);
}

export async function handleAccountInvoice(eventId: string, invoice: StripeInvoice, paid: boolean) {
  const subscriptionId = invoiceSubscriptionId(invoice);
  if (!subscriptionId) return;
  const owner = await findSubscriptionOwner(subscriptionId);
  if (!owner) return;

  const subscription = paid ? await fetchStripeSubscription(subscriptionId) : null;
  const periodEnd = subscription ? subscriptionPeriodEnd(subscription) : null;
  const active = Boolean(subscription && ACTIVE_SUBSCRIPTION_STATUSES.has(subscription.status || '') && typeof periodEnd === 'number' && periodEnd > Date.now() / 1000);

  await runIdempotentUserUpdate(eventId, owner.userRef, (data) => {
    const storedSubscription = data.stripeSubscriptions?.[owner.ticket] || {};
    const update: Record<string, unknown> = {
      tickets: active ? addTicket(rawTickets(data), owner.ticket) : removeTicket(rawTickets(data), owner.ticket),
      [`stripeSubscriptions.${owner.ticket}`]: {
        ...storedSubscription,
        subscriptionId,
        status: paid ? subscription?.status || 'unknown' : 'past_due',
        currentPeriodEnd: paid ? periodEnd : storedSubscription.currentPeriodEnd || null,
        updatedAt: FieldValue.serverTimestamp(),
      },
      updatedAt: FieldValue.serverTimestamp(),
    };
    if (active && owner.ticket === 'blue' && invoice.billing_reason === 'subscription_cycle') {
      update.coins = FieldValue.increment(30);
    }
    return update;
  });
}

export type { StripeCheckoutSession, StripeInvoice, StripeSubscription };

export async function handleSnowBreakoutCheckoutCompleted(eventId: string, session: StripeCheckoutSession) {
  if (session.metadata?.kind !== 'snow_breakout_purchase' || session.metadata.gameId !== 'snow-breakout') return;
  if (session.status !== 'complete' || session.payment_status !== 'paid' || session.mode !== 'payment') return;
  if (session.amount_total !== 300 || session.currency !== 'jpy') return;
  const uid = session.client_reference_id;
  if (!uid || uid !== session.metadata.uid) return;
  const customerId = objectId(session.customer);
  const { db } = getFirebaseAdminServices();
  await runIdempotentUserUpdate(eventId, db.collection('users').doc(uid), (data) => {
    if (data.role !== 'user' && data.role !== 'admin') throw new Error('USER_NOT_FOUND');
    return {
      snowBreakoutPurchased: true,
      ...(customerId ? { stripeCustomerId: customerId } : {}),
      updatedAt: FieldValue.serverTimestamp(),
    };
  });
}
