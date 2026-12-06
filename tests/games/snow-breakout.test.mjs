import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SNOW_BREAKOUT_BASE_BALL_SPEED,
  SNOW_BREAKOUT_COUNTERATTACK_SPEED,
  circleIntersectsRect,
  getSnowBreakoutDamage,
  getHorizontalCapsuleCollision,
  getPaddleDeltaTarget,
  getPaddleFollowTarget,
  getSweptHorizontalCapsuleCollision,
  isStrictPaddleCenterHit,
  reduceSnowBreakoutPlayerHp,
  resolvePaddleReturnVelocity,
  shouldTriggerBossCounterattack,
  shouldKeepGoldenBall,
} from '../../lib/games/snowBreakout.ts';

test('通常速度は420でボス反撃はその1.5倍になる', () => {
  assert.equal(SNOW_BREAKOUT_BASE_BALL_SPEED, 420);
  assert.equal(SNOW_BREAKOUT_COUNTERATTACK_SPEED, 630);
});

test('通常ボールは通常ブロックに1ダメージを与える', () => {
  assert.equal(getSnowBreakoutDamage('pink', false), 1);
  assert.equal(getSnowBreakoutDamage('gold', false), 1);
  assert.equal(getSnowBreakoutDamage('violet', false), 1);
});

test('星ブロックは強化ボールだけが破壊できる', () => {
  assert.equal(getSnowBreakoutDamage('star', false), 0);
  assert.equal(getSnowBreakoutDamage('star', true), 1);
});

test('強化ボールは通常ブロックに2ダメージを与える', () => {
  assert.equal(getSnowBreakoutDamage('pink', true), 2);
  assert.equal(getSnowBreakoutDamage('gold', true), 2);
  assert.equal(getSnowBreakoutDamage('violet', true), 2);
});

test('バーは有効なポインター位置へ完全追従し、画面外とブロック上では追従しない', () => {
  const blocks = [{ x: 200, y: 200, width: 84, height: 42 }];
  assert.deepEqual(getPaddleFollowTarget(270, 700, 540, 800, 112, 20, blocks), { x: 214, y: 690 });
  assert.equal(getPaddleFollowTarget(20, 700, 540, 800, 112, 20, blocks), null);
  assert.equal(getPaddleFollowTarget(240, 220, 540, 800, 112, 20, blocks), null);
});

test('スマートフォン操作は指の絶対位置ではなく移動量だけをバーへ加える', () => {
  const target = getPaddleDeltaTarget(214, 690, 18, -24, 540, 800, 112, 20, []);
  assert.deepEqual(target, { x: 232, y: 666 });
  assert.equal(getPaddleDeltaTarget(4, 690, -18, 0, 540, 800, 112, 20, []), null);
});

test('プレイヤーHPはミスごとに1減り、0未満にならない', () => {
  assert.equal(reduceSnowBreakoutPlayerHp(3), 2);
  assert.equal(reduceSnowBreakoutPlayerHp(1), 0);
  assert.equal(reduceSnowBreakoutPlayerHp(0), 0);
});

test('1ラリー中のボス5回目の命中で反撃し、倒した場合は反撃しない', () => {
  assert.equal(shouldTriggerBossCounterattack(4, 10), false);
  assert.equal(shouldTriggerBossCounterattack(5, 10), true);
  assert.equal(shouldTriggerBossCounterattack(5, 0), false);
});

test('強化時間後も保護対象の中では強化を維持する', () => {
  assert.equal(shouldKeepGoldenBall(1_900, 2_000, false), true);
  assert.equal(shouldKeepGoldenBall(2_100, 2_000, true), true);
  assert.equal(shouldKeepGoldenBall(2_100, 2_000, false), false);
});

test('円と矩形の衝突を境界上でも検出する', () => {
  const rect = { x: 100, y: 100, width: 80, height: 40 };
  assert.equal(circleIntersectsRect(90, 120, 10, rect), true);
  assert.equal(circleIntersectsRect(80, 120, 10, rect), false);
});

test('バー中央では上へ、丸い左端では左斜めへ反射する法線を返す', () => {
  const paddle = { x: 100, y: 600, width: 190, height: 34 };
  const topHit = getHorizontalCapsuleCollision(195, 590, 10, paddle, 0, 100);
  assert.ok(topHit);
  assert.equal(topHit.normalX, 0);
  assert.equal(topHit.normalY, -1);

  const roundedLeftHit = getHorizontalCapsuleCollision(96, 602, 10, paddle, 100, 100);
  assert.ok(roundedLeftHit);
  assert.ok(roundedLeftHit.normalX < 0);
  assert.ok(roundedLeftHit.normalY < 0);
});

test('バーが返球後のボールを追い越しても後ろ向きに反射しない', () => {
  const reflected = resolvePaddleReturnVelocity({
    ballVelocityX: 0,
    ballVelocityY: -360,
    paddleVelocityX: 0,
    paddleVelocityY: -700,
    normalX: 0,
    normalY: -1,
    centerHit: false,
  });
  assert.ok(reflected);
  assert.ok(reflected.y < 0);
  const movingAway = resolvePaddleReturnVelocity({
    ballVelocityX: 0,
    ballVelocityY: -360,
    paddleVelocityX: 0,
    paddleVelocityY: -700,
    normalX: 0,
    normalY: 1,
    centerHit: false,
  });
  assert.equal(movingAway, null);
});

test('前へ押し出した場合は命中位置にかかわらずバーの移動方向へ飛ぶ', () => {
  const common = {
    ballVelocityX: 0,
    ballVelocityY: 360,
    paddleVelocityX: 160,
    paddleVelocityY: -320,
    normalX: 0,
    normalY: -1,
  };
  const center = resolvePaddleReturnVelocity({ ...common, centerHit: true });
  assert.ok(center);
  assert.equal(center.golden, true);
  assert.ok(center.x > 0);
  assert.ok(center.y < 0);

  const outside = resolvePaddleReturnVelocity({ ...common, centerHit: false });
  assert.ok(outside);
  assert.equal(outside.golden, false);
  assert.ok(outside.x > 0);
  assert.ok(outside.y < 0);
  assert.equal(outside.x, center.x);
  assert.equal(outside.y, center.y);
});

test('強化判定はバー中央の6論理px幅だけを対象にする', () => {
  assert.equal(isStrictPaddleCenterHit(270, 214, 112), true);
  assert.equal(isStrictPaddleCenterHit(267, 214, 112), true);
  assert.equal(isStrictPaddleCenterHit(266.9, 214, 112), false);

  const centerReturn = resolvePaddleReturnVelocity({
    ballVelocityX: 0,
    ballVelocityY: 360,
    paddleVelocityX: 0,
    paddleVelocityY: 0,
    normalX: 0,
    normalY: -1,
    centerHit: true,
  });
  assert.ok(centerReturn);
  assert.equal(centerReturn.golden, true);
});

test('バーの後ろ側から当たったボールも前側へ飛ばす', () => {
  const returned = resolvePaddleReturnVelocity({
    ballVelocityX: 40,
    ballVelocityY: -360,
    paddleVelocityX: 0,
    paddleVelocityY: 0,
    normalX: 0,
    normalY: 1,
    centerHit: false,
    backsideHit: true,
  });
  assert.ok(returned);
  assert.ok(returned.y < 0);
});

test('高速に移動するバーの途中にあるボールをスイープ判定で検出する', () => {
  const collision = getSweptHorizontalCapsuleCollision(
    270,
    600,
    15,
    { x: 214, y: 700, width: 112, height: 20 },
    214,
    500,
    0,
    -360,
  );
  assert.ok(collision);
  assert.ok(collision.paddleY > 560 && collision.paddleY < 620);
});
