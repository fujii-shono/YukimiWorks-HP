import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { browserGames, getBrowserGame, getVisibleBrowserGame, isBrowserGameVisible } from '../../data/browserGames.ts';
import { getVisibleSiteMapSections, staticSiteMapSections } from '../../data/siteMap.ts';
import { isCircleTestModeEnabled } from '../../data/themeConfig.ts';
import { HARD_MODE_UNLOCK_COOKIE, hasHardModeUnlock, hasHardModeUnlockCookie, hasVerifiedNormalRankingEntry } from '../../lib/games/snowBreakoutUnlock.ts';

const gameDetailSource = await readFile(new URL('../../app/games/[id]/page.tsx', import.meta.url), 'utf8');
const gamePlaySource = await readFile(new URL('../../app/games/[id]/play/page.tsx', import.meta.url), 'utf8');
const hardModeAccessSource = await readFile(new URL('../../components/games/SnowBreakoutHardModeAccess.tsx', import.meta.url), 'utf8');
const gameRankingButtonSource = await readFile(new URL('../../components/games/GameRankingButton.tsx', import.meta.url), 'utf8');
const snowBreakoutSource = await readFile(new URL('../../components/games/SnowBreakoutGame.tsx', import.meta.url), 'utf8');
const rankingDialogSource = await readFile(new URL('../../components/games/SnowBreakoutRankingDialog.tsx', import.meta.url), 'utf8');
const accessRouteSource = await readFile(new URL('../../app/api/games/hard-mode-access/route.ts', import.meta.url), 'utf8');
const rankingSubmitSource = await readFile(new URL('../../app/api/games/runs/submit/route.ts', import.meta.url), 'utf8');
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

test('公開日時前はゲームを隠し、日時到達後またはサークルテスト時に表示する', () => {
  const game = browserGames[0];
  assert.equal(game.publishedAt, '2026-12-24T18:00:00+09:00');
  const justBefore = new Date('2026-12-24T17:59:59+09:00');
  const atRelease = new Date(game.publishedAt);
  assert.equal(isBrowserGameVisible(game, justBefore, false), false);
  assert.equal(isBrowserGameVisible(game, atRelease, false), true);
  assert.equal(isBrowserGameVisible(game, justBefore, true), true);
  assert.equal(getVisibleBrowserGame('snow-breakout', justBefore, false), undefined);
  assert.ok(getVisibleBrowserGame('snow-breakout', atRelease, false));
  assert.ok(getVisibleBrowserGame('snow-breakout', justBefore, true));

  const hiddenLinks = getVisibleSiteMapSections(justBefore, false)
    .flatMap((section) => section.links.map((link) => link.href));
  const publishedLinks = getVisibleSiteMapSections(atRelease, false)
    .flatMap((section) => section.links.map((link) => link.href));
  const testLinks = getVisibleSiteMapSections(justBefore, true)
    .flatMap((section) => section.links.map((link) => link.href));
  assert.ok(!hiddenLinks.includes('/games/snow-breakout'));
  assert.ok(publishedLinks.includes('/games/snow-breakout'));
  assert.ok(testLinks.includes('/games/snow-breakout'));
});

test('ゲーム個別ページにOGP画像をサムネイル表示する', () => {
  assert.match(gameDetailSource, /src=\{game\.ogImage\}/);
  assert.match(gameDetailSource, /browser-game-detail-thumbnail/);
});

test('ハードモード入口をSTARTのすぐ下に表示し、道中から始める', () => {
  assert.match(gameDetailSource, /START\s*<\/Link>[\s\S]*?<SnowBreakoutHardModeLink[\s\S]*?<GameRankingButton/);
  assert.match(hardModeAccessSource, /\/play\?mode=hard/);
  assert.match(snowBreakoutSource, /if \(state\.hardMode\) \{\s*startRoadCountdown\(state, frameTime\)/);
});

test('ハードでボスから挑戦する入口はハード設定とボス開始を併用する', () => {
  assert.match(gameDetailSource, /\/play\?mode=hard&start=boss/);
  assert.match(snowBreakoutSource, /state\.debugRun = startFromBoss;\s*state\.hardMode = hardMode;/);
});

test('通常クリア後だけハードモードを解放し、未解放の直URLを閉じる', () => {
  assert.equal(hasHardModeUnlockCookie(''), false);
  assert.equal(hasHardModeUnlockCookie('snow-breakout-hard-unlocked=0'), false);
  assert.equal(hasHardModeUnlockCookie('other=1; snow-breakout-hard-unlocked=1'), true);
  assert.match(HARD_MODE_UNLOCK_COOKIE, /Path=\/games/);
  assert.equal(hasHardModeUnlock(false, false, true), true);
  assert.equal(hasHardModeUnlock(true, true, false), true);
  assert.equal(hasHardModeUnlock(true, false, true), false);
  assert.match(snowBreakoutSource, /state\.phase === 'won' && !state\.hardMode && !state\.debugRun && !hardUnlockRecordedRef\.current/);
  assert.match(snowBreakoutSource, /if \(firebaseUser\) \{[\s\S]*?unlockSnowBreakoutHardMode\(\)[\s\S]*?else if \(!hasHardModeUnlockCookie\(document\.cookie\)\) \{/);
  assert.match(snowBreakoutSource, /ハードモードが解放されました/);
  assert.match(hardModeAccessSource, /profile\?\.snowBreakoutHardUnlockedAt/);
  assert.match(hardModeAccessSource, /if \(access === 'locked'\) notFound\(\)/);
  assert.match(gamePlaySource, /<SnowBreakoutHardModeGate/);
  assert.match(firebaseAuthProviderSource, /snowBreakoutHardUnlockedAt: serverTimestamp\(\)/);
  assert.match(firestoreRulesSource, /'snowBreakoutHardUnlockedAt'/);
});

test('過去の通常ランキング登録済みユーザーは本人のサーバー管理記録からハードを解放できる', () => {
  assert.equal(hasVerifiedNormalRankingEntry(undefined), false);
  assert.equal(hasVerifiedNormalRankingEntry({ score: 1000, clearTimeMs: 90_000 }), true);
  assert.equal(hasVerifiedNormalRankingEntry({ score: 999, clearTimeMs: 90_000 }), false);
  assert.equal(hasVerifiedNormalRankingEntry({ score: 1000, clearTimeMs: 0 }), false);
  assert.match(accessRouteSource, /requireFirebaseUser\(request\)/);
  assert.match(accessRouteSource, /GAME_RANKING_MODES\.snowBreakoutNormal/);
  assert.match(accessRouteSource, /collection\('entries'\)\.doc\(user.uid\)\.get\(\)/);
  assert.doesNotMatch(accessRouteSource, /transaction\.|\.update\(|\.set\(|\.create\(/);
  assert.match(hardModeAccessSource, /rankAccess\?\.uid === firebaseUser.uid/);
  assert.match(hardModeAccessSource, /fetch\('\/api\/games\/hard-mode-access'/);
});

test('通常ランキング登録と同一トランザクションで解放フラグを保証し、重複送信は追加課金しない', () => {
  assert.match(rankingSubmitSource, /ticket.gameId === SNOW_BREAKOUT_GAME_ID && ticket.modeId === SNOW_BREAKOUT_NORMAL_MODE_ID && !userData\?\.snowBreakoutHardUnlockedAt/);
  assert.match(rankingSubmitSource, /transaction.update\(userRef, \{[\s\S]*?coins: FieldValue.increment\(-coinCost\)[\s\S]*?shouldUnlockHard \? \{ snowBreakoutHardUnlockedAt: now \}/);
  assert.match(rankingSubmitSource, /if \(runSnapshot.exists\)[\s\S]*?transaction.update\(userRef, \{ snowBreakoutHardUnlockedAt: now, updatedAt: now \}\)[\s\S]*?alreadySubmitted: true/);
  assert.match(snowBreakoutSource, /hardUnlockAttemptsRef.current < 3/);
  assert.match(snowBreakoutSource, /hardUnlockRecordedRef.current = false;\s*nextHardUnlockAttemptAtRef.current = performance.now\(\) \+ 2_000/);
});

test('ボス開始は開発環境で明示的に有効化した場合だけ利用できる', () => {
  const previousNodeEnv = process.env.NODE_ENV;
  const previousBossDebug = process.env.NEXT_PUBLIC_CIRCLE_TEST_MODE;
  try {
    process.env.NODE_ENV = 'development';
    delete process.env.NEXT_PUBLIC_CIRCLE_TEST_MODE;
    assert.equal(isCircleTestModeEnabled(), false);
    process.env.NEXT_PUBLIC_CIRCLE_TEST_MODE = 'true';
    assert.equal(isCircleTestModeEnabled(), true);
    process.env.NODE_ENV = 'production';
    assert.equal(isCircleTestModeEnabled(), false);
  } finally {
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousNodeEnv;
    if (previousBossDebug === undefined) delete process.env.NEXT_PUBLIC_CIRCLE_TEST_MODE;
    else process.env.NEXT_PUBLIC_CIRCLE_TEST_MODE = previousBossDebug;
  }

  assert.equal((gameDetailSource.match(/bossDebugEnabled \? \(/g) ?? []).length, 2);
  assert.match(gamePlaySource, /start === 'boss' && !isCircleTestModeEnabled\(\)\) notFound\(\)/);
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
  assert.match(snowBreakoutSource, /freeRetry \? '無料' : '1枚'/);
  assert.match(snowBreakoutSource, /残りコイン：\$\{coinBalance\}枚/);
  assert.match(snowBreakoutSource, /ログイン後にリトライできます/);
  assert.match(snowBreakoutSource, /PENDING_RETRY_STORAGE_KEY/);
  assert.match(snowBreakoutSource, /retryRestoredRef\.current/);
  assert.match(accountControlsSource, /modal === 'coin-purchase'/);
  assert.match(accountControlsSource, />コインが足りません</);
  assert.match(retryRouteSource, /chargeSnapshot\.exists/);
  assert.match(retryRouteSource, /FieldValue\.increment\(-coinCost\)/);
});

test('開始画面にバーの操作と強化・返球方向の説明を表示する', () => {
  assert.match(snowBreakoutSource, /操作方法/);
  assert.match(snowBreakoutSource, /バーを動かしてボールを跳ね返す/);
  assert.match(snowBreakoutSource, /バーの真ん中に当てるとパワーアップするよ/);
  assert.match(snowBreakoutSource, /ボールを返す瞬間にバーを動かすと返球方向を制御できるよ/);
});

test('通常ボス撃破後は傾きと表情を戻してから最後の台詞を表示する', () => {
  assert.match(
    snowBreakoutSource,
    /if \(state\.bossDefeatMessageStep === 2\) \{\s*state\.bossDefeatMessageStep = 3;\s*state\.bossMessage = null;\s*state\.bossMessageUntil = frameTime \+ BOSS_DEFEAT_RETURN_DURATION;[\s\S]*?if \(state\.bossDefeatMessageStep === 3\) \{\s*state\.bossDefeatMessageStep = 4;\s*state\.bossMessage = '来年また遊びましょ！'/,
  );
  assert.match(snowBreakoutSource, /state\.phase === 'boss-defeated' && state\.bossDefeatMessageStep <= 3/);
  assert.match(snowBreakoutSource, /state\.phase === 'boss-defeated' && state\.bossDefeatMessageStep >= 4\s*\? 0/);
});

test('ハード上方つららは低速中も画像上端を画面外に保ち、最後の太いレーザーは交差レーザーと同じ長さで消す', () => {
  assert.match(snowBreakoutSource, /HARD_FALLING_ICICLE_SPAWN_Y = FIELD_TOP - ICICLE_RENDER_HEIGHT \/ 2/);
  assert.match(snowBreakoutSource, /state\.hardMode \? HARD_FALLING_ICICLE_SPAWN_Y : -50/);
  assert.match(snowBreakoutSource, /state\.bossSkill === 'anger-center'\) \{\s*add\(width \/ 2, FIELD_TOP, width \/ 2, targetY, 2\)/);
  assert.doesNotMatch(snowBreakoutSource, /HARD_CENTER_LASER_VISIBLE_DURATION/);
});

test('ハードのHP15%以下でも流れるブロックを起動・更新する', () => {
  assert.match(snowBreakoutSource, /state\.bossPhase === 3 &&\s*shouldStartBossDesperation/);
  assert.match(snowBreakoutSource, /updateBossDesperationBlocks\(state, viewport\.width, frameTime, deltaTime\)/);
  assert.doesNotMatch(snowBreakoutSource, /!state\.hardMode && state\.bossPhase === 3 &&\s*shouldStartBossDesperation/);
  assert.doesNotMatch(snowBreakoutSource, /if \(!state\.hardMode\) updateBossDesperationBlocks/);
});

test('ボスの魔法弾と雪結晶を別タイマーで発射し、ハートボール返球は上向きにする', () => {
  assert.match(snowBreakoutSource, /bossNextMagicAt: number/);
  assert.match(snowBreakoutSource, /bossNextSnowflakeAt: number/);
  assert.match(snowBreakoutSource, /if \(magicDue\) state\.bossNextMagicAt = frameTime \+ BOSS_MAGIC_VOLLEY_INTERVAL/);
  assert.match(snowBreakoutSource, /else state\.bossNextSnowflakeAt = frameTime \+ BOSS_SNOWFLAKE_INTERVAL/);
  assert.match(snowBreakoutSource, /ball\.velocityY = forceUpwardPaddleReturnY\(reflectedVelocity\.y, true\)/);
});

test('クリア後の登録完了・登録しないはゲーム紹介画面へ戻る', () => {
  assert.match(snowBreakoutSource, /router\.replace\('\/games\/snow-breakout'\)/);
  assert.match(snowBreakoutSource, /pointIsInsideRect\(point, SKIP_RANKING_BUTTON_RECT\)[\s\S]*?returnToGameDetail\(\)/);
  assert.match(snowBreakoutSource, /onClose=\{pendingRankingResult \? returnToGameDetail/);
  assert.match(rankingDialogSource, /submitted \? 'ゲーム紹介へ戻る' : '登録しない'/);
});

test('開始時とポーズ中に端末別の操作方法を選択できる', () => {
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
  assert.doesNotMatch(snowBreakoutSource, /操作方法が解放されました/);
  assert.match(snowBreakoutSource, /state\.phase = 'control-select';/);
  assert.match(snowBreakoutSource, /state\.pendingControlMethod = getSnowBreakoutControlMethod/);
  assert.match(snowBreakoutSource, /state\.controlMethod = state\.pendingControlMethod \?\? state\.controlMethod/);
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
  assert.doesNotMatch(snowBreakoutSource, /CONTROL_UNLOCK_STORAGE_KEY/);
  assert.doesNotMatch(firebaseAuthProviderSource, /snowBreakoutControlsUnlockedAt: serverTimestamp\(\)/);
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

test('ゲーム購入はサーバー側の所有フラグでリトライと登録を無料にする', async () => {
  const purchaseScreen = await readFile(new URL('../../components/games/SnowBreakoutPurchase.tsx', import.meta.url), 'utf8');
  const purchaseRoute = await readFile(new URL('../../app/api/games/purchase/route.ts', import.meta.url), 'utf8');
  const submitRoute = await readFile(new URL('../../app/api/games/runs/submit/route.ts', import.meta.url), 'utf8');
  const webhook = await readFile(new URL('../../lib/accountPurchases.server.ts', import.meta.url), 'utf8');
  const rules = await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8');
  assert.match(purchaseRoute, /db\.runTransaction/);
  assert.match(purchaseRoute, /const GAME_COIN_PRICE = 30/);
  assert.match(purchaseRoute, /const GAME_YEN_PRICE = 300/);
  assert.match(purchaseRoute, /coins: FieldValue\.increment\(-GAME_COIN_PRICE\)/);
  assert.match(purchaseRoute, /'line_items\[0\]\[price_data\]\[unit_amount\]': String\(GAME_YEN_PRICE\)/);
  assert.match(purchaseScreen, /src="\/icons\/user\/coin\.png" alt="" width=\{16\} height=\{16\} className="pixel-image" unoptimized \/>30コインで購入/);
  assert.match(purchaseScreen, />300円で購入</);
  assert.match(purchaseRoute, /snowBreakoutPurchased: true/);
  assert.match(retryRouteSource, /hasActiveTicket\(userData, 'blue'\)/);
  assert.match(retryRouteSource, /freeRetry \? 0 : GAME_RETRY_COIN_COST/);
  assert.match(submitRoute, /hasActiveTicket\(userData, 'blue'\)/);
  assert.match(submitRoute, /getRankingSubmissionOutcome\(replay, existing, Boolean\(freeRanking\)\)/);
  assert.match(webhook, /session\.amount_total !== 300 \|\| session\.currency !== 'jpy'/);
  assert.match(rules, /!\('snowBreakoutPurchased' in request\.resource\.data\)/);
});


test('ランキング未更新・同点タイム改善と二重送信では無料を明示し、残高不足だけで未更新送信を拒まない', () => {
  assert.match(rankingDialogSource, /今回のスコアは自己ベスト以下のため、コインは消費されません/);
  assert.match(rankingDialogSource, /同点ですが、クリアタイムを更新しました。コインは消費されません/);
  assert.match(rankingDialogSource, /追加のコイン消費はありません/);
  assert.match(rankingDialogSource, /disabled=\{submitting\}/);
  assert.match(rankingSubmitSource, /const \{ improvesBest, improvesScore, coinCost \} = getRankingSubmissionOutcome/);
  assert.match(rankingSubmitSource, /alreadySubmitted: true, coinsConsumed: 0/);
});
