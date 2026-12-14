import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { browserGames, getBrowserGame } from '../../data/browserGames.ts';
import { staticSiteMapSections } from '../../data/siteMap.ts';

const gameDetailSource = await readFile(new URL('../../app/games/[id]/page.tsx', import.meta.url), 'utf8');
const gameRankingButtonSource = await readFile(new URL('../../components/games/GameRankingButton.tsx', import.meta.url), 'utf8');
const snowBreakoutSource = await readFile(new URL('../../components/games/SnowBreakoutGame.tsx', import.meta.url), 'utf8');
const rankingDialogSource = await readFile(new URL('../../components/games/SnowBreakoutRankingDialog.tsx', import.meta.url), 'utf8');
const retryRouteSource = await readFile(new URL('../../app/api/games/retry/route.ts', import.meta.url), 'utf8');
const accountControlsSource = await readFile(new URL('../../components/auth/AccountControls.tsx', import.meta.url), 'utf8');

test('公開ゲームはサンタ・クレースの挑戦だけに限定する', () => {
  assert.deepEqual(browserGames.map((game) => game.id), ['snow-breakout']);
  assert.equal(getBrowserGame('test-game'), undefined);
});

test('サイトマップに初期検証用ゲームを含めない', () => {
  const hrefs = staticSiteMapSections.flatMap((section) => section.links.map((link) => link.href));

  assert.ok(hrefs.includes('/games/snow-breakout'));
  assert.ok(!hrefs.includes('/games/test-game'));
});

test('ゲーム個別ページにOGP画像をサムネイル表示する', () => {
  assert.match(gameDetailSource, /src=\{game\.ogImage\}/);
  assert.match(gameDetailSource, /browser-game-detail-thumbnail/);
});

test('STARTボタン直下にランキングボタンと閲覧専用ダイアログを表示する', () => {
  assert.match(gameDetailSource, /START[\s\S]*GameRankingButton/);
  assert.match(gameRankingButtonSource, />\s*ランキング\s*</);
  assert.match(rankingDialogSource, /result \? 'ランキング登録' : 'ランキング'/);
  assert.match(rankingDialogSource, /entries\.slice\(0, 100\)/);
});

test('リトライはコイン1枚を表示し、冪等なサーバー処理で消費する', () => {
  assert.match(snowBreakoutSource, /coin: '\/icons\/user\/coin\.png'/);
  assert.match(snowBreakoutSource, /fillText\('1枚'/);
  assert.match(snowBreakoutSource, /残りコイン：\$\{coinBalance\}枚/);
  assert.match(snowBreakoutSource, /ログイン後にリトライできます/);
  assert.match(snowBreakoutSource, /PENDING_RETRY_STORAGE_KEY/);
  assert.match(snowBreakoutSource, /retryRestoredRef\.current/);
  assert.match(accountControlsSource, /modal === 'coin-purchase'/);
  assert.match(accountControlsSource, />コインが足りません</);
  assert.match(retryRouteSource, /chargeSnapshot\.exists/);
  assert.match(retryRouteSource, /FieldValue\.increment\(-GAME_RETRY_COIN_COST\)/);
});

test('開始画面にバーの操作と強化・返球方向の説明を表示する', () => {
  assert.match(snowBreakoutSource, /操作方法/);
  assert.match(snowBreakoutSource, /バーを動かしてボールを跳ね返す/);
  assert.match(snowBreakoutSource, /バーの真ん中に当てるとパワーアップするよ/);
  assert.match(snowBreakoutSource, /ボールを返す瞬間にバーを動かすと返球方向を制御できるよ/);
});

test('開始前と終了後はバーを追従させず、Canvas内ボタン上ではクリック可能なカーソルにする', () => {
  assert.match(snowBreakoutSource, /function canControlPaddleWithPointer[\s\S]*phase !== 'ready'[\s\S]*phase !== 'won'[\s\S]*phase !== 'lost'/);
  assert.match(snowBreakoutSource, /canControlPaddleWithPointer\(state\.phase\) && !respawnPaused/);
  assert.match(snowBreakoutSource, /if \(!canControlPaddleWithPointer\(state\.phase\)\) return;/);
  assert.match(snowBreakoutSource, /pointIsInsideRect\(point, RANKING_BUTTON_RECT\)/);
  assert.match(snowBreakoutSource, /event\.currentTarget\.style\.cursor = getGamePointerCursor/);
});
