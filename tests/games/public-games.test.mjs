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
const firebaseAuthProviderSource = await readFile(new URL('../../components/auth/FirebaseAuthProvider.tsx', import.meta.url), 'utf8');
const firestoreRulesSource = await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8');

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

test('ハードモード入口をボスから挑戦の下に表示し、道中から始める', () => {
  assert.match(gameDetailSource, /ボスから挑戦[\s\S]*ハードモード/);
  assert.match(gameDetailSource, /\/play\?mode=hard/);
  assert.match(snowBreakoutSource, /if \(state\.hardMode\) \{\s*startRoadCountdown\(state, frameTime\)/);
});

test('ハードでボスから挑戦する入口はハード設定とボス開始を併用する', () => {
  assert.match(gameDetailSource, /\/play\?mode=hard&start=boss/);
  assert.match(snowBreakoutSource, /state\.debugRun = startFromBoss;\s*state\.hardMode = hardMode;/);
});

test('STARTボタン直下にランキングボタンと閲覧専用ダイアログを表示する', () => {
  assert.match(gameDetailSource, /START[\s\S]*GameRankingButton/);
  assert.match(gameRankingButtonSource, />\s*ランキング\s*</);
  assert.match(rankingDialogSource, /result \? 'ランキング登録' : 'ランキング'/);
  assert.match(rankingDialogSource, /role="tablist"/);
  assert.match(rankingDialogSource, /RANKING_TABS\.map/);
  assert.match(rankingDialogSource, /setActiveMode\(nextMode\)/);
  assert.match(rankingDialogSource, /const modeId = activeMode\.modeId/);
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

test('クリア後は端末別の操作方法を選択できる', () => {
  assert.match(snowBreakoutSource, /操作法を選んでください/);
  assert.match(snowBreakoutSource, /スワイプ操作/);
  assert.match(snowBreakoutSource, /指で操作する人向き/);
  assert.match(snowBreakoutSource, /タッチペンで操作する人向き/);
  assert.match(snowBreakoutSource, /カーソル操作/);
  assert.match(snowBreakoutSource, /マウスで操作する人向き/);
  assert.match(snowBreakoutSource, /タッチパネルで操作する人向き/);
  assert.match(
    snowBreakoutSource,
    /function movePaddleToPointTarget[\s\S]*?followPointer\(state, point, logicalWidth, logicalHeight, frameTime, false, false\)/,
    'タッチ操作は鈍足解除後に移動軌跡を適用せず押下位置へ瞬間移動する',
  );
  assert.doesNotMatch(
    snowBreakoutSource,
    /getFastPaddlePosition/,
    'カーソル操作へ直線移動による遅延を加えない',
  );
  assert.match(snowBreakoutSource, /操作方法が解放されました/);
  assert.match(
    snowBreakoutSource,
    /state\.phase === 'won' && !unlockStoredForRunRef\.current/,
    'デバッグ用のボスフェーズから開始した場合もクリア時に操作方法を解放する',
  );
  assert.match(
    snowBreakoutSource,
    /function startSelectedGameMode[\s\S]*?state\.debugRun[\s\S]*?startBossIntro[\s\S]*?startGame/,
    '選択した操作方法を設定してから通常またはデバッグ用ボス戦を開始する',
  );
  assert.doesNotMatch(
    snowBreakoutSource,
    /state\.debugRun = true;\s*startBossIntro/,
    'ボスフェーズからの挑戦でも開始画面と操作方法選択を飛ばさない',
  );
  assert.match(snowBreakoutSource, /window\.localStorage\.setItem\(CONTROL_UNLOCK_STORAGE_KEY/);
  assert.match(snowBreakoutSource, /profile\?\.snowBreakoutControlsUnlockedAt/);
  assert.match(snowBreakoutSource, /unlockSnowBreakoutControls/);
  assert.match(firebaseAuthProviderSource, /snowBreakoutControlsUnlockedAt: serverTimestamp\(\)/);
  assert.match(firestoreRulesSource, /snowBreakoutControlsUnlockedAt/);
});

test('タッチ操作の鈍足中は保持した目標へ低速移動し、解除後はワープする', () => {
  assert.match(snowBreakoutSource, /state\.controlMethod === 'point' &&[\s\S]*?movePaddleToPointTarget\(/);
  assert.match(snowBreakoutSource, /function setPointPaddleTarget[\s\S]*?state\.mouseTargetX = point\.x;[\s\S]*?state\.mouseTargetY = point\.y;/);
  assert.match(snowBreakoutSource, /function movePaddleToPointTarget[\s\S]*?frameTime < state\.paddleSlowedUntil[\s\S]*?followPointer\(state, point, logicalWidth, logicalHeight, frameTime, true\);[\s\S]*?followPointer\(state, point, logicalWidth, logicalHeight, frameTime, false, false\);/);
});

test('開始前と終了後はバーを追従させず、Canvas内ボタン上ではクリック可能なカーソルにする', () => {
  assert.match(snowBreakoutSource, /function canControlPaddleWithPointer[\s\S]*phase !== 'ready'[\s\S]*phase !== 'won'[\s\S]*phase !== 'lost'/);
  assert.match(snowBreakoutSource, /canControlPaddleWithPointer\(state\.phase\) && !phasePaddleReturning/);
  assert.match(snowBreakoutSource, /if \(!canControlPaddleWithPointer\(state\.phase\)\) return;/);
  assert.match(snowBreakoutSource, /pointIsInsideRect\(point, RANKING_BUTTON_RECT\)/);
  assert.match(snowBreakoutSource, /event\.currentTarget\.style\.cursor = getGamePointerCursor/);
});
