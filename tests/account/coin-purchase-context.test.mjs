import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const controls = await readFile(new URL('../../components/auth/AccountControls.tsx', import.meta.url), 'utf8');
const retryGame = await readFile(new URL('../../components/games/SnowBreakoutGame.tsx', import.meta.url), 'utf8');
const gamePurchase = await readFile(new URL('../../components/games/SnowBreakoutPurchase.tsx', import.meta.url), 'utf8');

test('コイン不足案内はリトライと作品購入で分ける', () => {
  assert.match(retryGame, /returnUrl\.searchParams\.set\('retryPurchase', '1'\)/);
  assert.match(gamePurchase, /view: 'coin-purchase'/);
  assert.match(controls, /setRetryCoinPurchase\(requested === 'coin-purchase' && Boolean\(returnTo\?\.includes\('retryPurchase=1'\)\)\)/);
  assert.match(controls, /retryCoinPurchase\s*\? 'リトライにはコイン1枚が必要です。コインを購入すると、自動でリトライを開始します。'/);
  assert.match(controls, /: 'この作品の購入にはコイン30枚が必要です。コインを購入後、もう一度作品の購入をお試しください。'/);
  assert.match(controls, /setRetryCoinPurchase\(retryPurchase\)/);
  assert.match(controls, /青チケットもおすすめ/);
  assert.match(controls, /有効期間中はサンタ・クレースのリトライとランキング登録が無料/);
  assert.match(controls, /買い切り購入には30コインが必要/);
});

test('作品購入のコイン不足時は選択モーダルを閉じてコイン購入モーダルを開く', () => {
  assert.match(gamePurchase, /body\.code === 'INSUFFICIENT_COINS'[\s\S]*?setOpen\(false\);[\s\S]*?view: 'coin-purchase'/);
  assert.doesNotMatch(gamePurchase, /コインが足りません。アカウントのコイン購入から追加できます。/);
  assert.doesNotMatch(gamePurchase, /コイン購入画面を開く/);
});

test('不足時の購入欄に商品アイコンを表示し、購入済みの商品は再購入できない', () => {
  assert.match(controls, /src="\/icons\/user\/coin\.png"[^>]*\/>コイン購入/);
  assert.match(controls, /src="\/icons\/user\/blue-ticket\.png"[^>]*\/>青チケットもおすすめ/);
  assert.match(controls, /青チケットもおすすめ[\s\S]*?disabled=\{purchasing !== null \|\| hasBlueTicket\}[\s\S]*?\{hasBlueTicket \? '購入済み' : '購入'\}/);
  assert.match(gamePurchase, /if \(profile\?\.snowBreakoutPurchased\) return <>[\s\S]*?<button[^>]*disabled>購入済み<\/button>/);
});

test('コイン購入後は元の作品購入へ戻り、Stripe遷移後も復元する', () => {
  assert.match(gamePurchase, /returnUrl\.searchParams\.set\('coinPurchaseForGame', '1'\)/);
  assert.match(gamePurchase, /yukimi:account-modal-closed/);
  assert.match(gamePurchase, /if \(!profile\?\.snowBreakoutPurchased\) setOpen\(true\)/);
  assert.match(controls, /previousModal\.current === 'coin-purchase' && modal === null/);
  assert.match(controls, /retryPurchase \|\| gameCoinPurchase \? 'coin-purchase' : 'settings'/);
});
