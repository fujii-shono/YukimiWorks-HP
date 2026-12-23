import type { UserTicket } from '@/lib/firebase/types';

export const ACCOUNT_PURCHASE_PRODUCTS = {
  'coin-10': {
    label: 'コイン10枚',
    mode: 'payment',
    priceEnvironmentKey: 'STRIPE_PRICE_COIN_10',
    coinAmount: 10,
  },
  'coin-110': {
    label: 'コイン100+10枚',
    mode: 'payment',
    priceEnvironmentKey: 'STRIPE_PRICE_COIN_110',
    coinAmount: 110,
  },
  'blue-ticket': {
    label: '青チケット',
    mode: 'subscription',
    priceEnvironmentKey: 'STRIPE_PRICE_BLUE_TICKET',
    ticket: 'blue',
    coinAmount: 30,
    yenAmount: 500,
  },
  'night-ticket': {
    label: '夜チケット',
    mode: 'subscription',
    priceEnvironmentKey: 'STRIPE_PRICE_NIGHT_TICKET',
    ticket: 'night',
    coinAmount: 0,
    yenAmount: 1000,
  },
} as const satisfies Record<
  string,
  {
    label: string;
    mode: 'payment' | 'subscription';
    priceEnvironmentKey: string;
    coinAmount: number;
    ticket?: UserTicket;
    yenAmount?: number;
  }
>;

export type AccountPurchaseProduct = keyof typeof ACCOUNT_PURCHASE_PRODUCTS;

export function isAccountPurchaseProduct(value: unknown): value is AccountPurchaseProduct {
  return typeof value === 'string' && value in ACCOUNT_PURCHASE_PRODUCTS;
}

export function subscriptionPeriodEnd(subscription: {
  current_period_end?: number;
  items?: { data?: Array<{ current_period_end?: number }> };
}) {
  const itemEnds = subscription.items?.data?.map((item) => item.current_period_end).filter((end): end is number => typeof end === 'number') || [];
  return itemEnds.length > 0 ? Math.max(...itemEnds) : subscription.current_period_end || null;
}

export function hasActiveTicket(data: Record<string, unknown>, ticket: UserTicket, nowSeconds = Date.now() / 1000) {
  const subscriptions = data.stripeSubscriptions;
  const subscription = subscriptions && typeof subscriptions === 'object'
    ? (subscriptions as Record<string, unknown>)[ticket]
    : null;
  if (subscription && typeof subscription === 'object') {
    const state = subscription as Record<string, unknown>;
    return (state.status === 'active' || state.status === 'trialing')
      && typeof state.currentPeriodEnd === 'number'
      && state.currentPeriodEnd > nowSeconds;
  }
  // 旧planはStripe契約情報のない手動付与データとして維持する。
  return data.plan === ticket;
}

export function getStoredTickets(data: Record<string, unknown>, nowSeconds = Date.now() / 1000): UserTicket[] {
  return (['blue', 'night'] as const).filter((ticket) => hasActiveTicket(data, ticket, nowSeconds));
}
