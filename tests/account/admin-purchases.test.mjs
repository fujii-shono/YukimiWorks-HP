import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const controls = await readFile(new URL('../../components/auth/AccountControls.tsx', import.meta.url), 'utf8');
const checkout = await readFile(new URL('../../app/api/account/checkout/route.ts', import.meta.url), 'utf8');
const purchases = await readFile(new URL('../../lib/accountPurchases.server.ts', import.meta.url), 'utf8');

test('管理者の設定画面にも購入欄を表示し、購入APIとデバッグ購入で受け付ける', () => {
  assert.match(controls, /\{isAdmin \? \([\s\S]*?管理画面へ[\s\S]*?\) : null\}\s*<div className="account-purchases">/);
  assert.match(controls, /\{coinPurchasePanel\}[\s\S]*?<h3>チケット購入<\/h3>/);
  assert.match(checkout, /\['user', 'admin'\]\.includes\(userData\.role\)/);
  assert.match(purchases, /data\.role !== 'user' && data\.role !== 'admin'/);
});
