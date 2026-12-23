import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOSS_MAX_HP,
  BOSS_BARRIER_Y,
  BOSS_DESPERATION_HP_THRESHOLD,
  BOSS_ICICLE_INTERVAL,
  BOSS_DANCE_WAVE_DURATION,
  BOSS_MUSIC_STUN_DURATION,
  BOSS_PHASE_ONE_BLOCK_LAYOUT,
  BOSS_PHASE_THREE_BLOCK_LAYOUT,
  BOSS_PHASE_TWO_BLOCK_LAYOUT,
  HARD_BOSS_BLOCK_LAYOUTS,
  BOSS_OWNED_BALL_PADDLE_LOCK_DISTANCE,
  BOSS_CONTACT_DAMAGE_COOLDOWN,
  BOSS_CONTACT_DAMAGE_ZONE_PADDING,
  ENEMY_HEART_DOWNWARD_REFLECT_CHANCE,
  SNOW_BREAKOUT_BLOCK_HP,
  SNOW_BREAKOUT_BASE_BALL_SPEED,
  SNOW_BREAKOUT_COUNTERATTACK_SPEED,
  SNOW_BREAKOUT_RAPID_REFLECTION_SPEED,
  SNOW_BREAKOUT_SCORE,
  ROAD_DURATION,
  ROAD_FREEZE_DURATION,
  ROAD_SLOW_DURATION,
  ROAD_FIRST_ENEMY_SPAWN_DELAY,
  TUTORIAL_ONE_DIALOGUE_GAP_DURATION,
  TUTORIAL_ONE_DIALOGUE_MESSAGE_DURATION,
  TUTORIAL_ONE_BLOCK_LAYOUT,
  TUTORIAL_ONE_CLEAR_MESSAGE,
  TUTORIAL_PRESENT_SPEED,
  TUTORIAL_THREE_SURVIVAL_DURATION,
  areTutorialEnemiesDefeated,
  circleIntersectsRect,
  canApplyBossContactDamage,
  getTutorialOneBossReaction,
  getBossDamage,
  getBossDanceRotation,
  getBossIcicleVolleyVelocities,
  getClearScreenFadeAlpha,
  getCountdownFadeAlpha,
  getBossNotePosition,
  BOSS_NOTE_SPAWN_INTERVAL,
  canBossEmitNote,
  BOSS_NOTE_SPEED_MULTIPLIER,
  createSnowBreakoutRetryId,
  getNextBossSkill,
  getNextHardBossSkill,
  getHardLaserEndX,
  getHardLaserFlankXs,
  getHardLaserWidth,
  getHardBarrierBreakSchedule,
  getNextBossBarrierSkill,
  getNextBossPostBarrierSkill,
  forceUpwardPaddleReturnY,
  getConsecutiveBossHitCount,
  getHeavyPresentLaunchVelocity,
  getLoopingBossBlockPosition,
  getPresentVelocityYAfterGravity,
  getPresentPaddleReturnVelocity,
  getBossDownwardReflectionVelocity,
  getBossDesperationBlockPositions,
  getEnemySpecialRepeatInterval,
  canBossUseIcicleDuringSkill,
  canAwardSnowBreakoutScore,
  shouldApplyBossLaunchedBallCollision,
  shouldApplyReflectedProjectileCollision,
  shouldLockPaddleBelowOwnedBall,
  getPaddleMinimumY,
  getPhasePaddleReturnPosition,
  shouldForceBallBelowBarrier,
  getBossPhase,
  getBallSpeedAfterPaddleReturn,
  getRetryLaunchVelocity,
  getTutorialOneBossReturnVelocity,
  getTutorialTwoBossReaction,
  getTutorialOneDialogue,
  getTutorialTwoShotVelocities,
  getBossMagicVolleyVelocities,
  BOSS_MAGIC_VOLLEY_INTERVAL,
  BOSS_SNOWFLAKE_INTERVAL,
  getBossRangedAttackStartTimes,
  canBossFireSnowflake,
  canBossFireRangedAttack,
  getTutorialCompleteSnowSpeedMultiplier,
  getTutorialPresentLaunchVelocity,
  getAcceleratedRoadEnemySpawnAt,
  getRoadEnemySpawnInterval,
  getRoadOpeningEnemyPositions,
  getRoadProgress,
  getRoadRemainingSeconds,
  getRoadSpecialAttackChance,
  getHardCrystalSpawnX,
  HARD_CRYSTAL_SPAWN_INTERVAL,
  HARD_CRYSTAL_DRIFT_AMPLITUDE,
  getHardFallingIcicleSpeed,
  getHardFallingIcicleAttackSpeed,
  HARD_FALLING_ICICLE_SLOW_DURATION,
  HARD_FALLING_ICICLE_SLOW_SPEED,
  getBossFallingIcicleDuration,
  getHardBossSkillMessage,
  getRoadTripleShotVelocities,
  getStockingIcicleVelocities,
  getHardPresentLaunchVelocity,
  isHardBluePresent,
  getBossPresentSpawnY,
  canFinishHardFallingIcicleAttack,
  shouldKeepRoadProjectileInView,
  getRandomDownwardVelocity,
  formatSnowBreakoutClearTime,
  getReflectedMagicBlockDamage,
  getReflectedProjectileDamage,
  getSlowedPaddlePosition,
  hasCompletedTutorialThreeSurvival,
  getEaseOutCubicProgress,
  getEaseInCubicProgress,
  getBossDefeatTiltRadians,
  getBossDefeatReturnTiltRadians,
  getBossPhaseThreeOpeningStep,
  getFloatingBallTakePosition,
  getAimedSnowflakeVelocity,
  getSnowBreakoutControlMethod,
  getSnowBreakoutDamage,
  getSnowBreakoutEnemyDefeatScore,
  getHorizontalCapsuleCollision,
  getPaddleDeltaTarget,
  getPaddleFollowTarget,
  getPaddleSlidingTarget,
  getSweptHorizontalCapsuleCollision,
  isStrictPaddleCenterHit,
  isPaddleGoldenHit,
  isBallInBossContactDamageZone,
  shouldReflectHeartBallDownward,
  shouldReflectMagicProjectileAtPaddle,
  shouldPresentCollideWithTargets,
  shouldFadeBossCombatantsForSkill,
  shouldThrowHeldBallWhenPresentStarts,
  shouldRestoreBossDanceRotation,
  shouldPreserveBossEnemyAtPhaseChange,
  shouldPreserveBossEnemiesForPhase,
  shouldCommitProjectileUpdate,
  shouldUseEnemySpecialAttack,
  shouldTriggerEnemySpecialAttack,
  shouldStartBossDesperation,
  isTutorialOneComplete,
  reduceSnowBreakoutPlayerHp,
  resolvePaddleReturnVelocity,
  rotateVector,
  shouldTriggerBossCounterattack,
  shouldKeepGoldenBall,
} from '../../lib/games/snowBreakout.ts';

test('ボスHP100は2/3と1/3の閾値で3段階へ移る', () => {
  assert.equal(BOSS_MAX_HP, 100);
  assert.equal(getBossPhase(100), 1);
  assert.equal(getBossPhase(66), 2);
  assert.equal(getBossPhase(33), 3);
});

test('リトライ射出は最寄りのブロック中心を通常速度で狙う', () => {
  const blocks = [
    { x: 20, y: 300, width: 84, height: 42 },
    { x: 228, y: 500, width: 84, height: 42 },
  ];
  const velocity = getRetryLaunchVelocity(270, 700, blocks);
  assert.ok(Math.abs(velocity.x) < 0.0001);
  assert.ok(velocity.y < 0);
  assert.ok(Math.abs(Math.hypot(velocity.x, velocity.y) - SNOW_BREAKOUT_BASE_BALL_SPEED) < 0.0001);
});

test('リトライ時にブロックがなければ従来の右上へ射出する', () => {
  const velocity = getRetryLaunchVelocity(270, 700, []);
  assert.ok(velocity.x > 0);
  assert.ok(velocity.y < 0);
  assert.ok(Math.abs(Math.hypot(velocity.x, velocity.y) - SNOW_BREAKOUT_BASE_BALL_SPEED) < 0.0001);
});

test('ボスへのダメージは魔法弾0.5・ハート1・強化ハート2', () => {
  assert.equal(getBossDamage('magic'), 0.5);
  assert.equal(getBossDamage('heart'), 1);
  assert.equal(getBossDamage('golden'), 2);
});

test('ボスフェーズ変更時は出現完了済みを含む敵を次へ保持しない', () => {
  assert.equal(shouldPreserveBossEnemiesForPhase(2), false);
  assert.equal(shouldPreserveBossEnemiesForPhase(3), false);
  assert.equal(shouldPreserveBossEnemyAtPhaseChange(2, true), false);
  assert.equal(shouldPreserveBossEnemyAtPhaseChange(2, false), false);
  assert.equal(shouldPreserveBossEnemyAtPhaseChange(3, true), false);
});

test('フェーズ切り替え後は切り替え前の弾更新結果を復元しない', () => {
  assert.equal(shouldCommitProjectileUpdate(4, 4), true);
  assert.equal(shouldCommitProjectileUpdate(4, 5), false);
});

test('フェーズ切り替え時のバーは現在位置から初期位置へ滑らかに戻る', () => {
  const halfway = getPhasePaddleReturnPosition(20, 100, 214, 729, 600, 1_200);
  const completed = getPhasePaddleReturnPosition(20, 100, 214, 729, 1_200, 1_200);
  assert.ok(halfway.x > 20 && halfway.x < 214);
  assert.ok(halfway.y > 100 && halfway.y < 729);
  assert.equal(halfway.complete, false);
  assert.deepEqual(completed, { x: 214, y: 729, complete: true });
});

test('ボス各段階のブロック配置は指定された9個と10個を持つ', () => {
  assert.equal(BOSS_PHASE_ONE_BLOCK_LAYOUT.length, 9);
  assert.equal(BOSS_PHASE_TWO_BLOCK_LAYOUT.length, 9);
  assert.equal(BOSS_PHASE_THREE_BLOCK_LAYOUT.length, 10);
  assert.equal(BOSS_PHASE_THREE_BLOCK_LAYOUT.filter((block) => block.kind === 'star').length, 3);
  assert.equal(Math.max(...BOSS_PHASE_ONE_BLOCK_LAYOUT.map((block) => block.y + block.height)), 392);
  assert.equal(BOSS_BARRIER_Y, 264);
  assert.equal(BOSS_OWNED_BALL_PADDLE_LOCK_DISTANCE, 110);
});

test('特殊攻撃は予告済みの攻撃タイミングだけで使用できる', () => {
  assert.equal(shouldUseEnemySpecialAttack(true, true), true);
  assert.equal(shouldUseEnemySpecialAttack(true, false), false);
  assert.equal(shouldUseEnemySpecialAttack(false, true), false);
});

test('特殊攻撃の確率は各攻撃タイミングで再抽選できる', () => {
  assert.equal(shouldTriggerEnemySpecialAttack(0.29, 0.3), true);
  assert.equal(shouldTriggerEnemySpecialAttack(0.3, 0.3), false);
  assert.equal(shouldTriggerEnemySpecialAttack(0.99, 1), true);
});

test('雑魚敵は30%の確率境界でハートボールを下へ返す', () => {
  assert.equal(ENEMY_HEART_DOWNWARD_REFLECT_CHANCE, 0.3);
  assert.equal(shouldReflectHeartBallDownward(0.2999), true);
  assert.equal(shouldReflectHeartBallDownward(0.3), false);
});

test('ボスのつららは9秒間隔で、踊りは12秒で一周する', () => {
  assert.equal(BOSS_ICICLE_INTERVAL, 9_000);
  assert.equal(getBossDanceRotation(0), 0);
  assert.ok(Math.abs(getBossDanceRotation(12_000) - Math.PI * 2) < 0.0001);
});

test('ハードのブロック配置と攻撃順は各段階で指定どおり進む', () => {
  const row = (blocks, y) => blocks.filter((block) => block.y === y).map((block) => block.kind);
  assert.deepEqual(row(HARD_BOSS_BLOCK_LAYOUTS[1], 300), Array(5).fill('violet'));
  assert.deepEqual(row(HARD_BOSS_BLOCK_LAYOUTS[1], 350), Array(5).fill('gold'));
  assert.deepEqual(row(HARD_BOSS_BLOCK_LAYOUTS[2], 300), Array(5).fill('star'));
  assert.deepEqual(row(HARD_BOSS_BLOCK_LAYOUTS[2], 350), Array(3).fill('violet'));
  assert.deepEqual(row(HARD_BOSS_BLOCK_LAYOUTS[3], 350), Array(4).fill('star'));
  assert.equal(getNextHardBossSkill(1, 'none'), 'icicle-volley');
  assert.equal(getNextHardBossSkill(1, 'icicle-volley'), 'music');
  assert.equal(getNextHardBossSkill(1, 'music'), 'dance');
  assert.equal(getNextHardBossSkill(1, 'dance'), 'icicle-volley');
  assert.equal(getNextHardBossSkill(2, 'present'), 'snow');
  assert.equal(getNextHardBossSkill(2, 'snow'), 'falling-icicle');
  assert.equal(getNextHardBossSkill(2, 'falling-icicle'), 'present');
  assert.equal(getNextHardBossSkill(3, 'laser'), 'present');
  assert.equal(getNextHardBossSkill(3, 'present'), 'icicle-snow');
  assert.equal(getNextHardBossSkill(3, 'icicle-snow'), 'laser-flank');
  assert.equal(getNextHardBossSkill(3, 'laser-flank'), 'present');
  assert.equal(getNextHardBossSkill(3, 'none', true), 'anger-cross');
  assert.equal(getNextHardBossSkill(3, 'anger-cross', true), 'anger-center');
  assert.equal(getNextHardBossSkill(3, 'anger-center', true), 'music-present');
  assert.equal(getNextHardBossSkill(3, 'music-present', true), 'icicle-snow');
  assert.equal(getNextHardBossSkill(3, 'icicle-snow', true), 'laser-flank');
  assert.equal(getNextHardBossSkill(3, 'laser-flank', true), 'music-present');
});

test('ボスの白い魔法弾はバー方向を中心に3発広がる', () => {
  const velocities = getBossMagicVolleyVelocities(0, 300);
  assert.equal(velocities.length, 3);
  assert.ok(velocities[0].x > 0);
  assert.ok(Math.abs(velocities[1].x) < 1e-10);
  assert.ok(velocities[2].x < 0);
  assert.ok(velocities.every(({ x, y }) => y > 0 && Math.abs(Math.hypot(x, y) - 250) < 1e-10));
  assert.ok(getBossMagicVolleyVelocities(270, 10).every(({ y }) => y > 0));
});

test('ボスは攻撃中だけ白い魔法弾を発射する', () => {
  assert.equal(canBossFireRangedAttack(0, 'none', 2_000, 0, 0, 12_000), false);
  assert.equal(canBossFireRangedAttack(1, 'none', 2_000, 0, 0, 12_000), true);
  assert.equal(canBossFireRangedAttack(2, 'none', 2_000, 0, 0, 12_000), false);
  assert.equal(canBossFireRangedAttack(2, 'wait', 2_000, 0, 0, 12_000), false);
  assert.equal(canBossFireRangedAttack(3, 'barrier-break', 2_000, 0, 0, 12_000), false);
  assert.equal(canBossFireRangedAttack(2, 'present', 2_000, 2_500, 0, 12_000), false);
  assert.equal(canBossFireRangedAttack(2, 'present', 2_500, 2_000, 2_600, 12_000), false);
  assert.equal(canBossFireRangedAttack(2, 'present', 2_900, 2_600, 2_200, 12_000), true);
  assert.equal(canBossFireRangedAttack(2, 'present', 14_600, 2_600, 2_200, 12_000), false);
});

test('ハードのレーザーは画面下端まで延び、予告中は当たらず細く消える', () => {
  assert.equal(getHardLaserEndX(100, 100, 200, 400, 800), 100 + 100 * 700 / 300);
  assert.equal(getHardLaserWidth(999), 0);
  assert.equal(getHardLaserWidth(1_000), 20);
  assert.equal(getHardLaserWidth(1_250), 10);
  assert.equal(getHardLaserWidth(1_500), 0);
});

test('怒り攻撃の交差レーザーと最後の太い縦レーザーは同じ0.5秒で消える', () => {
  assert.equal(getHardLaserWidth(1_000, 1_000, 500, 40), 40);
  assert.equal(getHardLaserWidth(1_250, 1_000, 500, 40), 20);
  assert.equal(getHardLaserWidth(1_500, 1_000, 500, 40), 0);
  assert.equal(getHardLaserWidth(1_000, 1_000, 500, 80), 80);
  assert.equal(getHardLaserWidth(1_250, 1_000, 500, 80), 40);
  assert.equal(getHardLaserWidth(1_500, 1_000, 500, 80), 0);
});

test('障壁破壊後は台詞の後に返球し、その後でレーザーを始める', () => {
  assert.deepEqual(getHardBarrierBreakSchedule(1_000, 2_200, 650), {
    ballReturnAt: 3_850,
    laserStartAt: 4_500,
  });
});

test('ミスで回転状態をリセットしても踊り攻撃中なら復元する', () => {
  assert.equal(BOSS_DANCE_WAVE_DURATION, 800);
  assert.equal(shouldRestoreBossDanceRotation('dance', 2_799, 2_000, 0, 0), false);
  assert.equal(shouldRestoreBossDanceRotation('dance', 2_800, 2_000, 0, 0), true);
  assert.equal(shouldRestoreBossDanceRotation('dance', 5_000, 2_000, 2_800, 14_800), false);
  assert.equal(shouldRestoreBossDanceRotation('music', 5_000, 2_000, 0, 0), false);
});

test('音符攻撃の麻痺は0.3秒', () => {
  assert.equal(BOSS_MUSIC_STUN_DURATION, 300);
});

test('音符はボスから下向きへ進みつつ左右に大きく湾曲する', () => {
  const angle = Math.PI / 2;
  const start = getBossNotePosition(270, 150, angle, true, 0);
  const curvedRight = getBossNotePosition(270, 150, angle, true, 500);
  const curvedLeft = getBossNotePosition(270, 150, angle, false, 500);
  const later = getBossNotePosition(270, 150, angle, true, 1_000);
  assert.deepEqual(start, { x: 270, y: 150, radius: 0 });
  assert.ok(later.radius > start.radius);
  assert.ok(later.y > start.y);
  assert.ok(curvedRight.x < 270);
  assert.ok(curvedLeft.x > 270);
});

test('通常・ハードの音符は同じ発射間隔と軌道速度を使う', () => {
  assert.equal(BOSS_NOTE_SPAWN_INTERVAL, 1_400);
  assert.equal(BOSS_NOTE_SPEED_MULTIPLIER, 0.85);
  assert.equal(getBossNotePosition(270, 150, Math.PI / 2, true, 1_000).radius, 230 * BOSS_NOTE_SPEED_MULTIPLIER);
  assert.equal(canBossEmitNote(false, 2, 'music'), true);
  assert.equal(canBossEmitNote(false, 3, 'music'), true);
  assert.equal(canBossEmitNote(true, 1, 'music'), true);
  assert.equal(canBossEmitNote(true, 3, 'music-present'), true);
  assert.equal(canBossEmitNote(true, 3, 'dance'), true);
  assert.equal(canBossEmitNote(false, 3, 'dance'), false);
  assert.equal(canBossEmitNote(true, 3, 'laser'), false);
});

test('ボスの行動はフェーズごとに指定順で進む', () => {
  assert.equal(getNextBossSkill(2, 'present'), 'snow');
  assert.equal(getNextBossSkill(2, 'snow'), 'music');
  assert.equal(getNextBossSkill(2, 'music'), 'none');
  assert.equal(getNextBossSkill(3, 'wait'), 'dance');
  assert.equal(getNextBossSkill(3, 'dance'), 'heavy-present');
  assert.equal(getNextBossSkill(3, 'heavy-present'), 'snow');
  assert.equal(getNextBossSkill(3, 'snow'), 'music');
  assert.equal(getNextBossSkill(3, 'music'), 'heavy-present');
});

test('障壁中は3方向つらら・踊り・上方つららを循環する', () => {
  assert.equal(getNextBossBarrierSkill('icicle-volley'), 'dance');
  assert.equal(getNextBossBarrierSkill('dance'), 'falling-icicle');
  assert.equal(getNextBossBarrierSkill('falling-icicle'), 'icicle-volley');
});

test('フェーズ3はブロック、障壁の出現完了後に返球可能になる', () => {
  assert.equal(getBossPhaseThreeOpeningStep(1_100, 1_000, 0, 260), 'blocks-spawning');
  assert.equal(getBossPhaseThreeOpeningStep(1_260, 1_000, 0, 260), 'start-barrier');
  assert.equal(getBossPhaseThreeOpeningStep(1_400, 1_000, 1_260, 260), 'barrier-spawning');
  assert.equal(getBossPhaseThreeOpeningStep(1_520, 1_000, 1_260, 260), 'ready-to-throw');
});

test('障壁解除後は重いプレゼント・音符・粉雪・つららを固定順で循環する', () => {
  assert.equal(getNextBossPostBarrierSkill('barrier-break'), 'heavy-present');
  assert.equal(getNextBossPostBarrierSkill('heavy-present'), 'music');
  assert.equal(getNextBossPostBarrierSkill('music'), 'snow');
  assert.equal(getNextBossPostBarrierSkill('snow'), 'icicle-volley');
  assert.equal(getNextBossPostBarrierSkill('icicle-volley'), 'heavy-present');
});

test('HP15%以下で終盤の循環ブロック演出を1回だけ開始する', () => {
  assert.equal(BOSS_DESPERATION_HP_THRESHOLD, 15);
  assert.equal(shouldStartBossDesperation(16, false), false);
  assert.equal(shouldStartBossDesperation(15, false), true);
  assert.equal(shouldStartBossDesperation(14, true), false);
});

test('終盤の紫ブロックは右端を越えた次の周回で画面外の左端へ戻る', () => {
  assert.deepEqual(getLoopingBossBlockPosition(100, 20, 540, 504), {
    x: 120,
    wrapped: false,
  });
  assert.deepEqual(getLoopingBossBlockPosition(530, 20, 540, 672), {
    x: -122,
    wrapped: true,
  });
});

test('終盤ブロックは画面内で v・空・v・空・v の間隔になる', () => {
  assert.deepEqual(getBossDesperationBlockPositions(84), [-168, 0, 168, 336]);
});

test('重力加速はプレゼント専用の更新関数でのみ行う', () => {
  assert.equal(getPresentVelocityYAfterGravity(-200, 300, 0.5), -50);
  assert.equal(getPresentVelocityYAfterGravity(-200, 0, 0.5), -200);
});

test('踊り中のバー反射は弾を下向きに返さない', () => {
  assert.equal(forceUpwardPaddleReturnY(240, true), -240);
  assert.equal(forceUpwardPaddleReturnY(-240, true), -240);
  assert.equal(forceUpwardPaddleReturnY(240, false), 240);
});

test('バー側面でボールが下向きに反射した場合は同じ角度で上へ返す', () => {
  const reflected = resolvePaddleReturnVelocity({
    ballVelocityX: 360,
    ballVelocityY: 150,
    paddleVelocityX: 0,
    paddleVelocityY: 0,
    normalX: -1,
    normalY: 0,
    centerHit: false,
  });
  assert.ok(reflected);
  assert.ok(reflected.y > 0);
  assert.equal(forceUpwardPaddleReturnY(reflected.y, true), -reflected.y);
  assert.equal(reflected.x, -360);
});

test('つららはプレゼント・粉雪・音符・踊り攻撃と併用しない', () => {
  assert.equal(canBossUseIcicleDuringSkill('present'), false);
  assert.equal(canBossUseIcicleDuringSkill('heavy-present'), false);
  assert.equal(canBossUseIcicleDuringSkill('music'), false);
  assert.equal(canBossUseIcicleDuringSkill('dance'), false);
  assert.equal(canBossUseIcicleDuringSkill('snow'), false);
});

test('敵の特殊攻撃再使用は長い間隔を空け、ストッキングをさらに遅くする', () => {
  assert.equal(getEnemySpecialRepeatInterval('gingerbread'), 5_000);
  assert.equal(getEnemySpecialRepeatInterval('stocking'), 7_000);
});

test('ボスが投げたハートボールはバーで返されるまで衝突判定を持たない', () => {
  assert.equal(shouldApplyBossLaunchedBallCollision(true), false);
  assert.equal(shouldApplyBossLaunchedBallCollision(false), true);
});

test('ボス付近の同一攻撃弾接触は700msごとにダメージを許可する', () => {
  assert.equal(BOSS_CONTACT_DAMAGE_COOLDOWN, 700);
  assert.equal(canApplyBossContactDamage(1_699, 1_700), false);
  assert.equal(canApplyBossContactDamage(1_700, 1_700), true);
  assert.equal(canApplyBossContactDamage(1_000, 0), true);
});

test('ハートボールと複数の反射弾は独立したクールダウンを判定できる', () => {
  const frameTime = 1_800;
  const heartBallCooldownUntil = 1_700;
  const reflectedBallACooldownUntil = 2_100;
  const reflectedBallBCooldownUntil = 0;
  assert.equal(canApplyBossContactDamage(frameTime, heartBallCooldownUntil), true);
  assert.equal(canApplyBossContactDamage(frameTime, reflectedBallACooldownUntil), false);
  assert.equal(canApplyBossContactDamage(frameTime, reflectedBallBCooldownUntil), true);
});

test('ハートボールがボス周辺72pxから離れたことを判定できる', () => {
  const boss = { x: 100, y: 50, width: 320, height: 320 };
  assert.equal(BOSS_CONTACT_DAMAGE_ZONE_PADDING, 72);
  assert.equal(isBallInBossContactDamageZone(18, 200, 10, boss), true);
  assert.equal(isBallInBossContactDamageZone(17, 200, 10, boss), false);
  assert.equal(isBallInBossContactDamageZone(500, 200, 10, boss), true);
  assert.equal(isBallInBossContactDamageZone(503, 200, 10, boss), false);
});

test('所有ボールによるバー下限はブロックが残る下向き返球時だけ使う', () => {
  assert.equal(shouldLockPaddleBelowOwnedBall(true, 300), true);
  assert.equal(shouldLockPaddleBelowOwnedBall(false, 300), false);
  assert.equal(shouldLockPaddleBelowOwnedBall(true, -300), false);
});

test('ボスの加速返球はバーで打ち返した時点で通常速度へ戻る', () => {
  assert.equal(getBallSpeedAfterPaddleReturn(true, 714), SNOW_BREAKOUT_BASE_BALL_SPEED);
  assert.equal(getBallSpeedAfterPaddleReturn(false, 540), 540);
});

test('黄色い小型魔法弾は友好弾化後も接触ロック解除ごとに再反射できる', () => {
  assert.equal(shouldReflectMagicProjectileAtPaddle(false), true);
  assert.equal(shouldReflectMagicProjectileAtPaddle(true), false);
});

test('180度回転したバーのローカル下面法線は画面上方を向く', () => {
  const normal = rotateVector(0, 1, Math.PI);
  assert.ok(Math.abs(normal.x) < 0.0001);
  assert.ok(normal.y < -0.9999);
});

test('プレゼントはバーで返されるまで攻撃対象と衝突しない', () => {
  assert.equal(shouldPresentCollideWithTargets(false), false);
  assert.equal(shouldPresentCollideWithTargets(true), true);
});

test('重いプレゼントは循環中も攻撃開始時にハートボールを返す', () => {
  assert.equal(shouldThrowHeldBallWhenPresentStarts('heavy-present'), true);
  assert.equal(shouldThrowHeldBallWhenPresentStarts('present'), false);
});

test('通常・重いプレゼントは開始時に残存敵と黄色反射弾を共通フェードへ移す', () => {
  assert.equal(shouldFadeBossCombatantsForSkill('present'), true);
  assert.equal(shouldFadeBossCombatantsForSkill('heavy-present'), true);
  assert.equal(shouldFadeBossCombatantsForSkill('music'), false);
});

test('バーの上限は生存ブロックの最下端で、全破壊後は行制約を解除する', () => {
  const boss = { x: 110, y: -36, width: 320, height: 320 };
  const blocks = [
    { x: 100, y: 320, width: 84, height: 42 },
    { x: 100, y: 380, width: 84, height: 42 },
  ];
  assert.equal(getPaddleMinimumY(boss, blocks), 422);
  assert.equal(getPaddleMinimumY(boss, []), 0);
  assert.equal(getPaddleMinimumY(boss, blocks, 510), 510);
});

test('障壁内または障壁より上へ入ったボールは必ず下側へ回収する', () => {
  assert.equal(shouldForceBallBelowBarrier(350, 30, 286, 34), true);
  assert.equal(shouldForceBallBelowBarrier(200, 30, 286, 34), true);
  assert.equal(shouldForceBallBelowBarrier(351, 30, 286, 34), false);
});

test('重いプレゼントは方向が違っても初速のエネルギー量を一定に保つ', () => {
  const upward = getHeavyPresentLaunchVelocity(0, 390);
  const sideways = getHeavyPresentLaunchVelocity(340, 390);
  const repeated = getHeavyPresentLaunchVelocity(340, 390);
  assert.ok(Math.abs(Math.hypot(upward.x, upward.y) - 390) < 0.0001);
  assert.ok(Math.abs(Math.hypot(sideways.x, sideways.y) - 390) < 0.0001);
  assert.ok(Math.abs(sideways.y) < Math.abs(upward.y));
  assert.deepEqual(sideways, repeated);
  assert.ok(sideways.y <= -280);
});

test('通常プレゼントはバーで何度返しても速度が増えない', () => {
  const first = getPresentPaddleReturnVelocity(180, TUTORIAL_PRESENT_SPEED, 260);
  const second = getPresentPaddleReturnVelocity(first.x + 220, TUTORIAL_PRESENT_SPEED, 260);
  assert.ok(Math.abs(Math.hypot(first.x, first.y) - TUTORIAL_PRESENT_SPEED) < 0.0001);
  assert.ok(Math.abs(Math.hypot(second.x, second.y) - TUTORIAL_PRESENT_SPEED) < 0.0001);
  assert.ok(first.y <= -260);
  assert.ok(second.y <= -260);
});

test('CLEAR画面は退場後にゆっくりフェードインする', () => {
  assert.equal(getClearScreenFadeAlpha(0), 0);
  assert.equal(getClearScreenFadeAlpha(800), 0.5);
  assert.equal(getClearScreenFadeAlpha(1_600), 1);
});

test('カウントダウンの暗転と文字は開始時にフェードインする', () => {
  assert.equal(getCountdownFadeAlpha(1_000, 4_000), 0);
  assert.equal(getCountdownFadeAlpha(1_250, 4_000), 0.5);
  assert.equal(getCountdownFadeAlpha(1_500, 4_000), 1);
});

test('ボスの短間隔連続ヒットは間隔が空いたらカウントをリセットする', () => {
  assert.equal(getConsecutiveBossHitCount(1, 1_000, 3_500, 2_500), 2);
  assert.equal(getConsecutiveBossHitCount(2, 1_000, 3_501, 2_500), 1);
});

test('連続ヒット反射は少し加速した赤ボールを左右の斜め下へ返す', () => {
  const speed = SNOW_BREAKOUT_RAPID_REFLECTION_SPEED;
  assert.equal(speed, SNOW_BREAKOUT_BASE_BALL_SPEED * 1.3);
  const left = getBossDownwardReflectionVelocity(0.25, 0, speed);
  const right = getBossDownwardReflectionVelocity(0.75, 1, speed);
  assert.ok(left.x < 0 && right.x > 0);
  assert.ok(left.y > 0 && right.y > 0);
  assert.ok(Math.abs(Math.hypot(left.x, left.y) - speed) < 0.0001);
  assert.ok(Math.abs(Math.hypot(right.x, right.y) - speed) < 0.0001);
});

test('チュートリアル1の会話は台詞間に無表示時間を挟んで完了する', () => {
  assert.deepEqual(getTutorialOneDialogue(0), {
    message: 'わたしサンタ・クレース！',
    complete: false,
  });
  assert.deepEqual(getTutorialOneDialogue(TUTORIAL_ONE_DIALOGUE_MESSAGE_DURATION), {
    message: null,
    complete: false,
  });
  assert.deepEqual(
    getTutorialOneDialogue(TUTORIAL_ONE_DIALOGUE_MESSAGE_DURATION + TUTORIAL_ONE_DIALOGUE_GAP_DURATION),
    { message: '一緒に遊びましょ♪', complete: false },
  );
  assert.deepEqual(
    getTutorialOneDialogue((TUTORIAL_ONE_DIALOGUE_MESSAGE_DURATION + TUTORIAL_ONE_DIALOGUE_GAP_DURATION) * 2),
    { message: 'ボールを弾いてブロックを崩してね！', complete: false },
  );
  assert.deepEqual(
    getTutorialOneDialogue((TUTORIAL_ONE_DIALOGUE_MESSAGE_DURATION + TUTORIAL_ONE_DIALOGUE_GAP_DURATION) * 3),
    { message: null, complete: true },
  );
});

test('チュートリアル1はピンクブロック5個を横一列に配置する', () => {
  assert.equal(TUTORIAL_ONE_BLOCK_LAYOUT.length, 5);
  assert.ok(TUTORIAL_ONE_BLOCK_LAYOUT.every((block) => block.kind === 'pink' && block.y === 324));
  assert.ok(TUTORIAL_ONE_BLOCK_LAYOUT[0].x >= 0);
  assert.ok(TUTORIAL_ONE_BLOCK_LAYOUT.at(-1).x + TUTORIAL_ONE_BLOCK_LAYOUT.at(-1).width <= 540);
});

test('チュートリアル1は配置済みブロックをすべて破壊したときだけ完了する', () => {
  assert.equal(isTutorialOneComplete([]), false);
  assert.equal(isTutorialOneComplete([{ alive: false }, { alive: true }]), false);
  assert.equal(isTutorialOneComplete([{ alive: false }, { alive: false }]), true);
  assert.equal(TUTORIAL_ONE_CLEAR_MESSAGE, 'うまいうまい！');
});

test('ボスへの5回目と15回目の命中でチュートリアル用の反応を返す', () => {
  assert.equal(getTutorialOneBossReaction(4), null);
  assert.deepEqual(getTutorialOneBossReaction(5), {
    message: 'ブロックを壊してね？',
    completesTutorial: false,
  });
  assert.equal(getTutorialOneBossReaction(14), null);
  assert.deepEqual(getTutorialOneBossReaction(15), {
    message: '痛いって〜！',
    completesTutorial: true,
  });
});

test('チュートリアル2はボスへの10回目と30回目の反射弾で警告と強制終了を返す', () => {
  assert.deepEqual(getTutorialTwoBossReaction(10), {
    message: '敵を倒してね？',
    completesTutorial: false,
  });
  assert.equal(getTutorialTwoBossReaction(29), null);
  assert.deepEqual(getTutorialTwoBossReaction(30), {
    message: '痛いって〜！',
    completesTutorial: true,
  });
});

test('チュートリアル1のボス反射は速度を変えず必ず下向きに返す', () => {
  const incomingSpeed = Math.hypot(400, -100);
  const returned = getTutorialOneBossReturnVelocity(400, -100);
  assert.ok(returned.y > 0);
  assert.ok(Math.abs(Math.hypot(returned.x, returned.y) - incomingSpeed) < 0.0001);
});

test('敵の出現移動は終端ほど変化が小さくease-outする', () => {
  const firstHalf = getEaseOutCubicProgress(0.5);
  assert.ok(firstHalf > 0.5);
  assert.equal(getEaseOutCubicProgress(0), 0);
  assert.equal(getEaseOutCubicProgress(1), 1);
});

test('キャラクター退場は最初ゆっくりで後半ほど加速する', () => {
  const firstHalf = getEaseInCubicProgress(0.5);
  assert.ok(firstHalf < 0.5);
  assert.equal(getEaseInCubicProgress(0), 0);
  assert.equal(getEaseInCubicProgress(1), 1);
});

test('ボス撃破後の傾きは待機後に右方向へゆっくり完了する', () => {
  const maximum = Math.PI / 24;
  assert.equal(getBossDefeatTiltRadians(1_799, 1_800, 1_000, maximum), 0);
  const middle = getBossDefeatTiltRadians(2_300, 1_800, 1_000, maximum);
  assert.ok(middle > 0 && middle < maximum);
  assert.equal(getBossDefeatTiltRadians(2_800, 1_800, 1_000, maximum), maximum);
});

test('撃破後の傾きは最後の台詞の前に滑らかに戻る', () => {
  const maximum = Math.PI / 24;
  assert.equal(getBossDefeatReturnTiltRadians(0, 800, maximum), maximum);
  const quarter = getBossDefeatReturnTiltRadians(200, 800, maximum);
  const half = getBossDefeatReturnTiltRadians(400, 800, maximum);
  const threeQuarters = getBossDefeatReturnTiltRadians(600, 800, maximum);
  assert.ok(maximum > quarter && quarter > half && half > threeQuarters && threeQuarters > 0);
  assert.equal(getBossDefeatReturnTiltRadians(800, 800, maximum), 0);
});

test('ボスの魔法弾と雪結晶は独立した周期で始まり、雪結晶は1発だけバーへ向かう', () => {
  const { magicAt, snowflakeAt } = getBossRangedAttackStartTimes(1_000);
  assert.equal(magicAt, 1_900);
  assert.equal(snowflakeAt, 5_500);
  assert.equal(BOSS_MAGIC_VOLLEY_INTERVAL, 2_400);
  assert.equal(BOSS_SNOWFLAKE_INTERVAL, 7_200);
  assert.equal((snowflakeAt - magicAt) % BOSS_MAGIC_VOLLEY_INTERVAL, BOSS_MAGIC_VOLLEY_INTERVAL / 2);
  const velocity = getAimedSnowflakeVelocity(100, 200);
  assert.ok(velocity.x > 0 && velocity.y > 0);
  assert.ok(Math.abs(Math.hypot(velocity.x, velocity.y) - 190) < 0.001);
});

test('通常フェーズ1と粉雪単体だけが雪結晶の独立発射を使う', () => {
  assert.equal(canBossFireSnowflake(false, 1, 'none'), true);
  assert.equal(canBossFireSnowflake(false, 2, 'snow'), true);
  assert.equal(canBossFireSnowflake(false, 3, 'snow'), true);
  assert.equal(canBossFireSnowflake(false, 2, 'music'), false);
  assert.equal(canBossFireSnowflake(true, 2, 'snow'), false);
  assert.equal(canBossFireSnowflake(true, 3, 'icicle-snow'), false);
});

test('操作方法は端末と上下の選択肢で決まる', () => {
  assert.equal(getSnowBreakoutControlMethod('mouse', 'top'), 'follow');
  assert.equal(getSnowBreakoutControlMethod('mouse', 'bottom'), 'point');
  assert.equal(getSnowBreakoutControlMethod('touch', 'top'), 'relative');
  assert.equal(getSnowBreakoutControlMethod('touch', 'bottom'), 'point');
});

test('HTTP環境でrandomUUIDがなくてもリトライ用UUID v4を生成する', () => {
  const retryId = createSnowBreakoutRetryId({
    randomUUID: undefined,
    getRandomValues(bytes) {
      for (let index = 0; index < bytes.length; index += 1) bytes[index] = index;
      return bytes;
    },
  });
  assert.equal(retryId, '00010203-0405-4607-8809-0a0b0c0d0e0f');
  assert.match(retryId, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.equal(createSnowBreakoutRetryId({ randomUUID: () => retryId }), retryId);
});

test('ボールの取り上げは現在地から浮遊してボス側へ到達する', () => {
  const start = getFloatingBallTakePosition(100, 600, 210, 160, 0, 1_200);
  const middle = getFloatingBallTakePosition(100, 600, 210, 160, 600, 1_200);
  const end = getFloatingBallTakePosition(100, 600, 210, 160, 1_200, 1_200);
  assert.deepEqual(start, { x: 100, y: 600, complete: false });
  assert.ok(middle.x > start.x);
  assert.ok(middle.y < start.y);
  assert.equal(end.x, 210);
  assert.ok(Math.abs(end.y - (160 + Math.sin(1_200 / 430) * 5)) < 0.0001);
  assert.equal(end.complete, true);
});

test('チュートリアル2の敵がすべて消えたときだけ全滅とする', () => {
  assert.equal(areTutorialEnemiesDefeated([]), false);
  assert.equal(areTutorialEnemiesDefeated([{ gone: true }, { gone: false }]), false);
  assert.equal(areTutorialEnemiesDefeated([{ gone: true }, { gone: true }]), true);
});

test('通常速度は420でボス反撃はその1.5倍になる', () => {
  assert.equal(SNOW_BREAKOUT_BASE_BALL_SPEED, 420);
  assert.equal(SNOW_BREAKOUT_COUNTERATTACK_SPEED, 630);
});

test('通常ボールは通常ブロックに1ダメージを与える', () => {
  assert.equal(SNOW_BREAKOUT_BLOCK_HP.pink, 1);
  assert.equal(getSnowBreakoutDamage('pink', false), 1);
  assert.equal(getSnowBreakoutDamage('gold', false), 1);
  assert.equal(getSnowBreakoutDamage('violet', false), 1);
});

test('打ち返した小型魔法弾は通常ハートの半分のブロックダメージを与える', () => {
  assert.equal(getReflectedMagicBlockDamage('pink'), 0.5);
  assert.equal(getReflectedMagicBlockDamage('gold'), 0.5);
  assert.equal(getReflectedMagicBlockDamage('violet'), 0.5);
  assert.equal(getReflectedMagicBlockDamage('star'), 0.5);
});

test('反射弾は対象によらず基本ハートダメージの半分を与える', () => {
  assert.equal(getReflectedProjectileDamage(1), 0.5);
  assert.equal(getReflectedProjectileDamage(2), 1);
  assert.equal(getBossDamage('magic'), getReflectedProjectileDamage(getBossDamage('heart')));
});

test('チュートリアル2の白い魔法弾は角度を分けた2発を同時に作る', () => {
  const velocities = getTutorialTwoShotVelocities(0, 100, 280);
  assert.equal(velocities.length, 2);
  assert.notEqual(velocities[0].x, velocities[1].x);
  assert.ok(velocities.every((velocity) => Math.abs(Math.hypot(velocity.x, velocity.y) - 280) < 0.0001));
});

test('チュートリアル3は6秒経過後に耐久完了とする', () => {
  assert.equal(TUTORIAL_THREE_SURVIVAL_DURATION, 6_000);
  assert.equal(hasCompletedTutorialThreeSurvival(5_999), false);
  assert.equal(hasCompletedTutorialThreeSurvival(6_000), true);
});

test('プレゼントはランダムな横成分を持ちつつ必ず下向きへ射出する', () => {
  const left = getTutorialPresentLaunchVelocity(0, TUTORIAL_PRESENT_SPEED, 0.2);
  const right = getTutorialPresentLaunchVelocity(1, TUTORIAL_PRESENT_SPEED, 0.8);
  assert.ok(left.x < 0);
  assert.ok(right.x > 0);
  assert.ok(left.y > 0 && right.y > 0);
  assert.notEqual(left.y, right.y);
  assert.ok(Math.abs(left.x) > left.y);
  assert.ok(Math.abs(right.x) > right.y);
  assert.ok(Math.abs(Math.hypot(left.x, left.y) - TUTORIAL_PRESENT_SPEED) < 0.0001);
  assert.ok(Math.abs(Math.hypot(right.x, right.y) - TUTORIAL_PRESENT_SPEED) < 0.0001);
});

test('チュートリアル完了後の粉雪は後半ほど大きく加速する', () => {
  assert.equal(getTutorialCompleteSnowSpeedMultiplier(0), 1);
  assert.equal(getTutorialCompleteSnowSpeedMultiplier(750), 2.25);
  assert.equal(getTutorialCompleteSnowSpeedMultiplier(1_500), 6);
});

test('道中は60秒で進行し特殊攻撃率が30%から80%へ上がる', () => {
  assert.equal(ROAD_DURATION, 60_000);
  assert.equal(getRoadProgress(0), 0);
  assert.equal(getRoadProgress(30_000), 0.5);
  assert.equal(getRoadProgress(60_000), 1);
  assert.equal(getRoadRemainingSeconds(0), 60);
  assert.equal(getRoadRemainingSeconds(59_001), 1);
  assert.equal(getRoadRemainingSeconds(60_000), 0);
  assert.equal(getRoadSpecialAttackChance(0), 0.3);
  assert.equal(getRoadSpecialAttackChance(60_000), 0.8);
  assert.equal(getRoadSpecialAttackChance(0, true, 'gingerbread'), 1);
  assert.equal(getRoadSpecialAttackChance(59_999, true, 'gingerbread'), 1);
  assert.equal(getRoadSpecialAttackChance(0, true, 'stocking'), 0.3);
  assert.ok(getRoadSpecialAttackChance(59_999, true, 'stocking') < 0.8);
});

test('ストッキングの下向き3方向はハード道中だけに適用する', () => {
  assert.deepEqual(getStockingIcicleVelocities(true, 0.5), getBossIcicleVolleyVelocities(0.5));
  assert.deepEqual(getStockingIcicleVelocities(false, 0.5), getRoadTripleShotVelocities(Math.PI));
  assert.ok(getStockingIcicleVelocities(true, 0.5).every((shot) => shot.y > 0));
});

test('画面上から落とすつららを出現前に削除しない', () => {
  assert.equal(shouldKeepRoadProjectileInView(270, -50, 32, 540, 800), true);
  assert.equal(shouldKeepRoadProjectileInView(270, -100, 32, 540, 800), false);
});

test('ハードの雪結晶は5回の出現で画面幅全体に散る', () => {
  assert.equal(HARD_CRYSTAL_SPAWN_INTERVAL, 1_500);
  assert.equal(HARD_CRYSTAL_DRIFT_AMPLITUDE, 24);
  const positions = Array.from({ length: 5 }, (_, index) => getHardCrystalSpawnX(index, 0.5, 540));
  assert.ok(Math.min(...positions) < 100);
  assert.ok(Math.max(...positions) > 440);
  assert.equal(new Set(positions.map((x) => Math.floor((x - 25) / 98))).size, 5);
  assert.notEqual(getHardCrystalSpawnX(0, 0.1, 540), getHardCrystalSpawnX(0, 0.9, 540));
});

test('ハードの落下つららは個々に加速し、攻撃は12秒続く', () => {
  assert.ok(42 - 88 + HARD_FALLING_ICICLE_SLOW_SPEED * HARD_FALLING_ICICLE_SLOW_DURATION / 1_000 < 0);
  assert.equal(getHardFallingIcicleAttackSpeed(0), HARD_FALLING_ICICLE_SLOW_SPEED);
  assert.equal(getHardFallingIcicleAttackSpeed(HARD_FALLING_ICICLE_SLOW_DURATION - 1), HARD_FALLING_ICICLE_SLOW_SPEED);
  assert.equal(getHardFallingIcicleAttackSpeed(HARD_FALLING_ICICLE_SLOW_DURATION), getHardFallingIcicleSpeed(0));
  assert.equal(getHardFallingIcicleAttackSpeed(HARD_FALLING_ICICLE_SLOW_DURATION + 500), getHardFallingIcicleSpeed(500));
  assert.ok(getHardFallingIcicleSpeed(0) > 0);
  assert.ok(getHardFallingIcicleSpeed(500) > getHardFallingIcicleSpeed(0));
  assert.ok(getHardFallingIcicleSpeed(1_000) > getHardFallingIcicleSpeed(500));
  assert.equal(getHardFallingIcicleSpeed(10_000), getHardFallingIcicleSpeed(20_000));
  assert.equal(getBossFallingIcicleDuration(true), 12_000);
  assert.equal(getBossFallingIcicleDuration(false), 5_000);
  assert.equal(canFinishHardFallingIcicleAttack(11_999, 0), false);
  assert.equal(canFinishHardFallingIcicleAttack(12_000, 1), false);
  assert.equal(canFinishHardFallingIcicleAttack(12_000, 0), true);
});

test('最後の挟みレーザーはバーから離し、画面端では表示範囲に収める', () => {
  assert.deepEqual(getHardLaserFlankXs(270, 540, 112), [158, 382]);
  assert.deepEqual(getHardLaserFlankXs(56, 540, 112), [20, 168]);
  assert.deepEqual(getHardLaserFlankXs(484, 540, 112), [372, 520]);
});

test('ハードのプレゼントは角度を変えつつ必ず下向きに投げる', () => {
  const shallow = getHardPresentLaunchVelocity(0.1, 0);
  const steep = getHardPresentLaunchVelocity(0.9, 1);
  assert.ok(shallow.x < 0 && shallow.y > 0);
  assert.ok(steep.x > 0 && steep.y > 0);
  assert.ok(Math.abs(shallow.y / shallow.x) > 0.5);
  assert.notEqual(Math.abs(shallow.y / shallow.x), Math.abs(steep.y / steep.x));
});

test('第3段階の青い箱は約3分の1で出現し、共通の凍結は0.5秒', () => {
  assert.equal(isHardBluePresent(0), true);
  assert.equal(isHardBluePresent(1 / 3 - 0.001), true);
  assert.equal(isHardBluePresent(1 / 3), false);
  assert.equal(isHardBluePresent(0.9), false);
  assert.equal(ROAD_FREEZE_DURATION, 500);
  assert.equal(ROAD_SLOW_DURATION, 1_000);
});

test('ボス戦のプレゼントはボス画像内から出す', () => {
  assert.ok(Math.abs(getBossPresentSpawnY({ y: -20, height: 320 }) - 162.4) < 0.001);
});

test('ハードのフェーズ2プレゼントは循環時も同じ台詞を使う', () => {
  assert.equal(getHardBossSkillMessage(2, 'present'), 'プレゼント、いっぱいあげちゃう！');
  assert.equal(getHardBossSkillMessage(3, 'present'), '青いプレゼントに注意してね♪');
  assert.equal(getHardBossSkillMessage(3, 'music-present'), '青いプレゼントに注意してね♪');
  assert.equal(getHardBossSkillMessage(3, 'anger-cross'), 'もー怒った！');
});

test('道中開始時は左右のチュートリアル敵を同じ位置で引き継ぐ', () => {
  assert.deepEqual(getRoadOpeningEnemyPositions([
    { targetX: 82, targetY: 320, gone: false },
    { targetX: 458, targetY: 320, gone: false },
  ]), [
    { x: 82, y: 320 },
    { x: 458, y: 320 },
  ]);
});

test('道中の敵は固定数を持たず、終盤と早期撃破で次の出現が早まる', () => {
  assert.equal(ROAD_FIRST_ENEMY_SPAWN_DELAY, 1_500);
  assert.equal(getRoadEnemySpawnInterval(0), 3_400);
  assert.equal(getRoadEnemySpawnInterval(30_000), 2_500);
  assert.equal(getRoadEnemySpawnInterval(60_000), 1_600);
  assert.equal(getAcceleratedRoadEnemySpawnAt(8_000, 5_000), 5_600);
  assert.equal(getAcceleratedRoadEnemySpawnAt(5_200, 5_000), 5_200);
});

test('スコア配点とクリアタイム表示は指定値を使う', () => {
  assert.deepEqual(SNOW_BREAKOUT_SCORE, {
    gingerbreadDefeat: 10,
    stockingDefeat: 20,
    paddleReturn: 1,
    bossDefeat: 1_000,
  });
  assert.equal(formatSnowBreakoutClearTime(0), '00:00');
  assert.equal(formatSnowBreakoutClearTime(65_999), '01:05');
  assert.equal(formatSnowBreakoutClearTime(65_999, true), '（デバッグ用 00:00）');
  assert.equal(getSnowBreakoutEnemyDefeatScore('gingerbread'), 10);
  assert.equal(getSnowBreakoutEnemyDefeatScore('stocking'), 20);
  assert.equal(canAwardSnowBreakoutScore('tutorial-two-playing'), false);
  assert.equal(canAwardSnowBreakoutScore('road-playing'), true);
  assert.equal(canAwardSnowBreakoutScore('boss-playing'), true);
});

test('ボスが返した黄色弾はバー返球まで攻撃判定を持たない', () => {
  assert.equal(shouldApplyReflectedProjectileCollision(true, false), true);
  assert.equal(shouldApplyReflectedProjectileCollision(true, true), false);
  assert.equal(shouldApplyReflectedProjectileCollision(false, false), false);
});

test('ストッキングのつららは360度を3等分した方向へ飛ぶ', () => {
  const velocities = getRoadTripleShotVelocities(Math.PI / 2, 180);
  assert.equal(velocities.length, 3);
  const angles = velocities.map((velocity) => Math.atan2(velocity.y, velocity.x));
  const normalizedGaps = [
    angles[1] - angles[0],
    angles[2] - angles[1],
  ].map((gap) => (gap + Math.PI * 2) % (Math.PI * 2));
  assert.ok(normalizedGaps.every((gap) => Math.abs(gap - Math.PI * 2 / 3) < 0.0001));
});

test('ボスの3方向つららは下側へ角度を開けて飛ぶ', () => {
  const velocities = getBossIcicleVolleyVelocities(0.5, 190);
  assert.equal(velocities.length, 3);
  assert.ok(velocities.every((velocity) => velocity.y > 0));
  assert.ok(velocities.every((velocity) => Math.abs(Math.hypot(velocity.x, velocity.y) - 190) < 0.0001));
  const angles = velocities.map((velocity) => Math.atan2(velocity.y, velocity.x));
  assert.ok(Math.abs(angles[1] - angles[0] - Math.PI / 4) < 0.0001);
  assert.ok(Math.abs(angles[2] - angles[1] - Math.PI / 4) < 0.0001);
  assert.ok(Math.abs(angles[1] - Math.PI / 2) < 0.0001);
});

test('雪結晶はバーの位置に依存せず必ず下側のランダム方向へ飛ぶ', () => {
  assert.deepEqual(getRandomDownwardVelocity(0, 190), { x: 190, y: 0 });
  const straightDown = getRandomDownwardVelocity(0.5, 190);
  assert.ok(Math.abs(straightDown.x) < 0.0001);
  assert.ok(Math.abs(straightDown.y - 190) < 0.0001);
  const downLeft = getRandomDownwardVelocity(0.75, 190);
  assert.ok(downLeft.x < 0);
  assert.ok(downLeft.y > 0);
});

test('鈍足中のバーは目標へ瞬間移動せず最大速度までしか進まない', () => {
  assert.deepEqual(getSlowedPaddlePosition(0, 0, 300, 0, 500), { x: 90, y: 0 });
  assert.deepEqual(getSlowedPaddlePosition(0, 0, 30, 40, 1_000), { x: 30, y: 40 });
});

test('星ブロックは通常攻撃10回分または強化ボール1回分で星が剥がれる', () => {
  assert.equal(getSnowBreakoutDamage('star', false), 1);
  assert.equal(getSnowBreakoutDamage('star', true), 10);
});

test('強化ボールは通常ブロックに2ダメージを与える', () => {
  assert.equal(getSnowBreakoutDamage('pink', true), 2);
  assert.equal(getSnowBreakoutDamage('gold', true), 2);
  assert.equal(getSnowBreakoutDamage('violet', true), 2);
});

test('バーは画面外方向のポインターをCanvas端へ収め、ブロック上では追従しない', () => {
  const blocks = [{ x: 200, y: 200, width: 84, height: 42 }];
  assert.deepEqual(getPaddleFollowTarget(270, 700, 540, 800, 112, 20, blocks), { x: 214, y: 690 });
  assert.deepEqual(getPaddleFollowTarget(-120, 900, 540, 800, 112, 20, blocks), { x: 0, y: 780 });
  assert.deepEqual(getPaddleFollowTarget(900, -100, 540, 800, 112, 20, blocks), { x: 428, y: 0 });
  assert.equal(getPaddleFollowTarget(240, 220, 540, 800, 112, 20, blocks), null);
});

test('追従先が禁止領域でも現在の高さで安全な横方向へは滑る', () => {
  const blocks = [{ x: 200, y: 200, width: 84, height: 42 }];
  assert.deepEqual(
    getPaddleSlidingTarget(214, 690, 260, 220, 540, 800, 112, 20, blocks),
    { x: 204, y: 690 },
  );
  assert.deepEqual(
    getPaddleDeltaTarget(214, 690, -10, -480, 540, 800, 112, 20, blocks),
    { x: 204, y: 690 },
  );
});

test('スマートフォン操作は指の絶対位置ではなく移動量だけをバーへ加える', () => {
  const target = getPaddleDeltaTarget(214, 690, 18, -24, 540, 800, 112, 20, []);
  assert.deepEqual(target, { x: 232, y: 666 });
  assert.deepEqual(getPaddleDeltaTarget(4, 690, -18, 0, 540, 800, 112, 20, []), { x: 0, y: 690 });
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

test('強化判定はバー中央の10論理px幅を対象にする', () => {
  assert.equal(isStrictPaddleCenterHit(270, 214, 112), true);
  assert.equal(isStrictPaddleCenterHit(265, 214, 112), true);
  assert.equal(isStrictPaddleCenterHit(264.9, 214, 112), false);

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

test('回転中はバーのローカル中央なら表裏とも強化判定になる', () => {
  const paddle = { x: 214, y: 700, width: 112, height: 20 };
  assert.equal(isPaddleGoldenHit(270, 698, paddle), true);
  assert.equal(isPaddleGoldenHit(270, 712, paddle), true);
  assert.equal(isPaddleGoldenHit(264.9, 698, paddle), false);
  const backsideCenterReturn = resolvePaddleReturnVelocity({
    ballVelocityX: 0,
    ballVelocityY: -360,
    paddleVelocityX: 0,
    paddleVelocityY: 0,
    normalX: 0,
    normalY: 1,
    centerHit: isPaddleGoldenHit(270, 712, paddle),
    backsideHit: true,
  });
  assert.ok(backsideCenterReturn);
  assert.equal(backsideCenterReturn.golden, true);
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
