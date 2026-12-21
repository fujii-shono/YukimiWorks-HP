import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { getStoredTickets, hasActiveTicket, subscriptionPeriodEnd } from '../../lib/accountPurchaseProducts.ts';

const now = 1_800_000_000;

function subscription(status, currentPeriodEnd) {
  return { status, currentPeriodEnd, subscriptionId: 'sub_test' };
}

test('チケットは契約状態が有効で期間内のときだけ有効', () => {
  const user = { stripeSubscriptions: { blue: subscription('active', now + 1), night: subscription('trialing', now + 100) } };
  assert.deepEqual(getStoredTickets(user, now), ['blue', 'night']);
  assert.equal(hasActiveTicket(user, 'blue', now + 1), false);
  assert.equal(hasActiveTicket(user, 'night', now + 99), true);
  assert.equal(hasActiveTicket(user, 'night', now + 100), false);
});

test('支払い失敗・解約・期限不明のStripe契約は無効', () => {
  for (const status of ['past_due', 'canceled', 'unpaid', 'incomplete']) {
    assert.equal(hasActiveTicket({ stripeSubscriptions: { blue: subscription(status, now + 100) } }, 'blue', now), false);
  }
  assert.equal(hasActiveTicket({ tickets: ['blue'], stripeSubscriptions: { blue: subscription('active', null) } }, 'blue', now), false);
  assert.equal(hasActiveTicket({ tickets: ['blue'] }, 'blue', now), false);
});

test('新旧のStripe契約形式から期間終了日時を取得する', () => {
  assert.equal(subscriptionPeriodEnd({ items: { data: [{ current_period_end: now + 100 }] } }), now + 100);
  assert.equal(subscriptionPeriodEnd({ current_period_end: now + 50 }), now + 50);
  assert.equal(subscriptionPeriodEnd({ current_period_end: now + 50, items: { data: [{ current_period_end: now + 100 }] } }), now + 100);
  assert.equal(subscriptionPeriodEnd({}), null);
});

test('契約情報のない旧planだけは手動付与として維持する', () => {
  assert.equal(hasActiveTicket({ plan: 'blue' }, 'blue', now), true);
  assert.equal(hasActiveTicket({ plan: 'blue', stripeSubscriptions: { blue: subscription('canceled', now + 100) } }, 'blue', now), false);
});

test('ゲーム無料化はチケットの有効判定をサーバーで使用し、買い切り価格を維持する', async () => {
  const retry = await readFile(new URL('../../app/api/games/retry/route.ts', import.meta.url), 'utf8');
  const submit = await readFile(new URL('../../app/api/games/runs/submit/route.ts', import.meta.url), 'utf8');
  const game = await readFile(new URL('../../components/games/SnowBreakoutGame.tsx', import.meta.url), 'utf8');
  const ranking = await readFile(new URL('../../components/games/SnowBreakoutRankingDialog.tsx', import.meta.url), 'utf8');
  const gamePurchase = await readFile(new URL('../../app/api/games/purchase/route.ts', import.meta.url), 'utf8');
  assert.match(retry, /hasActiveTicket\(userData, 'blue'\)/);
  assert.match(submit, /hasActiveTicket\(userData, 'blue'\)/);
  assert.match(game, /hasActiveTicket\(profile, 'blue'\)/);
  assert.match(ranking, /hasActiveTicket\(profile, 'blue'\)/);
  assert.match(retry, /expectedFree === true && coinCost > 0/);
  assert.match(submit, /expectedFree === true && coinCost > 0/);
  assert.match(gamePurchase, /coins: FieldValue\.increment\(-GAME_COIN_PRICE\)/);
});

test('Stripeの作成・更新・失効イベントと月額Priceを検証する', async () => {
  const webhook = await readFile(new URL('../../app/api/account/webhook/route.ts', import.meta.url), 'utf8');
  const purchases = await readFile(new URL('../../lib/accountPurchases.server.ts', import.meta.url), 'utf8');
  const checkout = await readFile(new URL('../../app/api/account/checkout/route.ts', import.meta.url), 'utf8');
  assert.match(webhook, /customer\.subscription\.created/);
  assert.match(webhook, /customer\.subscription\.deleted/);
  assert.match(webhook, /invoice\.payment_failed/);
  assert.match(purchases, /subscriptionPeriodEnd\(currentSubscription\)/);
  assert.match(purchases, /billing_reason === 'subscription_cycle'/);
  assert.match(purchases, /storedId && storedId !== subscription\.id\) return null/);
  assert.match(checkout, /price\.recurring\?\.interval !== 'month'/);
  assert.match(checkout, /price\.recurring\.interval_count !== 1/);
});
