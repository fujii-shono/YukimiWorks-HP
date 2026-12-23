import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const controls = await readFile(new URL('../../components/auth/AccountControls.tsx', import.meta.url), 'utf8');
const checkout = await readFile(new URL('../../app/api/account/checkout/route.ts', import.meta.url), 'utf8');
const portal = await readFile(new URL('../../app/api/account/portal/route.ts', import.meta.url), 'utf8');

test('チケット説明と月額表示を設定画面に示す', () => {
  assert.match(controls, /青チケット（ゲーム遊び放題\+コイン30枚）/);
  assert.match(controls, /夜チケット（R18作品遊び放題）/);
  assert.match(controls, /<span>500円\/月<\/span>/);
  assert.match(controls, /<span>1000円\/月<\/span>/);
});

test('Stripe購入と契約管理からサークルページへ戻る', () => {
  assert.match(checkout, /value : '\/circle'/);
  assert.match(checkout, /withPurchaseResult\(returnTo, 'success'\)/);
  assert.match(checkout, /withPurchaseResult\(returnTo, 'canceled'\)/);
  assert.match(portal, /\/circle\?purchase=portal-return/);
  assert.match(controls, /setPurchaseReturnTo\(undefined\); setModal\('settings'\)/);
});
