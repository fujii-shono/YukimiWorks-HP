'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { useFirebaseAuth } from '@/components/auth/FirebaseAuthProvider';
import { hasActiveTicket } from '@/lib/accountPurchaseProducts';
import { FixedGameCanvas, type GameCanvasViewport } from '@/components/games/FixedGameCanvas';
import { SnowBreakoutRankingDialog } from '@/components/games/SnowBreakoutRankingDialog';
import { HARD_MODE_UNLOCK_COOKIE, hasHardModeUnlockCookie } from '@/lib/games/snowBreakoutUnlock';
import {
  SnowBreakoutAudio,
  getSnowBreakoutMusicTrack,
  getSnowBreakoutFrameSounds,
  type SnowBreakoutSoundFrame,
  type SnowBreakoutMusicTrack,
  type SnowBreakoutSoundEffect,
} from '@/lib/games/snowBreakoutAudio';
import {
  BOSS_MAX_HP,
  BOSS_BARRIER_Y,
  BOSS_ICICLE_INTERVAL,
  BOSS_DANCE_WAVE_DURATION,
  BOSS_MUSIC_STUN_DURATION,
  BOSS_PHASE_ONE_BLOCK_LAYOUT,
  BOSS_PHASE_THREE_BLOCK_LAYOUT,
  BOSS_PHASE_TWO_BLOCK_LAYOUT,
  HARD_BOSS_BLOCK_LAYOUTS,
  BOSS_OWNED_BALL_PADDLE_LOCK_DISTANCE,
  BOSS_CONTACT_DAMAGE_COOLDOWN,
  ROAD_DURATION,
  ROAD_FIRST_ENEMY_SPAWN_DELAY,
  ROAD_ENEMY_FADE_DURATION,
  ROAD_ENEMY_LIFETIME,
  ROAD_SLOW_DURATION,
  ROAD_FREEZE_DURATION,
  ROAD_SPECIAL_TELEGRAPH_DURATION,
  TUTORIAL_ONE_BLOCK_LAYOUT,
  TUTORIAL_ONE_CLEAR_MESSAGE,
  TUTORIAL_PRESENT_SPEED,
  TUTORIAL_THREE_SURVIVAL_DURATION,
  SNOW_BREAKOUT_BLOCK_HP,
  SNOW_BREAKOUT_BASE_BALL_SPEED,
  SNOW_BREAKOUT_RAPID_REFLECTION_SPEED,
  areTutorialEnemiesDefeated,
  circleIntersectsRect,
  canApplyBossContactDamage,
  getEaseOutCubicProgress,
  getEaseInCubicProgress,
  getBossDefeatTiltRadians,
  getBossDefeatReturnTiltRadians,
  getBossPhaseThreeOpeningStep,
  getBossDamage,
  getBossDanceRotation,
  getBossIcicleVolleyVelocities,
  getBossNotePosition,
  BOSS_NOTE_SPAWN_INTERVAL,
  canBossEmitNote,
  getClearScreenFadeAlpha,
  getCountdownFadeAlpha,
  forceUpwardPaddleReturnY,
  getNextBossSkill,
  getNextHardBossSkill,
  getHardLaserEndX,
  getHardLaserWidth,
  getHardBarrierBreakSchedule,
  getNextBossBarrierSkill,
  getNextBossPostBarrierSkill,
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
  getAimedSnowflakeVelocity,
  BOSS_MAGIC_VOLLEY_INTERVAL,
  BOSS_SNOWFLAKE_INTERVAL,
  getBossRangedAttackStartTimes,
  canBossFireSnowflake,
  getSnowBreakoutControlMethod,
  createSnowBreakoutRetryId,
  shouldApplyBossLaunchedBallCollision,
  shouldApplyReflectedProjectileCollision,
  shouldLockPaddleBelowOwnedBall,
  getPaddleMinimumY,
  getPhasePaddleReturnPosition,
  shouldForceBallBelowBarrier,
  getBossPhase,
  getBallSpeedAfterPaddleReturn,
  getRetryLaunchVelocity,
  getAcceleratedRoadEnemySpawnAt,
  getRoadEnemySpawnInterval,
  getRoadOpeningEnemyPositions,
  getRoadProgress,
  getRoadRemainingSeconds,
  getRoadSpecialAttackChance,
  getHardCrystalSpawnX,
  HARD_CRYSTAL_SPAWN_INTERVAL,
  HARD_CRYSTAL_DRIFT_AMPLITUDE,
  getHardFallingIcicleAttackSpeed,
  getHardLaserFlankXs,
  getHardPresentLaunchVelocity,
  isHardBluePresent,
  getBossPresentSpawnY,
  getBossFallingIcicleDuration,
  canFinishHardFallingIcicleAttack,
  getHardBossSkillMessage,
  getStockingIcicleVelocities,
  shouldKeepRoadProjectileInView,
  getRandomDownwardVelocity,
  formatSnowBreakoutClearTime,
  getReflectedMagicBlockDamage,
  getReflectedProjectileDamage,
  getFloatingBallTakePosition,
  getSlowedPaddlePosition,
  getTutorialOneBossReaction,
  getTutorialTwoBossReaction,
  getTutorialOneBossReturnVelocity,
  getTutorialOneDialogue,
  getTutorialTwoShotVelocities,
  getBossMagicVolleyVelocities,
  canBossFireRangedAttack,
  getTutorialCompleteSnowSpeedMultiplier,
  getTutorialPresentLaunchVelocity,
  hasCompletedTutorialThreeSurvival,
  getHorizontalCapsuleCollision,
  getPaddleDeltaTarget,
  getPaddleFollowTarget,
  getPaddleSlidingTarget,
  getSweptHorizontalCapsuleCollision,
  getSnowBreakoutDamage,
  getSnowBreakoutEnemyDefeatScore,
  isPaddleGoldenHit,
  isBallInBossContactDamageZone,
  isTutorialOneComplete,
  reduceSnowBreakoutPlayerHp,
  resolvePaddleReturnVelocity,
  rotateVector,
  shouldKeepGoldenBall,
  shouldReflectHeartBallDownward,
  shouldReflectMagicProjectileAtPaddle,
  shouldPresentCollideWithTargets,
  shouldFadeBossCombatantsForSkill,
  shouldThrowHeldBallWhenPresentStarts,
  shouldRestoreBossDanceRotation,
  shouldCommitProjectileUpdate,
  shouldUseEnemySpecialAttack,
  shouldTriggerEnemySpecialAttack,
  shouldStartBossDesperation,
  SNOW_BREAKOUT_SCORE,
  type Rect,
  type SnowBreakoutControlMethod,
  type SnowBreakoutBlockKind,
} from '@/lib/games/snowBreakout';
import {
  GAME_RANKING_MODES,
  GAME_RETRY_COIN_COST,
  type GamePointerSample,
  type GameRunTicket,
  type GameScoreEvent,
  type PendingGameRankingResult,
} from '@/lib/games/rankings';

const PADDLE_WIDTH = 112;
const PADDLE_HEIGHT = 20;
const BALL_RADIUS = 30;
const FIELD_TOP = 42;
const GOLDEN_DURATION = 2_000;
const BLOCK_SPAWN_EFFECT_DURATION = 260;
const TUTORIAL_RESULT_MESSAGE_DURATION = 2_200;
const TUTORIAL_TWO_INTRO_DURATION = 2_200;
const TUTORIAL_TWO_BALL_LIFT_DURATION = 1_200;
const TUTORIAL_TWO_ENEMY_SPAWN_DURATION = 1_250;
const TUTORIAL_TWO_ENEMY_DEATH_DURATION = 1_000;
const TUTORIAL_TWO_ENEMY_SHOT_INTERVAL = 2_200;
const TUTORIAL_TWO_MAGIC_BALL_SPEED = 280;
const TUTORIAL_TWO_MAGIC_BALL_RADIUS = 9;
const TUTORIAL_TWO_ENEMY_SIZE = 80;
const CHARACTER_SPAWN_DURATION = 1_250;
const TUTORIAL_THREE_BALL_RETURN_DURATION = 1_400;
const TUTORIAL_THREE_CHARACTER_EXIT_DURATION = 1_250;
const TUTORIAL_THREE_PRESENT_EXIT_DURATION = 450;
const PRESENT_SIZE = 48;
const ROAD_ENEMY_SIZE = TUTORIAL_TWO_ENEMY_SIZE;
const ROAD_MAGIC_PROJECTILE_RADIUS = 10;
const ROAD_ENEMY_FALL_SPEED = 18;
const ROAD_DEFEAT_FADE_DURATION = 550;
const PROJECTILE_FADE_DURATION = 280;
const ROAD_ATTACK_INTERVAL = 1_250;
const TUTORIAL_PRESENT_LAUNCH_GAP = 550;
const GAME_ASSET_BASE = '/game-assets/santa-claus-challenge';
const CHARACTER_WIDTH = 320;
const CHARACTER_HEIGHT = 320;
const CHARACTER_BASE_Y = -20;
const BOSS_MESSAGE_DURATION = 2_200;
const BOSS_HP_FILL_DURATION = 2_000;
const BOSS_BARRIER_HEIGHT = 34;
const BOSS_PRESENT_DURATION = 12_000;
const BOSS_SKILL_DURATION = 12_000;
const BOSS_PRESENT_FADE_DURATION = 500;
const BOSS_ATTACK_FADE_IN_DURATION = 500;
const BOSS_ACTION_DELAY = 650;
const HEAVY_PRESENT_GRAVITY = 300;
const HEAVY_PRESENT_LAUNCH_SPEED = 390;
const BOSS_RAPID_HIT_INTERVAL = 2_500;
const BOSS_RAPID_HIT_COUNT = 2;
const PHASE_PADDLE_RETURN_DURATION = 1_200;
const BOSS_VOLLEY_DURATION = 12_000;
const BOSS_VOLLEY_INTERVAL = 3_000;
const BOSS_FALLING_ICICLE_INTERVAL = 900;
const ICICLE_RENDER_HEIGHT = 88;
const HARD_FALLING_ICICLE_SPAWN_Y = FIELD_TOP - ICICLE_RENDER_HEIGHT / 2;
const HARD_PRESENT_MAX_COUNT = 9;
const HARD_PRESENT_INTERVAL = BOSS_SKILL_DURATION / HARD_PRESENT_MAX_COUNT;
const HARD_PRESENT_BOUNCE_DURATION = 220;
const HARD_LASER_WARNING_DURATION = 1_000;
const HARD_LASER_SHOT_DURATION = 500;
const HARD_LASER_WAVE_INTERVAL = 2_400;
const HARD_ANGER_LASER_WAVE_INTERVAL = 2_800;
const BOSS_HEAVY_PRESENT_LAUNCH_GAP = 1_000;
const BOSS_DESPERATION_BLOCK_WIDTH = 84;
const BOSS_DESPERATION_BLOCK_HEIGHT = 42;
const BOSS_DESPERATION_BLOCK_SPACING = BOSS_DESPERATION_BLOCK_WIDTH * 2;
const BOSS_DESPERATION_LOOP_WIDTH = BOSS_DESPERATION_BLOCK_SPACING * 4;
const BOSS_DESPERATION_BLOCK_SPEED = 64;
const BOSS_DEFEAT_DAMAGE_DURATION = 480;
const BOSS_DEFEAT_SECOND_DAMAGE_AT = 1_100;
const BOSS_DEFEAT_TILT_START_AT = 1_800;
const BOSS_DEFEAT_TILT_DURATION = 1_000;
const BOSS_DEFEAT_MESSAGE_AT = BOSS_DEFEAT_TILT_START_AT + BOSS_DEFEAT_TILT_DURATION;
const BOSS_DEFEAT_TILT_RADIANS = Math.PI / 24;
const BOSS_DEFEAT_RETURN_DURATION = 800;
const RETRY_BUTTON_RECT = { x: 150, y: 650, width: 240, height: 58 };
const RANKING_BUTTON_RECT = { x: 120, y: 535, width: 300, height: 58 };
const SKIP_RANKING_BUTTON_RECT = { x: 150, y: 610, width: 240, height: 48 };
const PAUSE_BUTTON_RECT = { x: 484, y: 5, width: 48, height: 30 };
const SCORE_POPUP_DURATION = 900;
const BOSS_SCORE_POPUP_DURATION = 1_800;
const CONTROL_CHOICE_TOP_RECT = { x: 70, y: 265, width: 400, height: 125 };
const CONTROL_CHOICE_BOTTOM_RECT = { x: 70, y: 425, width: 400, height: 125 };
const PAUSE_CONTROL_TOP_RECT = { x: 70, y: 352, width: 400, height: 72 };
const PAUSE_CONTROL_BOTTOM_RECT = { x: 70, y: 444, width: 400, height: 72 };
const PENDING_RANKING_STORAGE_KEY = 'yukimi:snow-breakout:pending-ranking:v1';
const PENDING_RETRY_STORAGE_KEY = 'yukimi:snow-breakout:pending-retry:v1';
const OPEN_ACCOUNT_EVENT = 'yukimi:open-account';
const CLOSE_ACCOUNT_EVENT = 'yukimi:close-account';

type AssetKey =
  | 'ball'
  | 'blockGold'
  | 'blockCrack'
  | 'blockPink'
  | 'blockViolet'
  | 'blockVioletStar'
  | 'character'
  | 'characterDamage'
  | 'coin'
  | 'enemyGingerbread'
  | 'enemyStocking'
  | 'heart'
  | 'icicle'
  | 'paddle'
  | 'paddleGlint'
  | 'presentBox'
  | 'presentBoxBlue'
  | 'barrierCapLeft'
  | 'barrierCapRight'
  | 'barrierCenter'
  | 'barrierMiddle'
  | 'musicNote'
  | 'snowflake';

const ASSET_SOURCES: Record<AssetKey, string> = {
  ball: `${GAME_ASSET_BASE}/ball.png`,
  blockGold: `${GAME_ASSET_BASE}/block_gold.png`,
  blockCrack: `${GAME_ASSET_BASE}/block_crack.png`,
  blockPink: `${GAME_ASSET_BASE}/block_pink.png`,
  blockViolet: `${GAME_ASSET_BASE}/block_violet.png`,
  blockVioletStar: `${GAME_ASSET_BASE}/block_violet_star.png`,
  character: `${GAME_ASSET_BASE}/character.png`,
  characterDamage: `${GAME_ASSET_BASE}/character_damage.png`,
  coin: '/icons/user/coin.png',
  enemyGingerbread: `${GAME_ASSET_BASE}/enemy_gingerbread.png`,
  enemyStocking: `${GAME_ASSET_BASE}/enemy_stocking.png`,
  heart: `${GAME_ASSET_BASE}/heart.png`,
  icicle: `${GAME_ASSET_BASE}/icicle.png`,
  paddle: `${GAME_ASSET_BASE}/paddle.png`,
  paddleGlint: `${GAME_ASSET_BASE}/paddle_glint.png`,
  presentBox: `${GAME_ASSET_BASE}/present_box.png`,
  presentBoxBlue: `${GAME_ASSET_BASE}/present_box_blue.png`,
  barrierCapLeft: `${GAME_ASSET_BASE}/barrier_cap_left.png`,
  barrierCapRight: `${GAME_ASSET_BASE}/barrier_cap_right.png`,
  barrierCenter: `${GAME_ASSET_BASE}/barrier_center.png`,
  barrierMiddle: `${GAME_ASSET_BASE}/barrier_middle_tile.png`,
  musicNote: `${GAME_ASSET_BASE}/music_note.png`,
  snowflake: `${GAME_ASSET_BASE}/snowflake.png`,
};

type GameAssets = Partial<Record<AssetKey, HTMLImageElement>>;
type GamePhase =
  | 'ready'
  | 'control-select'
  | 'tutorial-one-character-spawn'
  | 'tutorial-one-dialogue'
  | 'tutorial-one-block-spawn'
  | 'tutorial-one-countdown'
  | 'tutorial-one-playing'
  | 'tutorial-one-complete'
  | 'tutorial-two-intro'
  | 'tutorial-two-playing'
  | 'tutorial-three-intro'
  | 'tutorial-three-survival'
  | 'tutorial-three-present-exit'
  | 'tutorial-three-success'
  | 'tutorial-three-return-ball'
  | 'tutorial-three-enemy-spawn'
  | 'tutorial-three-farewell'
  | 'tutorial-three-character-exit'
  | 'tutorial-complete'
  | 'road-countdown'
  | 'road-respawn-countdown'
  | 'road-playing'
  | 'boss-intro'
  | 'boss-block-spawn'
  | 'boss-countdown'
  | 'boss-playing'
  | 'boss-respawn-countdown'
  | 'boss-defeated'
  | 'boss-exit'
  | 'won'
  | 'lost';

type ControlMethod = SnowBreakoutControlMethod;
type ControlSelectionDevice = 'mouse' | 'touch';

type Ball = {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  golden: boolean;
  goldenUntil: number;
  counterattack: boolean;
  rapidReflection: boolean;
  bossContactDamageUntil: number;
};

type Block = Rect & {
  kind: SnowBreakoutBlockKind;
  hitPoints: number;
  maxHitPoints: number;
  alive: boolean;
  shakeUntil: number;
};

type Snowflake = {
  x: number;
  y: number;
  radius: number;
  speed: number;
  drift: number;
  phase: number;
};

type PaddleSweep = {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  velocityX: number;
  velocityY: number;
};

type TutorialEnemy = {
  id: 'left' | 'right';
  targetX: number;
  targetY: number;
  spawnStartedAt: number;
  nextShotAt: number;
  hitPoints: number;
  dyingStartedAt: number | null;
  gone: boolean;
};

type FallingPresent = {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  activeAt: number;
  hasHitWall: boolean;
  paddleContactLocked: boolean;
  armed: boolean;
  heavy: boolean;
  gravity: number;
  blue?: boolean;
  fadingStartedAt?: number;
  reflectedAt?: number;
};

type BossLaser = {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  startedAt: number;
  hit: boolean;
  widthScale?: number;
};

type BossSnowCrystal = {
  x: number;
  spawnedAt: number;
  phase: number;
  hit: boolean;
};

type BossNote = {
  x: number;
  y: number;
  angle: number;
  clockwise: boolean;
  spawnedAt: number;
};

type MagicProjectile = {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  friendly: boolean;
  paddleContactLocked: boolean;
  attackLockedUntilPaddle?: boolean;
  fadingStartedAt?: number;
};

type RoadEnemy = {
  id: number;
  kind: 'gingerbread' | 'stocking';
  x: number;
  y: number;
  spawnedAt: number;
  attackAt: number;
  telegraphStartedAt: number | null;
  specialAttack: boolean | null;
  forceMagicShot: boolean;
  hasCompletedSpawn: boolean;
  nextSpecialAt: number;
  hitPoints: number;
  hitFlashUntil: number;
  defeatedAt: number | null;
  gone: boolean;
};

type RoadProjectile = {
  kind: 'magic' | 'snowflake' | 'icicle';
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  rotation: number;
  friendly: boolean;
  paddleContactLocked: boolean;
  bossContactDamageUntil: number;
  attackLockedUntilPaddle?: boolean;
  fadingStartedAt?: number;
  fallingStartedAt?: number;
  fromHardFallingAttack?: boolean;
};

type ScorePopup = {
  id: number;
  value: number;
  x: number;
  y: number;
  createdAt: number;
  duration: number;
  large: boolean;
};

type GameState = {
  hardMode: boolean;
  phase: GamePhase;
  audioEvents: SnowBreakoutSoundEffect[];
  initialized: boolean;
  lastFrameTime: number;
  elapsed: number;
  dialogueStartedAt: number;
  characterSpawnStartedAt: number;
  blockSpawnStartedAt: number;
  tutorialBossHits: number;
  tutorialMessage: string | null;
  tutorialMessageUntil: number;
  tutorialTwoStartedAt: number;
  tutorialBallLiftStartX: number;
  tutorialBallLiftStartY: number;
  tutorialEnemies: TutorialEnemy[];
  magicProjectiles: MagicProjectile[];
  tutorialThreePhaseStartedAt: number;
  tutorialThreeMessageStep: number;
  tutorialBallReturnStartX: number;
  tutorialBallReturnStartY: number;
  fallingPresents: FallingPresent[];
  roadStartedAt: number;
  roadPauseStartedAt: number;
  nextRoadEnemyAt: number;
  roadEnemies: RoadEnemy[];
  roadProjectiles: RoadProjectile[];
  attackResetVersion: number;
  nextRoadEnemyIndex: number;
  score: number;
  scoreEvents: GameScoreEvent[];
  scorePopups: ScorePopup[];
  nextScorePopupId: number;
  runElapsedMs: number;
  clearTimeMs: number;
  debugRun: boolean;
  hardModeUnlockedNow: boolean;
  paused: boolean;
  pauseStartedAt: number;
  totalPausedDuration: number;
  paddleSlowedUntil: number;
  paddleFrozenUntil: number;
  paddleStunnedUntil: number;
  paddleRotationUntil: number;
  paddleRotationStartedAt: number;
  paddleResumePending: boolean;
  mouseTargetX: number | null;
  mouseTargetY: number | null;
  controlMethod: ControlMethod;
  pendingControlMethod: ControlMethod | null;
  controlSelectionDevice: ControlSelectionDevice;
  countdownUntil: number;
  retryLaunchTargetsBlock: boolean;
  playerHp: number;
  bossHitsSincePaddleReturn: number;
  bossLastHeartHitAt: number;
  paddleX: number;
  paddleY: number;
  paddleHomeX: number;
  paddleHomeY: number;
  phasePaddleReturnStartedAt: number;
  phasePaddleReturnStartX: number;
  phasePaddleReturnStartY: number;
  paddleVelocityX: number;
  paddleVelocityY: number;
  paddleMotionUntil: number;
  lastPaddleMoveTime: number;
  paddleContactLocked: boolean;
  paddleSweeps: PaddleSweep[];
  followBlocked: boolean;
  activePointerId: number | null;
  lastTouchX: number | null;
  lastTouchY: number | null;
  mouseInside: boolean;
  damageFlashUntil: number;
  paddleGlintUntil: number;
  ball: Ball;
  blocks: Block[];
  piercedRects: Rect[];
  bossHp: number;
  bossDisplayedHp: number;
  bossPhase: 0 | 1 | 2 | 3;
  bossStartedAt: number;
  bossPhaseStartedAt: number;
  bossMessage: string | null;
  bossMessageUntil: number;
  bossHitFlashUntil: number;
  bossBarrierActive: boolean;
  bossBarrierSpawnedAt: number;
  bossNextMagicAt: number;
  bossNextSnowflakeAt: number;
  bossNextIcicleAt: number;
  bossSkill: 'none' | 'wait' | 'present' | 'snow' | 'music' | 'dance' | 'heavy-present' | 'icicle-volley' | 'falling-icicle' | 'barrier-break' | 'laser' | 'laser-flank' | 'anger-cross' | 'anger-center' | 'music-present' | 'icicle-snow';
  bossSkillStartedAt: number;
  bossSkillActiveAt: number;
  bossNotes: BossNote[];
  bossLasers: BossLaser[];
  bossSnowCrystals: BossSnowCrystal[];
  bossNextCrystalAt: number;
  bossCrystalSpawnCount: number;
  bossCrystalLaneOffset: number;
  bossNextPresentAt: number;
  bossPresentCount: number;
  bossLaserStep: number;
  hardPhaseThreeSequence: number;
  bossNextNoteAt: number;
  bossBallTakeActiveAt: number;
  bossBallTakeStartedAt: number;
  bossBallTakeStartX: number;
  bossBallTakeStartY: number;
  bossBallThrowAt: number;
  bossBallHoldUntil: number;
  bossBallThrowSpeed: number;
  bossBallPendingBlockPhase: 0 | 2 | 3;
  bossPhaseOpeningPending: 0 | 2 | 3;
  bossPhaseThreeOpeningStage: 0 | 1 | 2 | 3;
  bossPresentFadeStartedAt: number;
  bossAttackFadeStartedAt: number;
  bossAttackFadeUntil: number;
  bossDesperationActiveAt: number;
  bossDesperationSpawnedAt: number;
  bossDesperationBlocks: Block[];
  bossLaunchedBall: boolean;
  bossBallPaddleUnlockY: number;
  bossDefeatMessageStep: number;
  starReflectUntil: number;
  starReflectX: number;
  starReflectY: number;
  snowflakes: Snowflake[];
};

type PendingRetryState = {
  version: 1;
  retryId: string;
  gameState: GameState;
  ticket: GameRunTicket | null;
  pointerSamples: GamePointerSample[];
  savedAt: number;
};

type Collision = {
  normalX: number;
  normalY: number;
  penetration: number;
  centerInside: boolean;
};

function createTutorialOneBlocks(): Block[] {
  return TUTORIAL_ONE_BLOCK_LAYOUT.map((block) => ({
    ...block,
    hitPoints: SNOW_BREAKOUT_BLOCK_HP[block.kind],
    maxHitPoints: SNOW_BREAKOUT_BLOCK_HP[block.kind],
    alive: true,
    shakeUntil: 0,
  }));
}

function createSnowflakes(width: number, height: number): Snowflake[] {
  return Array.from({ length: 72 }, (_, index) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: 0.7 + Math.random() * 1.4,
    speed: 8 + Math.random() * 18,
    drift: 2 + Math.random() * 5,
    phase: index * 0.73,
  }));
}

function createGameState(width: number, height: number, frameTime = 0): GameState {
  const paddleX = (width - PADDLE_WIDTH) / 2;
  const paddleY = height - PADDLE_HEIGHT - 51;
  return {
    hardMode: false,
    phase: 'ready',
    audioEvents: [],
    initialized: frameTime > 0,
    lastFrameTime: frameTime,
    elapsed: 0,
    dialogueStartedAt: 0,
    characterSpawnStartedAt: 0,
    blockSpawnStartedAt: 0,
    tutorialBossHits: 0,
    tutorialMessage: null,
    tutorialMessageUntil: 0,
    tutorialTwoStartedAt: 0,
    tutorialBallLiftStartX: 0,
    tutorialBallLiftStartY: 0,
    tutorialEnemies: [],
    magicProjectiles: [],
    tutorialThreePhaseStartedAt: 0,
    tutorialThreeMessageStep: 0,
    tutorialBallReturnStartX: 0,
    tutorialBallReturnStartY: 0,
    fallingPresents: [],
    roadStartedAt: 0,
    roadPauseStartedAt: 0,
    nextRoadEnemyAt: 0,
    roadEnemies: [],
    roadProjectiles: [],
    attackResetVersion: 0,
    nextRoadEnemyIndex: 2,
    score: 0,
    scoreEvents: [],
    scorePopups: [],
    nextScorePopupId: 0,
    runElapsedMs: 0,
    clearTimeMs: 0,
    debugRun: false,
    hardModeUnlockedNow: false,
    paused: false,
    pauseStartedAt: 0,
    totalPausedDuration: 0,
    paddleSlowedUntil: 0,
    paddleFrozenUntil: 0,
    paddleStunnedUntil: 0,
    paddleRotationUntil: 0,
    paddleRotationStartedAt: 0,
    paddleResumePending: false,
    mouseTargetX: null,
    mouseTargetY: null,
    controlMethod: 'relative',
    pendingControlMethod: null,
    controlSelectionDevice: 'touch',
    countdownUntil: 0,
    retryLaunchTargetsBlock: false,
    playerHp: 3,
    bossHitsSincePaddleReturn: 0,
    bossLastHeartHitAt: 0,
    paddleX,
    paddleY,
    paddleHomeX: paddleX,
    paddleHomeY: paddleY,
    phasePaddleReturnStartedAt: 0,
    phasePaddleReturnStartX: paddleX,
    phasePaddleReturnStartY: paddleY,
    paddleVelocityX: 0,
    paddleVelocityY: 0,
    paddleMotionUntil: 0,
    lastPaddleMoveTime: frameTime,
    paddleContactLocked: false,
    paddleSweeps: [],
    followBlocked: false,
    activePointerId: null,
    lastTouchX: null,
    lastTouchY: null,
    mouseInside: false,
    damageFlashUntil: 0,
    paddleGlintUntil: 0,
    ball: {
      x: paddleX + PADDLE_WIDTH / 2,
      y: paddleY - BALL_RADIUS - 5,
      velocityX: 0,
      velocityY: 0,
      golden: false,
      goldenUntil: 0,
      counterattack: false,
      rapidReflection: false,
      bossContactDamageUntil: 0,
    },
    blocks: [],
    piercedRects: [],
    bossHp: BOSS_MAX_HP,
    bossDisplayedHp: 0,
    bossPhase: 0,
    bossStartedAt: 0,
    bossPhaseStartedAt: 0,
    bossMessage: null,
    bossMessageUntil: 0,
    bossHitFlashUntil: 0,
    bossBarrierActive: false,
    bossBarrierSpawnedAt: 0,
    bossNextMagicAt: 0,
    bossNextSnowflakeAt: 0,
    bossNextIcicleAt: 0,
    bossSkill: 'none',
    bossSkillStartedAt: 0,
    bossSkillActiveAt: 0,
    bossNotes: [],
    bossLasers: [],
    bossSnowCrystals: [],
    bossNextCrystalAt: 0,
    bossCrystalSpawnCount: 0,
    bossCrystalLaneOffset: 0,
    bossNextPresentAt: 0,
    bossPresentCount: 0,
    bossLaserStep: 0,
    hardPhaseThreeSequence: 0,
    bossNextNoteAt: 0,
    bossBallTakeActiveAt: 0,
    bossBallTakeStartedAt: 0,
    bossBallTakeStartX: 0,
    bossBallTakeStartY: 0,
    bossBallThrowAt: 0,
    bossBallHoldUntil: 0,
    bossBallThrowSpeed: SNOW_BREAKOUT_BASE_BALL_SPEED,
    bossBallPendingBlockPhase: 0,
    bossPhaseOpeningPending: 0,
    bossPhaseThreeOpeningStage: 0,
    bossPresentFadeStartedAt: 0,
    bossAttackFadeStartedAt: 0,
    bossAttackFadeUntil: 0,
    bossDesperationActiveAt: 0,
    bossDesperationSpawnedAt: 0,
    bossDesperationBlocks: [],
    bossLaunchedBall: false,
    bossBallPaddleUnlockY: 0,
    bossDefeatMessageStep: 0,
    starReflectUntil: 0,
    starReflectX: 0,
    starReflectY: 0,
    snowflakes: createSnowflakes(width, height),
  };
}

function getGameFrameTime(state: GameState, browserFrameTime: number) {
  const unpausedBrowserTime = state.paused ? state.pauseStartedAt : browserFrameTime;
  return unpausedBrowserTime - state.totalPausedDuration;
}

function awardScore(
  state: GameState,
  value: GameScoreEvent['value'],
  x: number,
  y: number,
  frameTime: number,
  large = false,
) {
  if (!canAwardSnowBreakoutScore(state.phase)) return;
  const simultaneousIndex = state.scorePopups.filter((popup) =>
    frameTime - popup.createdAt <= 80 &&
    popup.value === value &&
    Math.abs(popup.x - x) <= 56 &&
    Math.abs(popup.y - y) <= 56
  ).length;
  const lane = simultaneousIndex === 0
    ? 0
    : Math.ceil(simultaneousIndex / 2) * (simultaneousIndex % 2 === 1 ? -24 : 24);
  const horizontalOffset = x < 70 ? Math.abs(lane) : x > 470 ? -Math.abs(lane) : lane;
  state.score += value;
  state.scoreEvents.push({ atMs: Math.max(0, Math.round(state.runElapsedMs)), value });
  state.scorePopups.push({
    id: state.nextScorePopupId,
    value,
    x: Math.min(516, Math.max(24, x + horizontalOffset)),
    y,
    createdAt: frameTime,
    duration: large ? BOSS_SCORE_POPUP_DURATION : SCORE_POPUP_DURATION,
    large,
  });
  state.nextScorePopupId += 1;
}

function getBossRect(elapsed: number): Rect {
  return {
    x: (540 - CHARACTER_WIDTH) / 2,
    y: CHARACTER_BASE_Y + Math.sin(elapsed * 1.7) * 5,
    width: CHARACTER_WIDTH,
    height: CHARACTER_HEIGHT,
  };
}

function getCharacterRect(state: GameState, frameTime: number): Rect {
  const target = getBossRect(state.elapsed);
  const progress = getEaseOutCubicProgress(
    (frameTime - state.characterSpawnStartedAt) / CHARACTER_SPAWN_DURATION,
  );
  const exitProgress = state.phase === 'tutorial-three-character-exit' || state.phase === 'boss-exit'
    ? getEaseInCubicProgress(
      (frameTime - (state.phase === 'boss-exit' ? state.bossPhaseStartedAt : state.tutorialThreePhaseStartedAt))
        / TUTORIAL_THREE_CHARACTER_EXIT_DURATION,
    )
    : state.phase === 'tutorial-complete' || state.phase.startsWith('road-') ? 1 : 0;
  return {
    ...target,
    y: -CHARACTER_HEIGHT + (target.y + CHARACTER_HEIGHT) * progress
      + (-CHARACTER_HEIGHT - target.y) * exitProgress,
  };
}

function getCircleRectCollision(
  ball: Pick<Ball, 'x' | 'y' | 'velocityX' | 'velocityY'>,
  radius: number,
  rect: Rect,
): Collision | null {
  const nearestX = Math.max(rect.x, Math.min(ball.x, rect.x + rect.width));
  const nearestY = Math.max(rect.y, Math.min(ball.y, rect.y + rect.height));
  const deltaX = ball.x - nearestX;
  const deltaY = ball.y - nearestY;
  const distanceSquared = deltaX * deltaX + deltaY * deltaY;
  if (distanceSquared > radius * radius) return null;

  if (distanceSquared > 0.0001) {
    const distance = Math.sqrt(distanceSquared);
    return {
      normalX: deltaX / distance,
      normalY: deltaY / distance,
      penetration: radius - distance,
      centerInside: false,
    };
  }

  if (Math.abs(ball.velocityX) > Math.abs(ball.velocityY)) {
    return {
      normalX: ball.velocityX > 0 ? -1 : 1,
      normalY: 0,
      penetration: radius,
      centerInside: true,
    };
  }

  return {
    normalX: 0,
    normalY: ball.velocityY > 0 ? -1 : 1,
    penetration: radius,
    centerInside: true,
  };
}

function separateAndBounceBody(
  body: Pick<Ball, 'x' | 'y' | 'velocityX' | 'velocityY'>,
  radius: number,
  rect: Rect,
  collision: Collision,
) {
  if (collision.centerInside) {
    if (collision.normalX < 0) body.x = rect.x - radius - 0.5;
    if (collision.normalX > 0) body.x = rect.x + rect.width + radius + 0.5;
    if (collision.normalY < 0) body.y = rect.y - radius - 0.5;
    if (collision.normalY > 0) body.y = rect.y + rect.height + radius + 0.5;
  } else {
    body.x += collision.normalX * (collision.penetration + 0.5);
    body.y += collision.normalY * (collision.penetration + 0.5);
  }

  const dot = body.velocityX * collision.normalX + body.velocityY * collision.normalY;
  if (dot >= 0) return;
  body.velocityX -= 2 * dot * collision.normalX;
  body.velocityY -= 2 * dot * collision.normalY;
}

function separateAndBounce(ball: Ball, rect: Rect, collision: Collision) {
  separateAndBounceBody(ball, BALL_RADIUS, rect, collision);
}

function separateAndBounceProjectile(
  projectile: Pick<MagicProjectile, 'x' | 'y' | 'velocityX' | 'velocityY'>,
  radius: number,
  rect: Rect,
  collision: Collision,
) {
  separateAndBounceBody(projectile, radius, rect, collision);
}

function normalizeBallSpeed(ball: Ball, targetSpeed = SNOW_BREAKOUT_BASE_BALL_SPEED) {
  const speed = Math.hypot(ball.velocityX, ball.velocityY) || 1;
  ball.velocityX = (ball.velocityX / speed) * targetSpeed;
  ball.velocityY = (ball.velocityY / speed) * targetSpeed;
}

function setBossOwnedBall(
  state: GameState,
  velocityX: number,
  velocityY: number,
  appearance: 'normal' | 'counterattack' | 'rapid',
) {
  state.ball.velocityX = velocityX;
  state.ball.velocityY = velocityY;
  state.ball.counterattack = appearance === 'counterattack';
  state.ball.rapidReflection = appearance === 'rapid';
  state.bossLaunchedBall = true;
  const hasAliveBlocks = getCombatBlocks(state).some((block) => block.alive);
  state.bossBallPaddleUnlockY = shouldLockPaddleBelowOwnedBall(hasAliveBlocks, velocityY)
    ? state.ball.y + BOSS_OWNED_BALL_PADDLE_LOCK_DISTANCE
    : 0;
  if (state.bossBallPaddleUnlockY > 0 && state.paddleY < state.bossBallPaddleUnlockY) {
    state.paddleY = state.bossBallPaddleUnlockY;
    state.paddleVelocityX = 0;
    state.paddleVelocityY = 0;
    state.paddleMotionUntil = 0;
    state.paddleSweeps = [];
  }
  state.paddleContactLocked = false;
  state.piercedRects = [];
}

function clearBossOwnedBall(state: GameState) {
  state.ball.counterattack = false;
  state.ball.rapidReflection = false;
  state.bossLaunchedBall = false;
  state.bossBallPaddleUnlockY = 0;
}

function getPaddleRotation(state: GameState, frameTime: number) {
  if (frameTime >= state.paddleRotationUntil || state.paddleRotationStartedAt <= 0) return 0;
  const duration = Math.max(1, state.paddleRotationUntil - state.paddleRotationStartedAt);
  return getBossDanceRotation(frameTime - state.paddleRotationStartedAt, duration);
}

function getPaddleRect(state: GameState): Rect {
  return {
    x: state.paddleX,
    y: state.paddleY,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
  };
}

function getRotatedPaddleCollision(
  state: GameState,
  frameTime: number,
  circleX: number,
  circleY: number,
  radius: number,
  velocityX: number,
  velocityY: number,
) {
  const rotation = getPaddleRotation(state, frameTime);
  const centerX = state.paddleX + PADDLE_WIDTH / 2;
  const centerY = state.paddleY + PADDLE_HEIGHT / 2;
  const offsetX = circleX - centerX;
  const offsetY = circleY - centerY;
  const localOffset = rotateVector(offsetX, offsetY, -rotation);
  const localVelocity = rotateVector(velocityX, velocityY, -rotation);
  const localX = centerX + localOffset.x;
  const localY = centerY + localOffset.y;
  const collision = getHorizontalCapsuleCollision(
    localX,
    localY,
    radius,
    getPaddleRect(state),
    localVelocity.x,
    localVelocity.y,
  );
  if (!collision) return null;
  const normal = rotateVector(collision.normalX, collision.normalY, rotation);
  return {
    ...collision,
    normalX: normal.x,
    normalY: normal.y,
    localX,
    localY,
  };
}

function getSweptPaddleCollision(
  state: GameState,
  frameTime: number,
  circleX: number,
  circleY: number,
  radius: number,
  velocityX: number,
  velocityY: number,
) {
  if (getPaddleRotation(state, frameTime) !== 0) return null;
  for (const sweep of state.paddleSweeps) {
    const collision = getSweptHorizontalCapsuleCollision(
      circleX,
      circleY,
      radius,
      {
        x: sweep.fromX,
        y: sweep.fromY,
        width: PADDLE_WIDTH,
        height: PADDLE_HEIGHT,
      },
      sweep.toX,
      sweep.toY,
      velocityX,
      velocityY,
    );
    if (collision) {
      return {
        collision,
        velocityX: sweep.velocityX,
        velocityY: sweep.velocityY,
      };
    }
  }
  return null;
}

function clampBallSpeed(ball: Ball, minimumSpeed = 380, maximumSpeed = 700) {
  const speed = Math.hypot(ball.velocityX, ball.velocityY) || 1;
  if (speed >= minimumSpeed && speed <= maximumSpeed) return;
  const targetSpeed = Math.min(maximumSpeed, Math.max(minimumSpeed, speed));
  ball.velocityX = (ball.velocityX / speed) * targetSpeed;
  ball.velocityY = (ball.velocityY / speed) * targetSpeed;
}

function drawAsset(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement | undefined,
  x: number,
  y: number,
  width: number,
  height: number,
  fallback: string,
) {
  if (image?.complete && image.naturalWidth > 0) {
    context.drawImage(image, x, y, width, height);
    return;
  }
  context.fillStyle = fallback;
  context.fillRect(x, y, width, height);
}

function drawCracks(
  context: CanvasRenderingContext2D,
  block: Block,
  crackImage: HTMLImageElement | undefined,
) {
  const damage = block.maxHitPoints - block.hitPoints;
  if (
    damage <= 0 ||
    block.kind === 'pink' ||
    block.kind === 'star' ||
    !crackImage?.complete ||
    crackImage.naturalWidth === 0
  ) return;

  context.save();
  context.globalAlpha = Math.min(1, 0.45 + damage / block.maxHitPoints);
  context.drawImage(crackImage, block.x, block.y, block.width, block.height);
  context.restore();
}

function updateSnow(state: GameState, width: number, height: number, deltaTime: number) {
  const isScrolling = state.phase === 'tutorial-complete' || state.phase.startsWith('road-');
  const speedMultiplier = isScrolling
    ? getTutorialCompleteSnowSpeedMultiplier(state.lastFrameTime - state.tutorialThreePhaseStartedAt)
    : 1;
  for (const snowflake of state.snowflakes) {
    snowflake.y += snowflake.speed * speedMultiplier * deltaTime;
    snowflake.x += Math.sin(state.elapsed * 0.6 + snowflake.phase) * snowflake.drift * deltaTime;
    if (snowflake.y > height + 3) {
      snowflake.y = -3;
      snowflake.x = Math.random() * width;
    }
    if (snowflake.x < -3) snowflake.x = width + 3;
    if (snowflake.x > width + 3) snowflake.x = -3;
  }
}

function startProjectileFade(projectile: MagicProjectile | RoadProjectile, frameTime: number) {
  projectile.fadingStartedAt ??= frameTime;
}

function fadeOutCombatants(
  state: GameState,
  frameTime: number,
  includeTutorialCombatants = false,
) {
  if (includeTutorialCombatants) {
    for (const enemy of state.tutorialEnemies) enemy.dyingStartedAt ??= frameTime;
    for (const projectile of state.magicProjectiles) startProjectileFade(projectile, frameTime);
  }
  for (const enemy of state.roadEnemies) enemy.defeatedAt ??= frameTime;
  for (const projectile of state.roadProjectiles) startProjectileFade(projectile, frameTime);
}

function removeCompletedCombatantFades(state: GameState, frameTime: number) {
  if (state.phase !== 'tutorial-two-intro' && state.phase !== 'tutorial-two-playing') {
    state.tutorialEnemies = state.tutorialEnemies.filter((enemy) =>
      enemy.dyingStartedAt === null ||
      frameTime - enemy.dyingStartedAt < TUTORIAL_TWO_ENEMY_DEATH_DURATION
    );
  }
  state.roadEnemies = state.roadEnemies.filter((enemy) =>
    !enemy.gone && (
      enemy.defeatedAt === null || frameTime - enemy.defeatedAt < ROAD_DEFEAT_FADE_DURATION
    )
  );
  state.magicProjectiles = state.magicProjectiles.filter((projectile) =>
    projectile.fadingStartedAt === undefined ||
    frameTime - projectile.fadingStartedAt < PROJECTILE_FADE_DURATION
  );
  state.roadProjectiles = state.roadProjectiles.filter((projectile) =>
    projectile.fadingStartedAt === undefined ||
    frameTime - projectile.fadingStartedAt < PROJECTILE_FADE_DURATION
  );
}

function restorePaddleControlForRespawn(state: GameState, frameTime: number) {
  state.phasePaddleReturnStartedAt = 0;
  state.paddleFrozenUntil = 0;
  state.paddleStunnedUntil = 0;
  state.paddleSlowedUntil = 0;
  state.paddleRotationStartedAt = 0;
  state.paddleRotationUntil = 0;
  state.paddleGlintUntil = 0;
  state.paddleResumePending = false;
  state.followBlocked = false;
  state.paddleVelocityX = 0;
  state.paddleVelocityY = 0;
  state.paddleMotionUntil = 0;
  state.paddleSweeps = [];
  state.lastPaddleMoveTime = frameTime;
}

function loseBall(state: GameState, frameTime: number) {
  const isRoadPhase = state.phase === 'road-playing';
  const isBossPhase = state.phase === 'boss-playing';
  state.playerHp = reduceSnowBreakoutPlayerHp(state.playerHp);
  state.audioEvents.push('playerDamage');
  state.ball.golden = false;
  state.ball.goldenUntil = 0;
  clearBossOwnedBall(state);
  state.bossHitsSincePaddleReturn = 0;
  state.bossLastHeartHitAt = 0;
  state.ball.bossContactDamageUntil = 0;
  state.paddleContactLocked = false;
  state.paddleSweeps = [];
  state.ball.velocityX = 0;
  state.ball.velocityY = 0;
  state.damageFlashUntil = frameTime + 720;
  state.piercedRects = [];
  state.roadPauseStartedAt = frameTime;
  state.retryLaunchTargetsBlock = false;
  restorePaddleControlForRespawn(state, frameTime);

  if (state.playerHp <= 0) {
    state.phase = 'lost';
    return;
  }

  if (isRoadPhase) {
    attachHeartBallToPaddle(state);
    state.phase = 'road-respawn-countdown';
    state.roadPauseStartedAt = frameTime;
    state.countdownUntil = frameTime + 3_000;
    return;
  }

  if (isBossPhase) {
    attachHeartBallToPaddle(state);
    state.phase = 'boss-respawn-countdown';
    state.roadPauseStartedAt = frameTime;
    state.countdownUntil = frameTime + 3_000;
    return;
  }

  state.phase = 'tutorial-one-countdown';
  state.countdownUntil = frameTime + 3_000;
}

function retryAfterGameOver(state: GameState, frameTime: number) {
  state.playerHp = 3;
  state.damageFlashUntil = 0;
  state.countdownUntil = frameTime + 3_000;
  state.ball.velocityX = 0;
  state.ball.velocityY = 0;
  state.retryLaunchTargetsBlock = true;
  restorePaddleControlForRespawn(state, frameTime);
  if (state.bossPhase > 0) {
    attachHeartBallToPaddle(state);
    state.phase = 'boss-respawn-countdown';
  } else if (state.roadStartedAt > 0) {
    attachHeartBallToPaddle(state);
    state.phase = 'road-respawn-countdown';
  } else {
    attachHeartBallToPaddle(state);
    if (state.blocks.length === 0) state.blocks = createTutorialOneBlocks();
    state.phase = 'tutorial-one-countdown';
  }
}

function startGame(state: GameState, frameTime: number) {
  state.phase = 'tutorial-one-character-spawn';
  state.dialogueStartedAt = 0;
  state.characterSpawnStartedAt = frameTime;
  state.lastFrameTime = frameTime;
  state.paddleSweeps = [];
  state.paddleContactLocked = false;
  schedulePhasePaddleReturn(state, frameTime);
}

function startSelectedGameMode(state: GameState, frameTime: number) {
  if (state.debugRun) {
    startBossIntro(state, frameTime);
    return;
  }
  if (state.hardMode) {
    startRoadCountdown(state, frameTime);
    return;
  }
  startGame(state, frameTime);
}

function completeTutorialOne(
  state: GameState,
  frameTime: number,
  message: string,
  destroyBlocks: boolean,
) {
  if (destroyBlocks) {
    for (const block of state.blocks) block.alive = false;
  }
  state.phase = 'tutorial-one-complete';
  state.tutorialMessage = message;
  state.tutorialMessageUntil = frameTime + TUTORIAL_RESULT_MESSAGE_DURATION;
  state.ball.velocityX = 0;
  state.ball.velocityY = 0;
  state.ball.counterattack = false;
  state.ball.rapidReflection = false;
}

function createTutorialEnemies(frameTime: number): TutorialEnemy[] {
  return [
    {
      id: 'left',
      targetX: 82,
      targetY: 320,
      spawnStartedAt: frameTime,
      nextShotAt: frameTime + TUTORIAL_TWO_INTRO_DURATION + 500,
      hitPoints: getReflectedProjectileDamage(1),
      dyingStartedAt: null,
      gone: false,
    },
    {
      id: 'right',
      targetX: 458,
      targetY: 320,
      spawnStartedAt: frameTime,
      nextShotAt: frameTime + TUTORIAL_TWO_INTRO_DURATION + 1_600,
      hitPoints: getReflectedProjectileDamage(1),
      dyingStartedAt: null,
      gone: false,
    },
  ];
}

function startTutorialTwo(state: GameState, frameTime: number) {
  state.phase = 'tutorial-two-intro';
  state.tutorialTwoStartedAt = frameTime;
  state.tutorialBallLiftStartX = state.ball.x;
  state.tutorialBallLiftStartY = state.ball.y;
  state.ball.velocityX = 0;
  state.ball.velocityY = 0;
  state.ball.golden = false;
  state.ball.counterattack = false;
  state.ball.rapidReflection = false;
  state.tutorialBossHits = 0;
  state.tutorialMessage = 'この子たちとも遊んであげてね♪';
  state.tutorialMessageUntil = frameTime + TUTORIAL_TWO_INTRO_DURATION;
  state.tutorialEnemies = createTutorialEnemies(frameTime);
  for (const projectile of state.magicProjectiles) startProjectileFade(projectile, frameTime);
  schedulePhasePaddleReturn(state, frameTime);
}

function getTutorialEnemyRect(enemy: TutorialEnemy, frameTime: number): Rect {
  const spawnProgress = getEaseOutCubicProgress(
    (frameTime - enemy.spawnStartedAt) / TUTORIAL_TWO_ENEMY_SPAWN_DURATION,
  );
  const startY = -TUTORIAL_TWO_ENEMY_SIZE / 2;
  let centerY = startY + (enemy.targetY - startY) * spawnProgress;
  let centerX = enemy.targetX;
  if (enemy.dyingStartedAt !== null) {
    const deathProgress = Math.min(
      1,
      Math.max(0, (frameTime - enemy.dyingStartedAt) / TUTORIAL_TWO_ENEMY_DEATH_DURATION),
    );
    centerX += Math.sin(deathProgress * Math.PI * 8) * 5;
    centerY += deathProgress * 30;
  }
  return {
    x: centerX - TUTORIAL_TWO_ENEMY_SIZE / 2,
    y: centerY - TUTORIAL_TWO_ENEMY_SIZE / 2,
    width: TUTORIAL_TWO_ENEMY_SIZE,
    height: TUTORIAL_TWO_ENEMY_SIZE,
  };
}

function updateTutorialHeartBall(state: GameState, frameTime: number) {
  const elapsed = frameTime - state.tutorialTwoStartedAt;
  const character = getBossRect(state.elapsed);
  const targetX = character.x - BALL_RADIUS - 10;
  const targetY = character.y + character.height * 0.57;
  const position = getFloatingBallTakePosition(
    state.tutorialBallLiftStartX,
    state.tutorialBallLiftStartY,
    targetX,
    targetY,
    elapsed,
    TUTORIAL_TWO_BALL_LIFT_DURATION,
  );
  state.ball.x = position.x;
  state.ball.y = position.y;
}

function fireTutorialMagicProjectile(state: GameState, enemy: TutorialEnemy, frameTime: number) {
  state.audioEvents.push('magicShot');
  const enemyRect = getTutorialEnemyRect(enemy, frameTime);
  const x = enemyRect.x + enemyRect.width / 2;
  const y = enemyRect.y + enemyRect.height / 2;
  const targetX = state.paddleX + PADDLE_WIDTH / 2;
  const targetY = state.paddleY + PADDLE_HEIGHT / 2;
  const deltaX = targetX - x;
  const deltaY = targetY - y;
  const velocities = getTutorialTwoShotVelocities(
    deltaX,
    deltaY,
    TUTORIAL_TWO_MAGIC_BALL_SPEED,
  );
  for (const velocity of velocities) {
    state.magicProjectiles.push({
      x,
      y,
      velocityX: velocity.x,
      velocityY: velocity.y,
      friendly: false,
      paddleContactLocked: false,
    });
  }
}

function updateTutorialMagicProjectiles(
  state: GameState,
  viewport: GameCanvasViewport,
  frameTime: number,
  deltaTime: number,
) {
  const paddleRect: Rect = {
    x: state.paddleX,
    y: state.paddleY,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
  };
  const remaining: MagicProjectile[] = [];

  for (const projectile of state.magicProjectiles) {
    if (projectile.fadingStartedAt !== undefined) {
      remaining.push(projectile);
      continue;
    }
    projectile.x += projectile.velocityX * deltaTime;
    projectile.y += projectile.velocityY * deltaTime;

    if (projectile.x - TUTORIAL_TWO_MAGIC_BALL_RADIUS < 0) {
      projectile.x = TUTORIAL_TWO_MAGIC_BALL_RADIUS;
      projectile.velocityX = Math.abs(projectile.velocityX);
    } else if (projectile.x + TUTORIAL_TWO_MAGIC_BALL_RADIUS > viewport.width) {
      projectile.x = viewport.width - TUTORIAL_TWO_MAGIC_BALL_RADIUS;
      projectile.velocityX = -Math.abs(projectile.velocityX);
    }
    if (projectile.y - TUTORIAL_TWO_MAGIC_BALL_RADIUS < FIELD_TOP) {
      projectile.y = FIELD_TOP + TUTORIAL_TWO_MAGIC_BALL_RADIUS;
      projectile.velocityY = Math.abs(projectile.velocityY);
    }

    const currentPaddleCollision = getHorizontalCapsuleCollision(
      projectile.x,
      projectile.y,
      TUTORIAL_TWO_MAGIC_BALL_RADIUS,
      paddleRect,
      projectile.velocityX,
      projectile.velocityY,
    );
    const sweptPaddleCollision = projectile.paddleContactLocked
      ? null
      : getSweptPaddleCollision(
        state,
        frameTime,
        projectile.x,
        projectile.y,
        TUTORIAL_TWO_MAGIC_BALL_RADIUS,
        projectile.velocityX,
        projectile.velocityY,
      );
    const paddleCollision = sweptPaddleCollision?.collision ?? currentPaddleCollision;
    if (!paddleCollision) {
      projectile.paddleContactLocked = false;
    } else if (shouldReflectMagicProjectileAtPaddle(projectile.paddleContactLocked)) {
      const returned = resolvePaddleReturnVelocity({
        ballVelocityX: projectile.velocityX,
        ballVelocityY: projectile.velocityY,
        paddleVelocityX: sweptPaddleCollision?.velocityX ?? (
          frameTime <= state.paddleMotionUntil ? state.paddleVelocityX : 0
        ),
        paddleVelocityY: sweptPaddleCollision?.velocityY ?? (
          frameTime <= state.paddleMotionUntil ? state.paddleVelocityY : 0
        ),
        normalX: paddleCollision.normalX,
        normalY: paddleCollision.normalY,
        centerHit: false,
        backsideHit: projectile.y >= state.paddleY + PADDLE_HEIGHT / 2,
      });
      if (returned) {
        const wasFriendly = projectile.friendly;
        projectile.x += paddleCollision.normalX * (paddleCollision.penetration + 0.5);
        projectile.y += paddleCollision.normalY * (paddleCollision.penetration + 0.5);
        projectile.velocityX = returned.x;
        projectile.velocityY = forceUpwardPaddleReturnY(
          returned.y,
          state.bossSkill === 'dance' &&
            frameTime >= state.paddleRotationStartedAt &&
            frameTime < state.paddleRotationUntil,
        );
        projectile.friendly = true;
        projectile.paddleContactLocked = true;
        state.audioEvents.push('bounce');
        if (!wasFriendly) {
          awardScore(
            state,
            SNOW_BREAKOUT_SCORE.paddleReturn,
            projectile.x,
            projectile.y,
            frameTime,
          );
        }
      }
    }

    let hitEnemy = false;
    if (projectile.friendly) {
      for (const enemy of state.tutorialEnemies) {
        if (enemy.gone || enemy.dyingStartedAt !== null) continue;
        const enemyRect = getTutorialEnemyRect(enemy, frameTime);
        if (!circleIntersectsRect(
          projectile.x,
          projectile.y,
          TUTORIAL_TWO_MAGIC_BALL_RADIUS,
          enemyRect,
        )) continue;
        const previousHitPoints = enemy.hitPoints;
        state.audioEvents.push('hit');
        enemy.hitPoints = Math.max(
          0,
          enemy.hitPoints - getReflectedProjectileDamage(1),
        );
        if (previousHitPoints > 0 && enemy.hitPoints === 0) {
          state.audioEvents.push('defeat');
          enemy.dyingStartedAt = frameTime;
          awardScore(
            state,
            SNOW_BREAKOUT_SCORE.gingerbreadDefeat,
            enemyRect.x + enemyRect.width / 2,
            enemyRect.y + enemyRect.height,
            frameTime,
          );
        }
        startProjectileFade(projectile, frameTime);
        remaining.push(projectile);
        hitEnemy = true;
        break;
      }
    }

    if (projectile.friendly && !hitEnemy) {
      const bossRect = getCharacterRect(state, frameTime);
      const bossCollision = getCircleRectCollision(
        projectile,
        TUTORIAL_TWO_MAGIC_BALL_RADIUS,
        bossRect,
      );
      if (bossCollision) {
        separateAndBounceProjectile(
          projectile,
          TUTORIAL_TWO_MAGIC_BALL_RADIUS,
          bossRect,
          bossCollision,
        );
        state.audioEvents.push('hit');
        state.bossHitFlashUntil = frameTime + 320;
        state.tutorialBossHits += 1;
        const reaction = getTutorialTwoBossReaction(state.tutorialBossHits);
        if (reaction) {
          state.tutorialMessage = reaction.message;
          state.tutorialMessageUntil = frameTime + TUTORIAL_RESULT_MESSAGE_DURATION;
          if (reaction.completesTutorial) {
            for (const enemy of state.tutorialEnemies) enemy.dyingStartedAt ??= frameTime;
            for (const activeProjectile of state.magicProjectiles) {
              startProjectileFade(activeProjectile, frameTime);
            }
          }
        }
      }
    }

    if (
      !hitEnemy &&
      projectile.y + TUTORIAL_TWO_MAGIC_BALL_RADIUS >= 0 &&
      projectile.y - TUTORIAL_TWO_MAGIC_BALL_RADIUS <= viewport.height
    ) {
      remaining.push(projectile);
    }
  }

  state.magicProjectiles = remaining;
}

function startTutorialThree(state: GameState, frameTime: number) {
  state.phase = 'tutorial-three-intro';
  state.tutorialThreePhaseStartedAt = frameTime;
  state.tutorialThreeMessageStep = 0;
  state.tutorialMessage = '私からのプレゼント！';
  state.tutorialMessageUntil = frameTime + TUTORIAL_RESULT_MESSAGE_DURATION;
  for (const projectile of state.magicProjectiles) startProjectileFade(projectile, frameTime);
  schedulePhasePaddleReturn(state, frameTime);
}

function updateTutorialTwo(
  state: GameState,
  viewport: GameCanvasViewport,
  frameTime: number,
  deltaTime: number,
) {
  updateTutorialHeartBall(state, frameTime);

  if (state.phase === 'tutorial-two-intro') {
    if (frameTime - state.tutorialTwoStartedAt >= TUTORIAL_TWO_INTRO_DURATION) {
      state.phase = 'tutorial-two-playing';
      state.tutorialMessage = '白い魔法弾は打ち返せるよ';
      state.tutorialMessageUntil = frameTime + TUTORIAL_RESULT_MESSAGE_DURATION;
    }
    return;
  }

  for (const enemy of state.tutorialEnemies) {
    if (enemy.gone) continue;
    if (enemy.dyingStartedAt !== null) {
      if (frameTime - enemy.dyingStartedAt >= TUTORIAL_TWO_ENEMY_DEATH_DURATION) enemy.gone = true;
      continue;
    }
    if (frameTime >= enemy.nextShotAt) {
      fireTutorialMagicProjectile(state, enemy, frameTime);
      enemy.nextShotAt = frameTime + TUTORIAL_TWO_ENEMY_SHOT_INTERVAL;
    }
  }

  updateTutorialMagicProjectiles(state, viewport, frameTime, deltaTime);
  if (state.tutorialBossHits >= 30) {
    if (frameTime >= state.tutorialMessageUntil) startTutorialThree(state, frameTime);
    return;
  }
  if (areTutorialEnemiesDefeated(state.tutorialEnemies)) {
    startTutorialThree(state, frameTime);
  }
}

function resetFallingPresent(
  present: FallingPresent,
  state: GameState,
  horizontalOffset = 0,
  directionRandom = Math.random(),
  angleRandom = Math.random(),
  activeAt = state.lastFrameTime,
) {
  const character = getBossRect(state.elapsed);
  const velocity = getTutorialPresentLaunchVelocity(
    directionRandom,
    TUTORIAL_PRESENT_SPEED,
    angleRandom,
  );
  present.x = character.x + character.width / 2 + horizontalOffset;
  present.y = character.y + character.height + PRESENT_SIZE / 2 + 4;
  present.velocityX = velocity.x;
  present.velocityY = velocity.y;
  present.activeAt = activeAt;
  present.hasHitWall = false;
  present.paddleContactLocked = false;
  present.armed = false;
  present.heavy = false;
  present.gravity = 0;
}

function createFallingPresents(state: GameState, frameTime: number): FallingPresent[] {
  const firstAngleRandom = Math.random();
  const secondAngleRandom = firstAngleRandom < 0.5
    ? firstAngleRandom + 0.35
    : firstAngleRandom - 0.35;
  const firstGoesLeft = Math.random() < 0.5;
  const presents: FallingPresent[] = [
    {
      x: 0,
      y: 0,
      velocityX: 0,
      velocityY: 0,
      activeAt: frameTime,
      hasHitWall: false,
      paddleContactLocked: false,
      armed: false,
      heavy: false,
      gravity: 0,
    },
    {
      x: 0,
      y: 0,
      velocityX: 0,
      velocityY: 0,
      activeAt: frameTime + TUTORIAL_PRESENT_LAUNCH_GAP,
      hasHitWall: false,
      paddleContactLocked: false,
      armed: false,
      heavy: false,
      gravity: 0,
    },
  ];
  resetFallingPresent(
    presents[0],
    state,
    -28,
    firstGoesLeft ? 0.25 : 0.75,
    firstAngleRandom,
    frameTime,
  );
  resetFallingPresent(
    presents[1],
    state,
    28,
    firstGoesLeft ? 0.75 : 0.25,
    secondAngleRandom,
    frameTime + TUTORIAL_PRESENT_LAUNCH_GAP,
  );
  return presents;
}

function bouncePresentOffBlocks(
  state: GameState,
  present: FallingPresent,
  frameTime: number,
) {
  if (!shouldPresentCollideWithTargets(present.armed)) return;
  for (const block of getCombatBlocks(state)) {
    if (!block.alive) continue;
    const collision = getCircleRectCollision(present, PRESENT_SIZE / 2, block);
    if (!collision) continue;
    state.audioEvents.push('hit');
    damageBlock(state, block, getSnowBreakoutDamage(block.kind, false), frameTime);
    present.x += collision.normalX * (collision.penetration + 0.5);
    present.y += collision.normalY * (collision.penetration + 0.5);
    const dot = present.velocityX * collision.normalX + present.velocityY * collision.normalY;
    if (dot < 0) {
      present.velocityX -= 2 * dot * collision.normalX;
      present.velocityY -= 2 * dot * collision.normalY;
    }
    return;
  }
}

function attachHeartBallToPaddle(state: GameState) {
  state.ball.x = state.paddleX + PADDLE_WIDTH / 2;
  state.ball.y = state.paddleY - BALL_RADIUS - 5;
}

function isRespawnCountdown(state: GameState) {
  return state.phase === 'road-respawn-countdown' || state.phase === 'boss-respawn-countdown';
}

function shiftPausedCombatTimers(state: GameState, pause: number) {
  if (state.nextRoadEnemyAt > 0) state.nextRoadEnemyAt += pause;
  for (const popup of state.scorePopups) popup.createdAt += pause;
  for (const enemy of state.roadEnemies) {
    enemy.spawnedAt += pause;
    enemy.attackAt += pause;
    if (enemy.nextSpecialAt > 0) enemy.nextSpecialAt += pause;
    if (enemy.telegraphStartedAt !== null) enemy.telegraphStartedAt += pause;
    if (enemy.defeatedAt !== null) enemy.defeatedAt += pause;
    enemy.hitFlashUntil += pause;
  }
  for (const note of state.bossNotes) note.spawnedAt += pause;
  for (const laser of state.bossLasers) laser.startedAt += pause;
  for (const crystal of state.bossSnowCrystals) crystal.spawnedAt += pause;
  if (state.bossNextCrystalAt > 0) state.bossNextCrystalAt += pause;
  if (state.bossNextPresentAt > 0) state.bossNextPresentAt += pause;
  for (const present of state.fallingPresents) {
    present.activeAt += pause;
    if (present.fadingStartedAt !== undefined) present.fadingStartedAt += pause;
    if (present.reflectedAt !== undefined) present.reflectedAt += pause;
  }
  for (const projectile of state.magicProjectiles) {
    if (projectile.fadingStartedAt !== undefined) projectile.fadingStartedAt += pause;
  }
  for (const projectile of state.roadProjectiles) {
    if (projectile.fadingStartedAt !== undefined) projectile.fadingStartedAt += pause;
    if (projectile.fallingStartedAt !== undefined) projectile.fallingStartedAt += pause;
    if (projectile.bossContactDamageUntil > 0) projectile.bossContactDamageUntil += pause;
  }
  for (const block of state.blocks) {
    if (block.shakeUntil > 0) block.shakeUntil += pause;
  }
  for (const block of state.bossDesperationBlocks) {
    if (block.shakeUntil > 0) block.shakeUntil += pause;
  }
  if (state.ball.goldenUntil > 0) state.ball.goldenUntil += pause;
  if (state.paddleGlintUntil > 0) state.paddleGlintUntil += pause;
  if (state.paddleSlowedUntil > 0) state.paddleSlowedUntil += pause;
  if (state.paddleFrozenUntil > 0) state.paddleFrozenUntil += pause;
  if (state.paddleStunnedUntil > 0) state.paddleStunnedUntil += pause;
  if (state.paddleRotationStartedAt > 0) state.paddleRotationStartedAt += pause;
  if (state.paddleRotationUntil > 0) state.paddleRotationUntil += pause;
  if (state.bossMessageUntil > 0) state.bossMessageUntil += pause;
  if (state.bossHitFlashUntil > 0) state.bossHitFlashUntil += pause;
  if (state.bossBarrierSpawnedAt > 0) state.bossBarrierSpawnedAt += pause;
  if (state.bossPresentFadeStartedAt > 0) state.bossPresentFadeStartedAt += pause;
  if (state.bossAttackFadeStartedAt > 0) state.bossAttackFadeStartedAt += pause;
  if (state.bossAttackFadeUntil > 0) state.bossAttackFadeUntil += pause;
  if (state.bossDesperationActiveAt > 0) state.bossDesperationActiveAt += pause;
  if (state.bossDesperationSpawnedAt > 0) state.bossDesperationSpawnedAt += pause;
  if (state.bossLastHeartHitAt > 0) state.bossLastHeartHitAt += pause;
  if (state.ball.bossContactDamageUntil > 0) state.ball.bossContactDamageUntil += pause;
  if (state.starReflectUntil > 0) state.starReflectUntil += pause;
  state.lastPaddleMoveTime += pause;
}

function updateTutorialThree(
  state: GameState,
  viewport: GameCanvasViewport,
  frameTime: number,
  deltaTime: number,
) {
  if (state.phase === 'tutorial-three-intro') {
    updateTutorialHeartBall(state, frameTime);
    if (frameTime < state.tutorialMessageUntil) return;
    if (state.tutorialThreeMessageStep === 0) {
      state.tutorialThreeMessageStep = 1;
      state.tutorialMessage = '落とさないでね♡';
      state.tutorialMessageUntil = frameTime + TUTORIAL_RESULT_MESSAGE_DURATION;
      return;
    }
    state.phase = 'tutorial-three-survival';
    state.tutorialThreePhaseStartedAt = frameTime;
    state.tutorialMessage = null;
    state.audioEvents.push('specialAttack');
    state.fallingPresents = createFallingPresents(state, frameTime);
    return;
  }

  if (state.phase === 'tutorial-three-survival') {
    updateTutorialHeartBall(state, frameTime);
    if (hasCompletedTutorialThreeSurvival(frameTime - state.tutorialThreePhaseStartedAt)) {
      state.phase = 'tutorial-three-present-exit';
      state.tutorialThreePhaseStartedAt = frameTime;
      return;
    }

    const paddleRect: Rect = {
      x: state.paddleX,
      y: state.paddleY,
      width: PADDLE_WIDTH,
      height: PADDLE_HEIGHT,
    };
    for (const present of state.fallingPresents) {
      if (frameTime < present.activeAt) continue;
      const radius = PRESENT_SIZE / 2;
      present.x += present.velocityX * deltaTime;
      present.y += present.velocityY * deltaTime;

      if (present.x - radius < 0) {
        present.x = radius;
        present.velocityX = Math.abs(present.velocityX);
        present.hasHitWall = true;
      } else if (present.x + radius > viewport.width) {
        present.x = viewport.width - radius;
        present.velocityX = -Math.abs(present.velocityX);
        present.hasHitWall = true;
      }
      if (present.y - radius < FIELD_TOP) {
        present.y = FIELD_TOP + radius;
        present.velocityY = Math.abs(present.velocityY);
      }
      bouncePresentOffBlocks(state, present, frameTime);

      if (shouldPresentCollideWithTargets(present.armed) && present.velocityY < 0) {
        const characterCollision = getCircleRectCollision(
          {
            x: present.x,
            y: present.y,
            velocityX: present.velocityX,
            velocityY: present.velocityY,
          },
          radius,
          getCharacterRect(state, frameTime),
        );
        if (characterCollision) {
          const returned = getTutorialOneBossReturnVelocity(present.velocityX, present.velocityY);
          present.x += characterCollision.normalX * (characterCollision.penetration + 0.5);
          present.y += characterCollision.normalY * (characterCollision.penetration + 0.5);
          present.velocityX = returned.x;
          present.velocityY = returned.y;
        }
      }

      const currentPaddleCollision = getHorizontalCapsuleCollision(
        present.x,
        present.y,
        radius,
        paddleRect,
        present.velocityX,
        present.velocityY,
      );
      const sweptPaddleCollision = present.paddleContactLocked
        ? null
        : getSweptPaddleCollision(
          state,
          frameTime,
          present.x,
          present.y,
          radius,
          present.velocityX,
          present.velocityY,
        );
      const paddleCollision = sweptPaddleCollision?.collision ?? currentPaddleCollision;
      if (!paddleCollision) {
        present.paddleContactLocked = false;
      } else if (present.hasHitWall && !present.paddleContactLocked) {
        const returned = resolvePaddleReturnVelocity({
          ballVelocityX: present.velocityX,
          ballVelocityY: present.velocityY,
          paddleVelocityX: sweptPaddleCollision?.velocityX ?? (
            frameTime <= state.paddleMotionUntil ? state.paddleVelocityX : 0
          ),
          paddleVelocityY: sweptPaddleCollision?.velocityY ?? (
            frameTime <= state.paddleMotionUntil ? state.paddleVelocityY : 0
          ),
          normalX: paddleCollision.normalX,
          normalY: paddleCollision.normalY,
          centerHit: false,
          backsideHit: present.y >= state.paddleY + PADDLE_HEIGHT / 2,
        });
        if (returned) {
          present.x += paddleCollision.normalX * (paddleCollision.penetration + 0.5);
          present.y += paddleCollision.normalY * (paddleCollision.penetration + 0.5);
          present.velocityX = returned.x;
          present.velocityY = returned.y;
          present.paddleContactLocked = true;
          state.audioEvents.push('bounce');
          present.armed = true;
          awardScore(
            state,
            SNOW_BREAKOUT_SCORE.paddleReturn,
            present.x,
            present.y,
            frameTime,
          );
        }
      }

      if (present.y - radius > viewport.height) {
        state.playerHp = reduceSnowBreakoutPlayerHp(state.playerHp);
        state.audioEvents.push('playerDamage');
        state.damageFlashUntil = frameTime + 720;
        if (state.playerHp <= 0) {
          state.roadPauseStartedAt = frameTime;
          state.phase = 'lost';
          state.fallingPresents = [];
          return;
        }
        state.phase = 'tutorial-three-present-exit';
        state.tutorialThreePhaseStartedAt = frameTime;
        return;
      }
    }
    return;
  }

  if (state.phase === 'tutorial-three-present-exit') {
    updateTutorialHeartBall(state, frameTime);
    if (frameTime - state.tutorialThreePhaseStartedAt < TUTORIAL_THREE_PRESENT_EXIT_DURATION) return;
    state.phase = 'tutorial-three-success';
    state.tutorialThreeMessageStep = 0;
    state.tutorialMessage = 'すごいすごい！';
    state.tutorialMessageUntil = frameTime + TUTORIAL_RESULT_MESSAGE_DURATION;
    state.fallingPresents = [];
    return;
  }

  if (state.phase === 'tutorial-three-success') {
    updateTutorialHeartBall(state, frameTime);
    if (frameTime < state.tutorialMessageUntil) return;
    state.phase = 'tutorial-three-return-ball';
    state.tutorialThreePhaseStartedAt = frameTime;
    state.tutorialBallReturnStartX = state.ball.x;
    state.tutorialBallReturnStartY = state.ball.y;
    state.tutorialMessage = 'これは返しておくね';
    state.tutorialMessageUntil = frameTime + TUTORIAL_RESULT_MESSAGE_DURATION;
    return;
  }

  if (state.phase === 'tutorial-three-return-ball') {
    const progress = getEaseOutCubicProgress(
      (frameTime - state.tutorialThreePhaseStartedAt) / TUTORIAL_THREE_BALL_RETURN_DURATION,
    );
    const targetX = state.paddleX + PADDLE_WIDTH / 2;
    const targetY = state.paddleY - BALL_RADIUS - 5;
    const envelope = Math.sin(progress * Math.PI);
    state.ball.x = state.tutorialBallReturnStartX + (targetX - state.tutorialBallReturnStartX) * progress
      + Math.sin((frameTime - state.tutorialThreePhaseStartedAt) / 170) * 5 * envelope;
    state.ball.y = state.tutorialBallReturnStartY + (targetY - state.tutorialBallReturnStartY) * progress
      + Math.cos((frameTime - state.tutorialThreePhaseStartedAt) / 210) * 4 * envelope;
    if (frameTime < state.tutorialMessageUntil) return;
    attachHeartBallToPaddle(state);
    state.phase = 'tutorial-three-enemy-spawn';
    state.tutorialThreePhaseStartedAt = frameTime;
    state.tutorialMessage = null;
    state.tutorialEnemies = createTutorialEnemies(frameTime);
    return;
  }

  if (state.phase === 'tutorial-three-enemy-spawn') {
    attachHeartBallToPaddle(state);
    if (frameTime - state.tutorialThreePhaseStartedAt < TUTORIAL_TWO_ENEMY_SPAWN_DURATION) return;
    state.phase = 'tutorial-three-farewell';
    state.tutorialMessage = 'それじゃあ奥で待ってるよ〜';
    state.tutorialMessageUntil = frameTime + TUTORIAL_RESULT_MESSAGE_DURATION;
    return;
  }

  if (state.phase === 'tutorial-three-farewell') {
    attachHeartBallToPaddle(state);
    if (frameTime < state.tutorialMessageUntil) return;
    state.phase = 'tutorial-three-character-exit';
    state.tutorialThreePhaseStartedAt = frameTime;
    state.tutorialMessage = null;
    return;
  }

  if (state.phase === 'tutorial-three-character-exit') {
    attachHeartBallToPaddle(state);
    if (frameTime - state.tutorialThreePhaseStartedAt < TUTORIAL_THREE_CHARACTER_EXIT_DURATION) return;
    startRoadCountdown(state, frameTime);
    return;
  }

  attachHeartBallToPaddle(state);
}

function createRoadEnemy(
  index: number,
  kind: RoadEnemy['kind'],
  x: number,
  y: number,
  frameTime: number,
  specialSelected = false,
): RoadEnemy {
  const hitPoints = kind === 'stocking' ? 2 : 1;
  return {
    id: index,
    kind,
    x,
    y,
    spawnedAt: frameTime,
    attackAt: frameTime + (specialSelected ? ROAD_SPECIAL_TELEGRAPH_DURATION : 350),
    telegraphStartedAt: specialSelected ? frameTime : null,
    specialAttack: specialSelected,
    forceMagicShot: true,
    hasCompletedSpawn: false,
    nextSpecialAt: frameTime + getEnemySpecialRepeatInterval(kind),
    hitPoints,
    hitFlashUntil: 0,
    defeatedAt: null,
    gone: false,
  };
}

function startRoadCountdown(state: GameState, frameTime: number) {
  state.phase = 'road-countdown';
  state.countdownUntil = frameTime + 3_000;
  state.roadStartedAt = 0;
  state.nextRoadEnemyAt = 0;
  state.roadEnemies = getRoadOpeningEnemyPositions(state.tutorialEnemies)
    .map((position, index) => createRoadEnemy(
      index,
      'gingerbread',
      position.x,
      position.y,
      state.countdownUntil,
      Math.random() < 0.3,
    ));
  state.tutorialEnemies = [];
  state.nextRoadEnemyIndex = state.hardMode ? 1 : 2;
  for (const projectile of state.roadProjectiles) startProjectileFade(projectile, frameTime);
  state.blocks = [];
  attachHeartBallToPaddle(state);
}

function createBossBlocks(layout: readonly { x: number; y: number; width: number; height: number; kind: SnowBreakoutBlockKind }[]) {
  return layout.map((block) => {
    const hitPoints = block.kind === 'star' ? 10 : block.kind === 'violet' ? 3 : block.kind === 'gold' ? 2 : 1;
    return { ...block, hitPoints, maxHitPoints: hitPoints, alive: true, shakeUntil: 0 };
  });
}

function damageBlock(
  state: GameState,
  block: Block,
  damage: number,
  frameTime: number,
  forceStarPeel = false,
) {
  block.shakeUntil = frameTime + 220;
  if (block.kind === 'star') {
    block.hitPoints = Math.max(0, block.hitPoints - damage);
    if (!forceStarPeel && block.hitPoints > 0) return false;
    block.kind = 'violet';
    block.hitPoints = 3;
    block.maxHitPoints = 3;
    state.starReflectUntil = frameTime + 260;
    state.starReflectX = block.x + block.width / 2;
    state.starReflectY = block.y + block.height / 2;
    return false;
  }
  block.hitPoints = Math.max(0, block.hitPoints - damage);
  if (block.hitPoints > 0) return false;
  block.alive = false;
  return true;
}

function createBossDesperationBlocks(): Block[] {
  return getBossDesperationBlockPositions(BOSS_DESPERATION_BLOCK_WIDTH).map((x) => ({
    x,
    y: BOSS_BARRIER_Y - (BOSS_DESPERATION_BLOCK_HEIGHT - BOSS_BARRIER_HEIGHT) / 2,
    width: BOSS_DESPERATION_BLOCK_WIDTH,
    height: BOSS_DESPERATION_BLOCK_HEIGHT,
    kind: 'violet',
    hitPoints: 3,
    maxHitPoints: 3,
    alive: true,
    shakeUntil: 0,
  }));
}

function updateBossDesperationBlocks(
  state: GameState,
  viewportWidth: number,
  frameTime: number,
  deltaTime: number,
) {
  if (state.bossDesperationActiveAt <= 0 || frameTime < state.bossDesperationActiveAt) return;
  if (state.bossDesperationSpawnedAt === 0) {
    state.bossDesperationSpawnedAt = frameTime;
    state.audioEvents.push('star');
    state.bossDesperationBlocks = createBossDesperationBlocks();
    movePaddleBelowBlocks(state, frameTime);
    return;
  }
  if (frameTime - state.bossDesperationSpawnedAt < BLOCK_SPAWN_EFFECT_DURATION) return;
  for (const block of state.bossDesperationBlocks) {
    const position = getLoopingBossBlockPosition(
      block.x,
      BOSS_DESPERATION_BLOCK_SPEED * deltaTime,
      viewportWidth,
      BOSS_DESPERATION_LOOP_WIDTH,
    );
    block.x = position.x;
    if (!position.wrapped) continue;
    block.kind = 'violet';
    block.hitPoints = 3;
    block.maxHitPoints = 3;
    block.alive = true;
    block.shakeUntil = 0;
  }
}

function getCombatBlocks(state: GameState) {
  return [...state.blocks, ...state.bossDesperationBlocks];
}

function launchHeartBallAfterCountdown(state: GameState) {
  const targetBlocks = state.retryLaunchTargetsBlock
    ? getCombatBlocks(state).filter((block) => block.alive)
    : [];
  const velocity = getRetryLaunchVelocity(
    state.ball.x,
    state.ball.y,
    targetBlocks,
  );
  state.ball.velocityX = velocity.x;
  state.ball.velocityY = velocity.y;
  state.retryLaunchTargetsBlock = false;
}

function movePaddleBelowBlocks(state: GameState, frameTime: number) {
  const nextPaddleY = getPaddleMinimumY(
    getCharacterRect(state, frameTime),
    getCombatBlocks(state).filter((block) => block.alive),
  );
  if (state.paddleY >= nextPaddleY) return;
  state.paddleY = nextPaddleY;
  state.paddleVelocityX = 0;
  state.paddleVelocityY = 0;
  state.paddleMotionUntil = 0;
  state.paddleSweeps = [];
}

function schedulePhasePaddleReturn(state: GameState, frameTime: number) {
  state.phasePaddleReturnStartedAt = state.paddleX === state.paddleHomeX && state.paddleY === state.paddleHomeY
    ? 0
    : frameTime;
  state.phasePaddleReturnStartX = state.paddleX;
  state.phasePaddleReturnStartY = state.paddleY;
  state.paddleVelocityX = 0;
  state.paddleVelocityY = 0;
  state.paddleMotionUntil = 0;
  state.paddleSweeps = [];
  state.paddleContactLocked = false;
}

function updatePhasePaddleReturn(state: GameState, frameTime: number) {
  if (state.phasePaddleReturnStartedAt <= 0) return;
  const position = getPhasePaddleReturnPosition(
    state.phasePaddleReturnStartX,
    state.phasePaddleReturnStartY,
    state.paddleHomeX,
    state.paddleHomeY,
    frameTime - state.phasePaddleReturnStartedAt,
    PHASE_PADDLE_RETURN_DURATION,
  );
  state.paddleX = position.x;
  state.paddleY = position.y;
  state.paddleVelocityX = 0;
  state.paddleVelocityY = 0;
  state.paddleMotionUntil = 0;
  state.paddleSweeps = [];
  if (position.complete) state.phasePaddleReturnStartedAt = 0;
}

function scheduleBossBallTake(
  state: GameState,
  activeAt: number,
  pendingBlockPhase: 0 | 2 | 3,
  throwSpeed: number,
  holdUntil = 0,
) {
  state.bossBallTakeActiveAt = activeAt;
  state.bossBallTakeStartedAt = activeAt;
  state.bossBallTakeStartX = state.ball.x;
  state.bossBallTakeStartY = state.ball.y;
  state.bossBallThrowAt = 0;
  state.bossBallHoldUntil = holdUntil;
  state.bossBallThrowSpeed = throwSpeed;
  state.bossBallPendingBlockPhase = pendingBlockPhase;
  state.bossPhaseOpeningPending = pendingBlockPhase;
  setBossOwnedBall(state, 0, 0, 'normal');
  state.ball.golden = false;
  state.ball.goldenUntil = 0;
}

function updateBossBallTake(state: GameState, frameTime: number) {
  if (state.bossBallTakeActiveAt <= 0) return false;

  state.ball.velocityX = 0;
  state.ball.velocityY = 0;
  if (frameTime < state.bossBallTakeActiveAt) {
    state.ball.x = state.bossBallTakeStartX;
    state.ball.y = state.bossBallTakeStartY;
    return true;
  }

  const boss = getCharacterRect(state, frameTime);
  const targetX = boss.x - BALL_RADIUS - 10;
  const targetY = boss.y + boss.height * 0.57;
  const position = getFloatingBallTakePosition(
    state.bossBallTakeStartX,
    state.bossBallTakeStartY,
    targetX,
    targetY,
    frameTime - state.bossBallTakeStartedAt,
    TUTORIAL_TWO_BALL_LIFT_DURATION,
  );
  state.ball.x = position.x;
  state.ball.y = position.y;
  if (!position.complete) return true;

  if (state.bossBallPendingBlockPhase > 0) {
    const phase = state.bossBallPendingBlockPhase as 2 | 3;
    state.bossAttackFadeStartedAt = 0;
    state.bossAttackFadeUntil = 0;
    state.blocks = createBossBlocks(state.hardMode
      ? HARD_BOSS_BLOCK_LAYOUTS[phase]
      : phase === 2 ? BOSS_PHASE_TWO_BLOCK_LAYOUT : BOSS_PHASE_THREE_BLOCK_LAYOUT);
    movePaddleBelowBlocks(state, frameTime);
    state.blockSpawnStartedAt = frameTime;
    state.audioEvents.push('star');
    state.bossBallPendingBlockPhase = 0;
    if (phase === 2) {
      startBossPhaseOpening(state, phase, frameTime);
      state.bossPhaseOpeningPending = 0;
      state.bossBallHoldUntil = state.hardMode ? state.bossSkillActiveAt
        : state.bossSkillActiveAt + BOSS_SKILL_DURATION + BOSS_PRESENT_FADE_DURATION;
      state.bossBallThrowAt = state.bossBallHoldUntil;
    } else {
      state.bossBallThrowAt = Number.POSITIVE_INFINITY;
    }
  }

  if (state.bossPhaseOpeningPending === 3) {
    const openingStep = getBossPhaseThreeOpeningStep(
      frameTime,
      state.blockSpawnStartedAt,
      state.bossBarrierSpawnedAt,
      BLOCK_SPAWN_EFFECT_DURATION,
    );
    if (openingStep === 'start-barrier') {
      state.audioEvents.push('specialAttack');
      state.bossBarrierActive = true;
      state.bossBarrierSpawnedAt = frameTime;
      return true;
    }
    if (openingStep !== 'ready-to-throw') return true;
    state.bossBallThrowAt = frameTime;
  }

  if (state.bossBallThrowAt === 0) {
    state.bossBallThrowAt = Math.max(frameTime, state.bossBallHoldUntil);
  }

  if (frameTime < state.bossBallThrowAt) return true;

  state.audioEvents.push('specialAttack');
  const throwSpeed = state.bossBallThrowSpeed;
  const phaseOpening = state.bossPhaseOpeningPending;
  state.bossBallTakeActiveAt = 0;
  state.bossBallTakeStartedAt = 0;
  state.bossBallThrowAt = 0;
  state.bossBallHoldUntil = 0;
  state.bossPhaseOpeningPending = 0;
  const direction = Math.random() < 0.5 ? -1 : 1;
  state.ball.velocityX = direction * 250;
  state.ball.velocityY = 338;
  normalizeBallSpeed(state.ball, throwSpeed);
  setBossOwnedBall(
    state,
    state.ball.velocityX,
    state.ball.velocityY,
    'normal',
  );
  if (phaseOpening === 2 || phaseOpening === 3) {
    startBossPhaseOpening(state, phaseOpening, frameTime);
  }
  return false;
}

function throwBossHeldBall(state: GameState, frameTime: number) {
  state.audioEvents.push('specialAttack');
  const boss = getCharacterRect(state, frameTime);
  state.ball.x = boss.x - BALL_RADIUS - 10;
  state.ball.y = boss.y + boss.height * 0.57;
  state.bossBallTakeActiveAt = 0;
  state.bossBallTakeStartedAt = 0;
  state.bossBallThrowAt = 0;
  state.bossBallHoldUntil = 0;
  state.bossBallPendingBlockPhase = 0;
  state.bossPhaseOpeningPending = 0;
  const direction = Math.random() < 0.5 ? -1 : 1;
  state.ball.velocityX = direction * 250;
  state.ball.velocityY = 338;
  normalizeBallSpeed(state.ball, SNOW_BREAKOUT_BASE_BALL_SPEED);
  setBossOwnedBall(state, state.ball.velocityX, state.ball.velocityY, 'normal');
}

function startBossIntro(state: GameState, frameTime: number) {
  state.phase = 'boss-intro';
  state.characterSpawnStartedAt = frameTime;
  state.bossStartedAt = frameTime;
  state.bossPhaseStartedAt = frameTime;
  state.bossHp = BOSS_MAX_HP;
  state.bossDisplayedHp = 0;
  state.bossPhase = 0;
  state.ball.bossContactDamageUntil = 0;
  state.bossMessage = null;
  state.blocks = [];
  fadeOutCombatants(state, frameTime, true);
  state.roadEnemies = [];
  resetBossPhaseAttacks(state, frameTime);
  schedulePhasePaddleReturn(state, frameTime);
  attachHeartBallToPaddle(state);
}

function scheduleBossRangedAttacks(state: GameState, activeAt: number) {
  const { magicAt, snowflakeAt } = getBossRangedAttackStartTimes(activeAt);
  state.bossNextMagicAt = magicAt;
  state.bossNextSnowflakeAt = snowflakeAt;
}

function startBossPlaying(state: GameState, frameTime: number) {
  state.phase = 'boss-playing';
  state.bossPhase = 1;
  state.bossPhaseStartedAt = frameTime;
  scheduleBossRangedAttacks(state, frameTime);
  state.bossNextIcicleAt = state.hardMode ? frameTime : frameTime + 4_500;
  state.bossMessage = null;
  clearBossOwnedBall(state);
  state.ball.velocityX = 205;
  state.ball.velocityY = -300;
  normalizeBallSpeed(state.ball);
  if (state.hardMode) startNextBossSkill(state, frameTime);
}

function createBossPresents(state: GameState, frameTime: number, heavy: boolean) {
  state.audioEvents.push('specialAttack');
  const presents = createFallingPresents(state, frameTime);
  const spawnY = getBossPresentSpawnY(getCharacterRect(state, frameTime));
  if (heavy) presents[1].activeAt = frameTime + BOSS_HEAVY_PRESENT_LAUNCH_GAP;
  for (const present of presents) {
    present.y = spawnY;
    present.heavy = heavy;
    present.gravity = heavy ? HEAVY_PRESENT_GRAVITY : 0;
    present.hasHitWall = true;
    if (heavy) {
      present.velocityX *= 0.72;
      present.velocityY *= 0.72;
    }
  }
  state.fallingPresents = presents;
}

function launchBossIcicleVolley(state: GameState, frameTime: number) {
  state.audioEvents.push('specialAttack');
  const boss = getCharacterRect(state, frameTime);
  for (const velocity of getBossIcicleVolleyVelocities(Math.random())) {
    const angle = Math.atan2(velocity.y, velocity.x);
    state.roadProjectiles.push({
      kind: 'icicle',
      x: boss.x + boss.width / 2,
      y: boss.y + boss.height * 0.72,
      velocityX: velocity.x,
      velocityY: velocity.y,
      rotation: angle - Math.PI / 2,
      friendly: false,
      paddleContactLocked: false,
      bossContactDamageUntil: 0,
    });
  }
}

function launchHardLasers(state: GameState, frameTime: number, width: number, height: number) {
  state.audioEvents.push('specialAttack');
  const step = state.bossLaserStep++;
  const boss = getCharacterRect(state, frameTime);
  const bossX = boss.x + boss.width / 2;
  const bossY = boss.y + boss.height * 0.55;
  const targetX = state.paddleX + PADDLE_WIDTH / 2;
  const targetY = state.paddleY + PADDLE_HEIGHT / 2;
  const add = (fromX: number, fromY: number, aimX: number, aimY: number, widthScale = 1) => {
    state.bossLasers.push({
      fromX, fromY,
      toX: Math.max(0, Math.min(width, getHardLaserEndX(fromX, fromY, aimX, aimY, height))),
      toY: height,
      startedAt: frameTime,
      hit: false,
      widthScale: widthScale * (state.hardPhaseThreeSequence === 2 ? 2 : 1),
    });
  };
  const diagonalCross = (aimX: number, aimY: number) => {
    add(width * 0.1, FIELD_TOP, aimX, aimY);
    add(width * 0.9, FIELD_TOP, aimX, aimY);
  };
  if (state.bossSkill === 'anger-center') {
    add(width / 2, FIELD_TOP, width / 2, targetY, 2);
  } else if (state.bossSkill === 'anger-cross') {
    const span = Math.hypot(width, height) * 2;
    const addCrossing = (fromX: number, fromY: number, toX: number, toY: number) => {
      state.bossLasers.push({
        fromX, fromY, toX, toY,
        startedAt: frameTime,
        hit: false,
        widthScale: 2,
      });
    };
    addCrossing(targetX - span, targetY - span, targetX + span, targetY + span);
    addCrossing(targetX + span, targetY - span, targetX - span, targetY + span);
  } else if (state.bossSkill === 'laser' && step === 3) {
    diagonalCross(width / 2, height / 2);
  } else if (state.bossSkill === 'laser' && step === 4) {
    add(width / 2, FIELD_TOP, width / 2, targetY);
    diagonalCross(width / 2, height / 2);
  } else if (state.bossSkill === 'laser-flank' && step === 3) {
    for (const x of getHardLaserFlankXs(targetX, width, PADDLE_WIDTH)) {
      add(x, bossY, x, targetY);
    }
  } else {
    add(bossX, bossY, targetX, targetY);
  }
}

function updateHardLasers(state: GameState, frameTime: number) {
  for (const laser of state.bossLasers) {
    const age = frameTime - laser.startedAt;
    const beamWidth = getHardLaserWidth(
      age, HARD_LASER_WARNING_DURATION, HARD_LASER_SHOT_DURATION,
      PADDLE_HEIGHT * (laser.widthScale ?? 1),
    );
    if (beamWidth <= 0 || laser.hit) continue;
    const dx = laser.toX - laser.fromX;
    const dy = laser.toY - laser.fromY;
    const t = Math.max(0, Math.min(1, ((state.paddleX + PADDLE_WIDTH / 2 - laser.fromX) * dx
      + (state.paddleY + PADDLE_HEIGHT / 2 - laser.fromY) * dy) / (dx * dx + dy * dy)));
    const distance = Math.hypot(
      state.paddleX + PADDLE_WIDTH / 2 - (laser.fromX + dx * t),
      state.paddleY + PADDLE_HEIGHT / 2 - (laser.fromY + dy * t),
    );
    if (distance < PADDLE_WIDTH / 2 + beamWidth / 2) {
      state.paddleSlowedUntil = Math.max(state.paddleSlowedUntil, frameTime + ROAD_SLOW_DURATION);
      laser.hit = true;
    }
  }
  state.bossLasers = state.bossLasers.filter((laser) =>
    frameTime - laser.startedAt < HARD_LASER_WARNING_DURATION + HARD_LASER_SHOT_DURATION);
}

function getHardCrystalPosition(crystal: BossSnowCrystal, frameTime: number) {
  const age = Math.max(0, frameTime - crystal.spawnedAt) / 1_000;
  return {
    x: crystal.x + Math.sin(age * 2.1 + crystal.phase) * HARD_CRYSTAL_DRIFT_AMPLITUDE,
    y: -30 + age * 125,
  };
}

function updateHardSnowCrystals(state: GameState, frameTime: number, viewport: GameCanvasViewport) {
  if (state.bossSkill === 'snow'
    && frameTime >= state.bossSkillActiveAt
    && frameTime - state.bossSkillActiveAt < BOSS_SKILL_DURATION
    && frameTime >= state.bossNextCrystalAt) {
    state.audioEvents.push('specialAttack');
    state.bossSnowCrystals.push({
      x: getHardCrystalSpawnX(state.bossCrystalSpawnCount + state.bossCrystalLaneOffset, Math.random(), viewport.width),
      spawnedAt: frameTime,
      phase: Math.random() * Math.PI * 2,
      hit: false,
    });
    state.bossCrystalSpawnCount += 1;
    state.bossNextCrystalAt = frameTime + HARD_CRYSTAL_SPAWN_INTERVAL;
  }
  for (const crystal of state.bossSnowCrystals) {
    const position = getHardCrystalPosition(crystal, frameTime);
    if (!crystal.hit && frameTime - crystal.spawnedAt >= 500 && circleIntersectsRect(position.x, position.y, 22, {
      x: state.paddleX, y: state.paddleY, width: PADDLE_WIDTH, height: PADDLE_HEIGHT,
    })) {
      crystal.hit = true;
      state.paddleSlowedUntil = Math.max(state.paddleSlowedUntil, frameTime + ROAD_SLOW_DURATION);
    }
  }
  state.bossSnowCrystals = state.bossSnowCrystals.filter((crystal) =>
    frameTime - crystal.spawnedAt < 7_000);
}

function startBossPhaseOpening(state: GameState, phase: 2 | 3, frameTime: number) {
  state.bossPresentFadeStartedAt = 0;
  if (state.hardMode) {
    state.bossSkill = phase === 2 ? 'present' : 'laser';
    state.bossMessage = phase === 2 ? getHardBossSkillMessage(phase, 'present') : null;
    state.bossMessageUntil = state.bossMessage ? frameTime + BOSS_MESSAGE_DURATION : 0;
    state.bossSkillActiveAt = frameTime + (phase === 2 ? BOSS_MESSAGE_DURATION + BOSS_ACTION_DELAY : 0);
    state.bossSkillStartedAt = state.bossSkillActiveAt;
    state.bossNextPresentAt = state.bossSkillActiveAt;
    state.bossPresentCount = 0;
    state.bossLaserStep = 0;
    scheduleBossRangedAttacks(state, state.bossSkillActiveAt);
    return;
  }
  if (phase === 2) {
    state.bossMessage = 'またまたプレゼント！落としちゃダメだよ';
    state.bossMessageUntil = frameTime + BOSS_MESSAGE_DURATION;
    state.bossSkill = 'present';
    fadeOutCombatants(state, frameTime);
    state.bossSkillActiveAt = frameTime + BOSS_MESSAGE_DURATION + BOSS_ACTION_DELAY;
    state.bossSkillStartedAt = state.bossSkillActiveAt;
    scheduleBossRangedAttacks(state, state.bossSkillActiveAt);
    return;
  }

  state.bossMessage = null;
  state.bossMessageUntil = 0;
  state.bossSkill = 'icicle-volley';
  state.bossSkillActiveAt = frameTime;
  state.bossSkillStartedAt = frameTime;
  state.bossPhaseThreeOpeningStage = 1;
  scheduleBossRangedAttacks(state, frameTime);
  state.bossNextIcicleAt = frameTime;
}

function getBossSkillDuration(skill: GameState['bossSkill'], hardMode = false) {
  if (skill === 'anger-cross') return HARD_ANGER_LASER_WAVE_INTERVAL + HARD_LASER_WARNING_DURATION + HARD_LASER_SHOT_DURATION + 100;
  if (skill === 'anger-center') return HARD_LASER_WARNING_DURATION + HARD_LASER_SHOT_DURATION + 300;
  if (skill === 'laser' || skill === 'laser-flank') return BOSS_SKILL_DURATION;
  if (skill === 'barrier-break') return 0;
  if (skill === 'dance') return BOSS_DANCE_WAVE_DURATION + BOSS_SKILL_DURATION;
  if (skill === 'icicle-volley') return BOSS_VOLLEY_DURATION;
  if (skill === 'falling-icicle') return getBossFallingIcicleDuration(hardMode);
  return BOSS_SKILL_DURATION;
}

function isHardPresentSkill(skill: GameState['bossSkill']) {
  return skill === 'present' || skill === 'music-present';
}

function isHardFallingSkill(skill: GameState['bossSkill']) {
  return skill === 'falling-icicle' || skill === 'icicle-snow';
}

function resetBossPhaseAttacks(state: GameState, frameTime: number) {
  state.attackResetVersion += 1;
  fadeOutCombatants(state, frameTime);
  state.bossNotes = [];
  state.bossLasers = [];
  state.bossSnowCrystals = [];
  state.fallingPresents = [];
  state.bossPresentFadeStartedAt = 0;
  state.bossAttackFadeStartedAt = 0;
  state.bossAttackFadeUntil = 0;
}

function enterBossPhase(state: GameState, phase: 2 | 3, frameTime: number) {
  state.bossPhase = phase;
  state.bossPhaseStartedAt = frameTime;
  state.paddleRotationStartedAt = 0;
  state.paddleRotationUntil = 0;
  state.ball.bossContactDamageUntil = 0;
  state.blockSpawnStartedAt = 0;
  state.blocks = [];
  resetBossPhaseAttacks(state, frameTime);
  schedulePhasePaddleReturn(state, frameTime);
  const takeActiveAt = phase === 2
    ? frameTime + BOSS_PRESENT_FADE_DURATION
    : frameTime + BOSS_MESSAGE_DURATION + BOSS_ACTION_DELAY;
  scheduleBossBallTake(
    state,
    takeActiveAt,
    phase,
    SNOW_BREAKOUT_BASE_BALL_SPEED,
  );
  state.bossSkill = 'none';
  state.bossPhaseThreeOpeningStage = 0;
  if (phase === 3) state.hardPhaseThreeSequence = 0;
  state.bossSkillActiveAt = 0;
  state.bossSkillStartedAt = 0;
  if (phase === 2) {
    state.bossMessage = null;
    state.bossMessageUntil = 0;
  } else {
    state.bossBarrierActive = false;
    state.bossBarrierSpawnedAt = 0;
    state.bossMessage = state.hardMode ? 'もう負けないよ！' : 'もう隙間は通さないよ！';
    state.bossMessageUntil = frameTime + BOSS_MESSAGE_DURATION;
  }
  state.bossNextMagicAt = 0;
  state.bossNextSnowflakeAt = 0;
  state.bossNextIcicleAt = frameTime + 6_000;
}

function damageBoss(state: GameState, damage: number, frameTime: number) {
  if (state.phase !== 'boss-playing' || state.bossPhase === 0) return;
  if (state.bossBarrierActive) return;
  state.audioEvents.push('hit');
  state.bossHp = Math.max(0, state.bossHp - damage);
  state.bossHitFlashUntil = frameTime + 320;
  if (state.bossHp <= 0) {
    state.audioEvents.push('defeat');
    awardScore(
      state,
      SNOW_BREAKOUT_SCORE.bossDefeat,
      270,
      400,
      frameTime,
      true,
    );
    state.phase = 'boss-defeated';
    state.bossPhaseStartedAt = frameTime;
    state.bossDefeatMessageStep = 0;
    state.bossMessage = null;
    state.bossMessageUntil = 0;
    state.bossHitFlashUntil = frameTime + BOSS_DEFEAT_DAMAGE_DURATION;
    state.ball.velocityX = 0;
    state.ball.velocityY = 0;
    fadeOutCombatants(state, frameTime);
    state.bossAttackFadeStartedAt = frameTime;
    state.bossAttackFadeUntil = frameTime + BOSS_PRESENT_FADE_DURATION;
    state.bossPresentFadeStartedAt = frameTime;
    state.bossSkill = 'none';
    state.bossLasers = [];
    state.bossSnowCrystals = [];
    state.paddleRotationUntil = frameTime;
    state.bossDesperationBlocks = [];
    return;
  }
  const nextPhase = getBossPhase(state.bossHp);
  if (nextPhase > state.bossPhase) {
    enterBossPhase(state, nextPhase as 2 | 3, frameTime);
    return;
  }
  if (
    state.bossPhase === 3 &&
    shouldStartBossDesperation(state.bossHp, state.bossDesperationActiveAt > 0)
  ) {
    state.bossMessage = '負けそう〜！';
    state.bossMessageUntil = frameTime + BOSS_MESSAGE_DURATION;
    state.bossDesperationActiveAt = frameTime + BOSS_MESSAGE_DURATION + BOSS_ACTION_DELAY;
  }
}

function getRoadEnemyRect(enemy: RoadEnemy, frameTime: number): Rect {
  const elapsed = Math.max(0, frameTime - enemy.spawnedAt);
  return {
    x: enemy.x - ROAD_ENEMY_SIZE / 2,
    y: enemy.y + elapsed / 1_000 * ROAD_ENEMY_FALL_SPEED - ROAD_ENEMY_SIZE / 2,
    width: ROAD_ENEMY_SIZE,
    height: ROAD_ENEMY_SIZE,
  };
}

function damageRoadEnemy(state: GameState, enemy: RoadEnemy, frameTime: number, damage = 1) {
  if (enemy.gone || enemy.defeatedAt !== null) return false;
  state.audioEvents.push('hit');
  enemy.hitPoints = Math.max(0, enemy.hitPoints - damage);
  enemy.hitFlashUntil = frameTime + 320;
  if (enemy.hitPoints > 0) return false;
  state.audioEvents.push('defeat');
  enemy.defeatedAt = frameTime;
  const enemyRect = getRoadEnemyRect(enemy, frameTime);
  awardScore(
    state,
    getSnowBreakoutEnemyDefeatScore(enemy.kind),
    enemyRect.x + enemyRect.width / 2,
    enemyRect.y + enemyRect.height,
    frameTime,
  );
  if (state.phase === 'road-playing' && state.nextRoadEnemyAt > 0) {
    state.nextRoadEnemyAt = getAcceleratedRoadEnemySpawnAt(
      state.nextRoadEnemyAt,
      frameTime,
    );
  }
  return true;
}

function hitRoadEnemyWithHeartBall(
  state: GameState,
  enemy: RoadEnemy,
  rect: Rect,
  collision: Collision,
  frameTime: number,
) {
  const incomingVelocityX = state.ball.velocityX;
  const incomingVelocityY = state.ball.velocityY;
  damageRoadEnemy(state, enemy, frameTime);
  separateAndBounce(state.ball, rect, collision);
  if (shouldReflectHeartBallDownward(Math.random())) {
    const returned = getTutorialOneBossReturnVelocity(incomingVelocityX, incomingVelocityY);
    state.ball.velocityX = returned.x;
    state.ball.velocityY = returned.y;
  }
}

function fireRoadEnemyAttack(state: GameState, enemy: RoadEnemy, frameTime: number) {
  state.audioEvents.push(enemy.specialAttack ? 'specialAttack' : 'magicShot');
  const rect = getRoadEnemyRect(enemy, frameTime);
  const x = rect.x + rect.width / 2;
  const y = rect.y + rect.height / 2;
  const targetX = state.paddleX + PADDLE_WIDTH / 2;
  const targetY = state.paddleY + PADDLE_HEIGHT / 2;

  if (!enemy.specialAttack) {
    for (const velocity of getTutorialTwoShotVelocities(targetX - x, targetY - y, 250)) {
      state.roadProjectiles.push({
        kind: 'magic',
        x,
        y,
        velocityX: velocity.x,
        velocityY: velocity.y,
        rotation: 0,
        friendly: false,
        paddleContactLocked: false,
        bossContactDamageUntil: 0,
      });
    }
    return;
  }

  if (enemy.kind === 'gingerbread') {
    const velocity = state.hardMode
      ? (() => {
        const dx = targetX - x;
        const dy = Math.max(50, targetY - y);
        const scale = 190 / Math.hypot(dx, dy);
        return { x: dx * scale, y: dy * scale };
      })()
      : getRandomDownwardVelocity(Math.random(), 190);
    state.roadProjectiles.push({
      kind: 'snowflake',
      x,
      y,
      velocityX: velocity.x,
      velocityY: velocity.y,
      rotation: 0,
      friendly: false,
      paddleContactLocked: false,
      bossContactDamageUntil: 0,
    });
    return;
  }

  const velocities = getStockingIcicleVelocities(
    state.hardMode && state.phase === 'road-playing',
    Math.random(),
  );
  for (const velocity of velocities) {
    state.roadProjectiles.push({
      kind: 'icicle',
      x,
      y,
      velocityX: velocity.x,
      velocityY: velocity.y,
      rotation: Math.atan2(velocity.y, velocity.x) - Math.PI / 2,
      friendly: false,
      paddleContactLocked: false,
      bossContactDamageUntil: 0,
    });
  }
}

function fireEnemySpawnAttack(state: GameState, enemy: RoadEnemy, frameTime: number) {
  const fireSpecial = shouldUseEnemySpecialAttack(enemy.forceMagicShot, enemy.specialAttack === true);
  enemy.specialAttack = false;
  fireRoadEnemyAttack(state, enemy, frameTime);
  if (fireSpecial) {
    enemy.specialAttack = true;
    fireRoadEnemyAttack(state, enemy, frameTime);
  }
  enemy.forceMagicShot = false;
  enemy.hasCompletedSpawn = true;
  enemy.specialAttack = false;
  enemy.telegraphStartedAt = null;
  enemy.nextSpecialAt = frameTime + getEnemySpecialRepeatInterval(enemy.kind);
  enemy.attackAt = frameTime + ROAD_ATTACK_INTERVAL;
}

function prepareRepeatedEnemySpecialAttack(
  enemy: RoadEnemy,
  frameTime: number,
  specialChance: number,
) {
  if (enemy.nextSpecialAt <= 0 || frameTime < enemy.nextSpecialAt || enemy.forceMagicShot) return;
  enemy.nextSpecialAt = frameTime + getEnemySpecialRepeatInterval(enemy.kind);
  if (!shouldTriggerEnemySpecialAttack(Math.random(), specialChance)) return;
  enemy.specialAttack = true;
  enemy.forceMagicShot = true;
  enemy.telegraphStartedAt = frameTime;
  enemy.attackAt = frameTime + ROAD_SPECIAL_TELEGRAPH_DURATION;
}

function getRoadProjectileRadius(projectile: RoadProjectile) {
  if (projectile.kind === 'icicle') return 32;
  if (projectile.kind === 'snowflake') return 23;
  return ROAD_MAGIC_PROJECTILE_RADIUS;
}

function updateRoadProjectiles(
  state: GameState,
  viewport: GameCanvasViewport,
  frameTime: number,
  deltaTime: number,
) {
  const updateStartedAtResetVersion = state.attackResetVersion;
  const paddleRotation = getPaddleRotation(state, frameTime);
  const bossContactRect = state.phase === 'boss-playing'
    ? getCharacterRect(state, frameTime)
    : null;
  const remaining: RoadProjectile[] = [];

  for (const projectile of state.roadProjectiles) {
    if (projectile.fadingStartedAt !== undefined) {
      remaining.push(projectile);
      continue;
    }
    const projectileRadius = getRoadProjectileRadius(projectile);
    if (projectile.fallingStartedAt !== undefined) {
      projectile.velocityY = getHardFallingIcicleAttackSpeed(frameTime - projectile.fallingStartedAt);
    }
    projectile.x += projectile.velocityX * deltaTime;
    projectile.y += projectile.velocityY * deltaTime;
    if (projectile.kind === 'snowflake') projectile.rotation += deltaTime * 5;
    if (
      projectile.kind === 'magic' &&
      bossContactRect !== null &&
      projectile.bossContactDamageUntil > 0 &&
      !isBallInBossContactDamageZone(
        projectile.x,
        projectile.y,
        projectileRadius,
        bossContactRect,
      )
    ) {
      projectile.bossContactDamageUntil = 0;
    }

    if (projectile.kind === 'magic') {
      if (projectile.x - projectileRadius < 0) {
        projectile.x = projectileRadius;
        projectile.velocityX = Math.abs(projectile.velocityX);
      } else if (projectile.x + projectileRadius > viewport.width) {
        projectile.x = viewport.width - projectileRadius;
        projectile.velocityX = -Math.abs(projectile.velocityX);
      }
      if (projectile.y - projectileRadius < FIELD_TOP) {
        projectile.y = FIELD_TOP + projectileRadius;
        projectile.velocityY = Math.abs(projectile.velocityY);
      }
    }

    let consumed = false;
    const currentPaddleCollision = getRotatedPaddleCollision(
      state,
      frameTime,
      projectile.x,
      projectile.y,
      projectileRadius,
      projectile.velocityX,
      projectile.velocityY,
    );
    const sweptPaddleCollision = projectile.paddleContactLocked
      ? null
      : getSweptPaddleCollision(
        state,
        frameTime,
        projectile.x,
        projectile.y,
        projectileRadius,
        projectile.velocityX,
        projectile.velocityY,
      );
    const paddleCollision = sweptPaddleCollision?.collision ?? currentPaddleCollision;
    if (!paddleCollision) {
      projectile.paddleContactLocked = false;
    } else if (projectile.kind !== 'magic') {
      if (projectile.kind === 'icicle') {
        state.paddleFrozenUntil = Math.max(state.paddleFrozenUntil, frameTime + ROAD_FREEZE_DURATION);
        state.paddleResumePending = true;
      } else {
        state.paddleSlowedUntil = Math.max(state.paddleSlowedUntil, frameTime + ROAD_SLOW_DURATION);
      }
      startProjectileFade(projectile, frameTime);
      consumed = true;
    } else if (shouldReflectMagicProjectileAtPaddle(projectile.paddleContactLocked)) {
      const returned = resolvePaddleReturnVelocity({
        ballVelocityX: projectile.velocityX,
        ballVelocityY: projectile.velocityY,
        paddleVelocityX: sweptPaddleCollision?.velocityX ?? (
          frameTime <= state.paddleMotionUntil ? state.paddleVelocityX : 0
        ),
        paddleVelocityY: sweptPaddleCollision?.velocityY ?? (
          frameTime <= state.paddleMotionUntil ? state.paddleVelocityY : 0
        ),
        normalX: paddleCollision.normalX,
        normalY: paddleCollision.normalY,
        centerHit: false,
        backsideHit: paddleRotation === 0 &&
          projectile.y >= state.paddleY + PADDLE_HEIGHT / 2,
      });
      if (returned) {
        projectile.x += paddleCollision.normalX * (paddleCollision.penetration + 0.5);
        projectile.y += paddleCollision.normalY * (paddleCollision.penetration + 0.5);
        projectile.velocityX = returned.x;
        projectile.velocityY = returned.y;
        projectile.friendly = true;
        projectile.paddleContactLocked = true;
        state.audioEvents.push('bounce');
        projectile.attackLockedUntilPaddle = false;
        awardScore(
          state,
          SNOW_BREAKOUT_SCORE.paddleReturn,
          projectile.x,
          projectile.y,
          frameTime,
        );
      }
    }

    let bouncedOffBlock = false;
    const reflectedProjectileCanAttack = shouldApplyReflectedProjectileCollision(
      projectile.friendly,
      projectile.attackLockedUntilPaddle === true,
    );
    if (!consumed && projectile.kind === 'magic' && reflectedProjectileCanAttack) {
      for (const block of getCombatBlocks(state)) {
        if (!block.alive) continue;
        const collision = getCircleRectCollision(projectile, projectileRadius, block);
        if (!collision) continue;
        state.audioEvents.push('hit');
        const damage = getReflectedMagicBlockDamage(block.kind);
        if (damage > 0) {
          damageBlock(state, block, damage, frameTime);
        }
        separateAndBounceProjectile(projectile, projectileRadius, block, collision);
        bouncedOffBlock = true;
        break;
      }
    }

    if (!consumed && !bouncedOffBlock && projectile.kind === 'magic' && reflectedProjectileCanAttack) {
      for (const enemy of state.roadEnemies) {
        if (enemy.gone || enemy.defeatedAt !== null) continue;
        if (!circleIntersectsRect(
          projectile.x,
          projectile.y,
          projectileRadius,
          getRoadEnemyRect(enemy, frameTime),
        )) continue;
        const enemyRect = getRoadEnemyRect(enemy, frameTime);
        damageRoadEnemy(state, enemy, frameTime, getReflectedProjectileDamage(1));
        const collision = getCircleRectCollision(projectile, projectileRadius, enemyRect);
        if (collision) separateAndBounceProjectile(projectile, projectileRadius, enemyRect, collision);
        bouncedOffBlock = true;
        break;
      }
      if (!bouncedOffBlock && state.phase === 'boss-playing') {
        const boss = bossContactRect ?? getCharacterRect(state, frameTime);
        if (circleIntersectsRect(projectile.x, projectile.y, projectileRadius, boss)) {
          const damageAllowed = canApplyBossContactDamage(
            frameTime,
            projectile.bossContactDamageUntil,
          );
          if (damageAllowed) {
            projectile.bossContactDamageUntil = frameTime + BOSS_CONTACT_DAMAGE_COOLDOWN;
            damageBoss(state, getBossDamage('magic'), frameTime);
            if (!shouldCommitProjectileUpdate(
              updateStartedAtResetVersion,
              state.attackResetVersion,
            )) return;
          }
          const collision = getCircleRectCollision(projectile, projectileRadius, boss);
          if (collision) {
            projectile.x += collision.normalX * (collision.penetration + 0.5);
            projectile.y += collision.normalY * (collision.penetration + 0.5);
            const speed = Math.hypot(projectile.velocityX, projectile.velocityY);
            const returned = getBossDownwardReflectionVelocity(
              Math.random(),
              Math.random(),
              speed,
            );
            projectile.velocityX = returned.x;
            projectile.velocityY = returned.y;
            projectile.attackLockedUntilPaddle = true;
            projectile.paddleContactLocked = false;
          }
        }
      }
    }

    if (consumed) {
      remaining.push(projectile);
    } else if (projectile.fallingStartedAt !== undefined
      ? shouldKeepRoadProjectileInView(
        projectile.x, projectile.y, projectileRadius, viewport.width, viewport.height,
      )
      : projectile.y + projectileRadius >= 0 &&
        projectile.y - projectileRadius <= viewport.height &&
        projectile.x + projectileRadius >= 0 &&
        projectile.x - projectileRadius <= viewport.width) {
      remaining.push(projectile);
    }
  }

  if (shouldCommitProjectileUpdate(updateStartedAtResetVersion, state.attackResetVersion)) {
    state.roadProjectiles = remaining;
  }
}

function updateRoadPhase(
  state: GameState,
  viewport: GameCanvasViewport,
  frameTime: number,
  deltaTime: number,
) {
  if (state.phase === 'road-countdown') {
    attachHeartBallToPaddle(state);
    if (frameTime < state.countdownUntil) return;
    state.phase = 'road-playing';
    state.roadStartedAt = frameTime;
    state.nextRoadEnemyAt = frameTime + (state.hardMode ? 0 : ROAD_FIRST_ENEMY_SPAWN_DELAY);
    for (const enemy of state.roadEnemies) {
      enemy.spawnedAt = frameTime;
      enemy.telegraphStartedAt = enemy.specialAttack ? frameTime : null;
      if (enemy.specialAttack) state.audioEvents.push('star');
      enemy.attackAt = frameTime + (enemy.specialAttack ? ROAD_SPECIAL_TELEGRAPH_DURATION : 350);
    }
    state.ball.velocityX = 205;
    state.ball.velocityY = -300;
    normalizeBallSpeed(state.ball);
    return;
  }

  if (state.phase === 'road-respawn-countdown') {
    attachHeartBallToPaddle(state);
    if (frameTime < state.countdownUntil) return;
    const pausedDuration = frameTime - state.roadPauseStartedAt;
    state.roadStartedAt += pausedDuration;
    shiftPausedCombatTimers(state, pausedDuration);
    state.phase = 'road-playing';
    launchHeartBallAfterCountdown(state);
    return;
  }

  if (state.phase !== 'road-playing') return;
  const roadElapsed = frameTime - state.roadStartedAt;
  if (roadElapsed >= ROAD_DURATION) {
    state.ball.velocityX = 0;
    state.ball.velocityY = 0;
    startBossIntro(state, frameTime);
    return;
  }

  if (state.nextRoadEnemyAt > 0 && frameTime >= state.nextRoadEnemyAt) {
    const index = state.nextRoadEnemyIndex;
    const kind: RoadEnemy['kind'] = index % 2 === 0 ? 'stocking' : 'gingerbread';
    state.roadEnemies.push(createRoadEnemy(
      index,
      kind,
      58 + Math.random() * (viewport.width - 116),
      92 + Math.random() * 48,
      frameTime,
      Math.random() < getRoadSpecialAttackChance(roadElapsed, state.hardMode, kind),
    ));
    if (state.roadEnemies.at(-1)?.specialAttack) state.audioEvents.push('star');
    state.nextRoadEnemyIndex += 1;
    state.nextRoadEnemyAt = frameTime + getRoadEnemySpawnInterval(roadElapsed);
  }

  for (const enemy of state.roadEnemies) {
    if (enemy.gone) continue;
    const age = frameTime - enemy.spawnedAt;
    if (
      age >= ROAD_ENEMY_LIFETIME ||
      (enemy.defeatedAt !== null && frameTime - enemy.defeatedAt >= ROAD_DEFEAT_FADE_DURATION)
    ) {
      enemy.gone = true;
      continue;
    }
    const previousTelegraphAt = enemy.telegraphStartedAt;
    prepareRepeatedEnemySpecialAttack(
      enemy,
      frameTime,
      getRoadSpecialAttackChance(roadElapsed, state.hardMode, enemy.kind),
    );
    if (enemy.defeatedAt === null && enemy.telegraphStartedAt !== null && enemy.telegraphStartedAt !== previousTelegraphAt) state.audioEvents.push('star');
    if (enemy.defeatedAt !== null || frameTime < enemy.attackAt) continue;
    if (enemy.forceMagicShot) {
      fireEnemySpawnAttack(state, enemy, frameTime);
      continue;
    }
    enemy.specialAttack = false;
    fireRoadEnemyAttack(state, enemy, frameTime);
    enemy.telegraphStartedAt = null;
    enemy.attackAt = frameTime + ROAD_ATTACK_INTERVAL;
  }

  updateRoadProjectiles(state, viewport, frameTime, deltaTime);
  const steps = 2;
  for (let step = 0; step < steps && state.phase === 'road-playing'; step += 1) {
    updateBall(state, viewport, frameTime, deltaTime / steps);
  }

  for (const enemy of state.roadEnemies) {
    if (enemy.gone || enemy.defeatedAt !== null) continue;
    const collision = getCircleRectCollision(state.ball, BALL_RADIUS, getRoadEnemyRect(enemy, frameTime));
    if (!collision) continue;
    hitRoadEnemyWithHeartBall(
      state,
      enemy,
      getRoadEnemyRect(enemy, frameTime),
      collision,
      frameTime,
    );
    break;
  }
}

function updateBossPresents(
  state: GameState,
  viewport: GameCanvasViewport,
  frameTime: number,
  deltaTime: number,
) {
  const paddleRect = { x: state.paddleX, y: state.paddleY, width: PADDLE_WIDTH, height: PADDLE_HEIGHT };
  for (const present of state.fallingPresents) {
    if (frameTime < present.activeAt) continue;
    if (present.reflectedAt !== undefined) {
      present.x += present.velocityX * deltaTime;
      present.y += present.velocityY * deltaTime;
      if (frameTime - present.reflectedAt >= HARD_PRESENT_BOUNCE_DURATION) {
        present.fadingStartedAt ??= frameTime;
      }
      continue;
    }
    if (present.fadingStartedAt !== undefined) continue;
    present.velocityY = getPresentVelocityYAfterGravity(
      present.velocityY,
      present.gravity,
      deltaTime,
    );
    present.x += present.velocityX * deltaTime;
    present.y += present.velocityY * deltaTime;
    const radius = PRESENT_SIZE / 2;
    if (present.x - radius < 0 || present.x + radius > viewport.width) {
      present.x = Math.min(viewport.width - radius, Math.max(radius, present.x));
      present.velocityX *= -1;
    }
    if (present.y - radius < FIELD_TOP) {
      present.y = FIELD_TOP + radius;
      present.velocityY = Math.abs(present.velocityY);
    }
    bouncePresentOffBlocks(state, present, frameTime);
    const currentCollision = getHorizontalCapsuleCollision(
      present.x, present.y, radius, paddleRect, present.velocityX, present.velocityY,
    );
    const sweptCollision = present.paddleContactLocked
      ? null
      : getSweptPaddleCollision(
        state,
        frameTime,
        present.x,
        present.y,
        radius,
        present.velocityX,
        present.velocityY,
      );
    const collision = sweptCollision?.collision ?? currentCollision;
    if (!collision) present.paddleContactLocked = false;
    else if (!present.paddleContactLocked && present.velocityY > 0) {
      if (state.hardMode && present.blue) {
        state.paddleFrozenUntil = Math.max(state.paddleFrozenUntil, frameTime + ROAD_FREEZE_DURATION);
        state.paddleResumePending = true;
        present.fadingStartedAt = frameTime;
        continue;
      }
      present.y += collision.normalY * (collision.penetration + 0.5);
      const horizontalDirection = present.velocityX
        + (present.x - (state.paddleX + PADDLE_WIDTH / 2)) * 2.2;
      if (present.heavy) {
        const launched = getHeavyPresentLaunchVelocity(
          horizontalDirection,
          HEAVY_PRESENT_LAUNCH_SPEED,
        );
        present.velocityX = launched.x;
        present.velocityY = launched.y;
      } else {
        const launched = getPresentPaddleReturnVelocity(
          horizontalDirection,
          TUTORIAL_PRESENT_SPEED,
          260,
        );
        present.velocityX = launched.x;
        present.velocityY = launched.y;
      }
      present.paddleContactLocked = true;
      state.audioEvents.push('bounce');
      present.armed = true;
      awardScore(
        state,
        SNOW_BREAKOUT_SCORE.paddleReturn,
        present.x,
        present.y,
        frameTime,
      );
      if (state.hardMode) present.reflectedAt = frameTime;
    }
    if (present.y - radius > viewport.height) {
      if (state.hardMode && present.blue) {
        present.fadingStartedAt = frameTime;
        continue;
      }
      state.playerHp = reduceSnowBreakoutPlayerHp(state.playerHp);
      state.audioEvents.push('playerDamage');
      state.damageFlashUntil = frameTime + 720;
      if (state.playerHp <= 0) {
        state.roadPauseStartedAt = frameTime;
        state.phase = 'lost';
        return;
      }
      if (state.hardMode) {
        state.bossPresentFadeStartedAt = frameTime;
        return;
      }
      state.bossPresentFadeStartedAt = frameTime;
      state.bossSkillStartedAt = frameTime - BOSS_SKILL_DURATION;
      if (state.bossSkill === 'present') {
        state.bossBallHoldUntil = frameTime + BOSS_PRESENT_FADE_DURATION;
        state.bossBallThrowAt = state.bossBallHoldUntil;
      }
      return;
    }
  }
  if (state.hardMode) state.fallingPresents = state.fallingPresents.filter((present) =>
    present.fadingStartedAt === undefined || frameTime - present.fadingStartedAt < BOSS_PRESENT_FADE_DURATION);
}

function startNextBossSkill(state: GameState, frameTime: number) {
  const previousSkill = state.bossSkill;
  if (state.hardMode) {
    if (state.bossPhase === 3 && state.hardPhaseThreeSequence === 0) state.hardPhaseThreeSequence = 1;
    state.bossSkill = getNextHardBossSkill(
      state.bossPhase as 1 | 2 | 3,
      previousSkill,
      state.bossPhase === 3 && state.hardPhaseThreeSequence === 2,
    );
    state.bossMessage = getHardBossSkillMessage(state.bossPhase as 1 | 2 | 3, state.bossSkill);
    state.bossMessageUntil = state.bossMessage ? frameTime + BOSS_MESSAGE_DURATION : 0;
    state.bossSkillActiveAt = frameTime + (state.bossMessage
      ? BOSS_MESSAGE_DURATION + BOSS_ACTION_DELAY
      : state.bossPhase === 1 && previousSkill === 'none' ? 0 : BOSS_ACTION_DELAY);
    state.bossSkillStartedAt = state.bossSkillActiveAt;
    scheduleBossRangedAttacks(state, state.bossSkillActiveAt);
    state.bossNextIcicleAt = state.bossSkillActiveAt;
    state.bossNextNoteAt = state.bossSkillActiveAt + (state.bossPhase === 3 && state.bossSkill === 'dance'
      ? BOSS_DANCE_WAVE_DURATION : 0);
    state.bossNextPresentAt = state.bossSkillActiveAt;
    state.bossPresentCount = 0;
    state.bossLaserStep = 0;
    state.bossLasers = [];
    state.bossNotes = [];
    state.bossSnowCrystals = [];
    state.bossNextCrystalAt = state.bossSkillActiveAt;
    state.bossCrystalSpawnCount = 0;
    state.bossCrystalLaneOffset = Math.floor(Math.random() * 5);
    state.fallingPresents = [];
    if (previousSkill === 'dance') state.paddleRotationUntil = frameTime;
    if (state.bossSkill === 'dance') {
      state.paddleRotationStartedAt = state.bossSkillActiveAt + BOSS_DANCE_WAVE_DURATION;
      state.paddleRotationUntil = state.paddleRotationStartedAt + BOSS_SKILL_DURATION;
    }
    if (!isHardFallingSkill(previousSkill)) {
      for (const projectile of state.roadProjectiles) {
        if (projectile.kind === 'icicle') startProjectileFade(projectile, frameTime);
      }
    }
    return;
  }
  const phase = state.bossPhase === 2 ? 2 : 3;
  if (phase === 2) {
    state.bossSkill = getNextBossSkill(phase, previousSkill);
    if (previousSkill === 'present') state.bossPresentFadeStartedAt = 0;
  } else if (state.bossBarrierActive) {
    state.bossSkill = getNextBossBarrierSkill(previousSkill);
  } else if (state.bossPhaseThreeOpeningStage !== 3) {
    state.bossPhaseThreeOpeningStage = 3;
    state.bossSkill = 'heavy-present';
  } else {
    state.bossSkill = getNextBossPostBarrierSkill(previousSkill);
  }
  state.bossMessage = state.bossSkill === 'snow' && phase === 2
    ? 'ちょっと寒くなってきたみたい'
    : state.bossSkill === 'music'
      ? '一緒に歌いましょ♪'
      : state.bossSkill === 'dance'
        ? 'あなたも踊ろう♪'
        : state.bossSkill === 'heavy-present'
          ? 'このプレゼントはちょっと重いかも☆'
          : null;
  state.bossSkillActiveAt = frameTime + (state.bossMessage ? BOSS_MESSAGE_DURATION + BOSS_ACTION_DELAY : BOSS_ACTION_DELAY);
  state.bossSkillStartedAt = state.bossSkillActiveAt;
  scheduleBossRangedAttacks(state, state.bossSkillActiveAt);
  state.bossMessageUntil = state.bossMessage ? frameTime + BOSS_MESSAGE_DURATION : 0;
  state.bossNextNoteAt = state.bossSkillActiveAt;
  if (previousSkill === 'dance' && state.bossSkill !== 'dance') {
    state.paddleRotationUntil = frameTime;
  }
  if (state.bossSkill === 'dance') {
    state.paddleRotationStartedAt = state.bossSkillActiveAt + BOSS_DANCE_WAVE_DURATION;
    state.paddleRotationUntil = state.paddleRotationStartedAt + BOSS_SKILL_DURATION;
  }
  if (state.bossSkill === 'icicle-volley' || state.bossSkill === 'falling-icicle') {
    state.bossNextIcicleAt = state.bossSkillActiveAt;
  }
  if (state.bossSkill === 'heavy-present') {
    scheduleBossBallTake(
      state,
      frameTime,
      0,
      SNOW_BREAKOUT_BASE_BALL_SPEED,
      Number.POSITIVE_INFINITY,
    );
  }
  if (shouldFadeBossCombatantsForSkill(state.bossSkill)) {
    fadeOutCombatants(state, frameTime);
  }
  if (
    (
      !canBossUseIcicleDuringSkill(state.bossSkill) ||
      previousSkill === 'icicle-volley' ||
      previousSkill === 'falling-icicle'
    ) &&
    state.roadProjectiles.some((projectile) => projectile.kind === 'icicle')
  ) {
    for (const projectile of state.roadProjectiles) {
      if (projectile.kind === 'icicle') startProjectileFade(projectile, frameTime);
    }
  }
  if (previousSkill === 'music') state.bossNotes = [];
  if (state.bossSkill !== 'heavy-present') state.fallingPresents = [];
}

function updateBossPhase(
  state: GameState,
  viewport: GameCanvasViewport,
  frameTime: number,
  deltaTime: number,
) {
  if (state.phase === 'boss-intro') {
    attachHeartBallToPaddle(state);
    if (state.bossAttackFadeUntil > 0 && frameTime >= state.bossAttackFadeUntil) {
      state.bossAttackFadeStartedAt = 0;
      state.bossAttackFadeUntil = 0;
    }
    const elapsed = frameTime - state.bossStartedAt;
    if (elapsed < CHARACTER_SPAWN_DURATION) return;
    const firstMessageEnd = CHARACTER_SPAWN_DURATION + BOSS_MESSAGE_DURATION;
    if (elapsed < firstMessageEnd) {
      state.bossMessage = state.hardMode ? 'また来たの？' : 'ここまで来てくれてありがとう！';
      return;
    }
    if (elapsed < firstMessageEnd + BOSS_ACTION_DELAY) {
      state.bossMessage = null;
      return;
    }
    state.bossMessage = state.hardMode ? 'じゃあめっちゃ本気出しちゃおっかな♪' : 'それじゃあ本番ね！';
    const fillElapsed = elapsed - firstMessageEnd - BOSS_ACTION_DELAY;
    state.bossDisplayedHp = Math.min(BOSS_MAX_HP, fillElapsed / BOSS_HP_FILL_DURATION * BOSS_MAX_HP);
    if (fillElapsed < BOSS_HP_FILL_DURATION + BOSS_ACTION_DELAY) return;
    state.phase = 'boss-block-spawn';
    state.bossPhase = 1;
    state.blockSpawnStartedAt = frameTime;
    state.audioEvents.push('star');
    state.blocks = createBossBlocks(state.hardMode ? HARD_BOSS_BLOCK_LAYOUTS[1] : BOSS_PHASE_ONE_BLOCK_LAYOUT);
    movePaddleBelowBlocks(state, frameTime);
    state.bossMessage = null;
    attachHeartBallToPaddle(state);
    return;
  }
  if (state.phase === 'boss-block-spawn') {
    attachHeartBallToPaddle(state);
    if (frameTime - state.blockSpawnStartedAt < BLOCK_SPAWN_EFFECT_DURATION) return;
    state.phase = 'boss-countdown';
    state.countdownUntil = frameTime + 3_000;
    return;
  }
  if (state.phase === 'boss-countdown') {
    attachHeartBallToPaddle(state);
    if (frameTime < state.countdownUntil) return;
    startBossPlaying(state, frameTime);
    return;
  }
  if (state.phase === 'boss-respawn-countdown') {
    attachHeartBallToPaddle(state);
    if (frameTime < state.countdownUntil) return;
    const pause = frameTime - state.roadPauseStartedAt;
    state.bossStartedAt += pause;
    state.bossPhaseStartedAt += pause;
    state.bossSkillStartedAt += pause;
    state.bossSkillActiveAt += pause;
    if (state.bossNextMagicAt > 0) state.bossNextMagicAt += pause;
    if (state.bossNextSnowflakeAt > 0) state.bossNextSnowflakeAt += pause;
    state.bossNextIcicleAt += pause;
    state.bossNextNoteAt += pause;
    if (state.bossBallTakeActiveAt > 0) state.bossBallTakeActiveAt += pause;
    if (state.bossBallTakeStartedAt > 0) state.bossBallTakeStartedAt += pause;
    if (state.bossBallThrowAt > 0) state.bossBallThrowAt += pause;
    if (state.bossBallHoldUntil > 0) state.bossBallHoldUntil += pause;
    shiftPausedCombatTimers(state, pause);
    state.phase = 'boss-playing';
    launchHeartBallAfterCountdown(state);
    return;
  }
  if (state.phase === 'boss-defeated') {
    attachHeartBallToPaddle(state);
    if (state.bossAttackFadeUntil > 0 && frameTime >= state.bossAttackFadeUntil) {
      state.bossNotes = [];
      state.fallingPresents = [];
      state.bossAttackFadeStartedAt = 0;
      state.bossAttackFadeUntil = 0;
      state.bossPresentFadeStartedAt = 0;
    }
    const defeatedElapsed = frameTime - state.bossPhaseStartedAt;
    if (
      state.bossDefeatMessageStep === 0 &&
      defeatedElapsed >= BOSS_DEFEAT_SECOND_DAMAGE_AT
    ) {
      state.bossDefeatMessageStep = 1;
      state.bossHitFlashUntil = frameTime + BOSS_DEFEAT_DAMAGE_DURATION;
    }
    if (defeatedElapsed < BOSS_DEFEAT_MESSAGE_AT) return;
    if (state.hardMode) {
      if (state.bossDefeatMessageStep < 2) {
        state.bossDefeatMessageStep = 2;
        state.bossMessage = '強すぎる〜！';
        state.bossMessageUntil = frameTime + BOSS_MESSAGE_DURATION;
        return;
      }
      if (frameTime < state.bossMessageUntil) return;
      if (state.bossDefeatMessageStep === 2) {
        state.bossDefeatMessageStep = 3;
        state.bossMessage = null;
        state.bossMessageUntil = frameTime + BOSS_DEFEAT_RETURN_DURATION;
        return;
      }
      if (state.bossDefeatMessageStep === 3) {
        state.bossDefeatMessageStep = 4;
        state.bossMessage = 'あなたならもっと色んな魔女とも戦えそう！';
        state.bossMessageUntil = frameTime + BOSS_MESSAGE_DURATION;
        return;
      }
      if (state.bossDefeatMessageStep === 4) {
        state.bossDefeatMessageStep = 5;
        state.bossMessage = 'じゃあねー';
        state.bossMessageUntil = frameTime + BOSS_MESSAGE_DURATION;
        return;
      }
      state.phase = 'boss-exit';
      state.bossPhaseStartedAt = frameTime;
      state.bossMessage = null;
      return;
    }
    if (state.bossDefeatMessageStep === 1) {
      state.bossDefeatMessageStep = 2;
      state.bossMessage = 'あなた強いのね〜';
      state.bossMessageUntil = frameTime + BOSS_MESSAGE_DURATION;
      return;
    }
    if (frameTime < state.bossMessageUntil) return;
    if (state.bossDefeatMessageStep === 2) {
      state.bossDefeatMessageStep = 3;
      state.bossMessage = null;
      state.bossMessageUntil = frameTime + BOSS_DEFEAT_RETURN_DURATION;
      return;
    }
    if (state.bossDefeatMessageStep === 3) {
      state.bossDefeatMessageStep = 4;
      state.bossMessage = '来年また遊びましょ！';
      state.bossMessageUntil = frameTime + BOSS_MESSAGE_DURATION;
      return;
    }
    state.phase = 'boss-exit';
    state.bossPhaseStartedAt = frameTime;
    state.bossMessage = null;
    return;
  }
  if (state.phase === 'boss-exit') {
    attachHeartBallToPaddle(state);
    if (frameTime - state.bossPhaseStartedAt >= TUTORIAL_THREE_CHARACTER_EXIT_DURATION) {
      state.phase = 'won';
      state.clearTimeMs = state.debugRun ? 0 : state.runElapsedMs;
    }
    return;
  }
  if (state.phase !== 'boss-playing') return;

  updateBossDesperationBlocks(state, viewport.width, frameTime, deltaTime);

  let holdingHeartBall = false;
  if (state.bossBallTakeActiveAt > 0) {
    holdingHeartBall = updateBossBallTake(state, frameTime);
  }

  if (state.bossAttackFadeUntil > 0 && frameTime >= state.bossAttackFadeUntil) {
    state.bossAttackFadeStartedAt = 0;
    state.bossAttackFadeUntil = 0;
  }

  if (state.bossBarrierActive && state.blocks.every((block) => !block.alive)) {
    state.audioEvents.push('specialAttack');
    state.bossBarrierActive = false;
    if (state.hardMode) {
      state.bossPhaseThreeOpeningStage = 3;
      state.hardPhaseThreeSequence = 2;
      fadeOutCombatants(state, frameTime);
      state.bossLasers = [];
      state.bossSnowCrystals = [];
      state.bossNotes = [];
      state.fallingPresents = [];
      state.bossPresentFadeStartedAt = 0;
      state.bossSkill = 'none';
      startNextBossSkill(state, frameTime);
      const { ballReturnAt, laserStartAt } = getHardBarrierBreakSchedule(
        frameTime, BOSS_MESSAGE_DURATION, BOSS_ACTION_DELAY,
      );
      scheduleBossBallTake(state, frameTime, 0, SNOW_BREAKOUT_BASE_BALL_SPEED, ballReturnAt);
      state.bossSkillActiveAt = laserStartAt;
      state.bossSkillStartedAt = state.bossSkillActiveAt;
      scheduleBossRangedAttacks(state, state.bossSkillActiveAt);
    } else {
    state.bossAttackFadeStartedAt = frameTime;
    state.bossAttackFadeUntil = frameTime + BOSS_PRESENT_FADE_DURATION;
    for (const projectile of state.roadProjectiles) startProjectileFade(projectile, frameTime);
    state.bossNotes = [];
    state.paddleRotationUntil = frameTime;
    state.bossPhaseThreeOpeningStage = 2;
    state.bossSkill = 'barrier-break';
    state.bossMessage = '本気で行くよー！';
    state.bossMessageUntil = frameTime + BOSS_MESSAGE_DURATION;
    state.bossSkillActiveAt = frameTime + BOSS_MESSAGE_DURATION + BOSS_ACTION_DELAY;
    state.bossSkillStartedAt = state.bossSkillActiveAt;
    }
  }
  const skillElapsed = frameTime - state.bossSkillStartedAt;
  const skillDurationComplete = state.hardMode && isHardFallingSkill(state.bossSkill)
    ? canFinishHardFallingIcicleAttack(
      skillElapsed,
      state.roadProjectiles.filter((projectile) => projectile.fromHardFallingAttack).length,
    )
    : skillElapsed >= getBossSkillDuration(state.bossSkill, state.hardMode);
  if (
    state.bossSkill !== 'none' &&
    (skillDurationComplete
      || (state.hardMode && isHardPresentSkill(state.bossSkill) && state.bossPresentFadeStartedAt > 0))
  ) {
    if (isHardPresentSkill(state.bossSkill) || (!state.hardMode && state.bossSkill === 'heavy-present')) {
      if (state.bossPresentFadeStartedAt === 0) {
        state.bossPresentFadeStartedAt = frameTime;
      } else if (frameTime - state.bossPresentFadeStartedAt >= BOSS_PRESENT_FADE_DURATION) {
        state.fallingPresents = [];
        state.bossPresentFadeStartedAt = 0;
        startNextBossSkill(state, frameTime);
      }
    } else {
      startNextBossSkill(state, frameTime);
    }
  }
  const bossSkillActive = frameTime >= state.bossSkillActiveAt;
  if (shouldRestoreBossDanceRotation(
    state.bossSkill,
    frameTime,
    state.bossSkillActiveAt,
    state.paddleRotationStartedAt,
    state.paddleRotationUntil,
    BOSS_SKILL_DURATION,
  )) {
    state.paddleRotationStartedAt = state.bossSkillActiveAt + BOSS_DANCE_WAVE_DURATION;
    state.paddleRotationUntil = state.paddleRotationStartedAt + BOSS_SKILL_DURATION;
  }
  if (bossSkillActive && state.bossSkill === 'dance') {
    for (const projectile of state.roadProjectiles) {
      if (projectile.kind === 'icicle') startProjectileFade(projectile, frameTime);
    }
  }
  if (state.hardMode && bossSkillActive && isHardPresentSkill(state.bossSkill) && state.bossPresentFadeStartedAt === 0) {
    if (frameTime >= state.bossNextPresentAt && state.bossPresentCount < HARD_PRESENT_MAX_COUNT) {
      const present = createFallingPresents(state, frameTime)[0];
      present.y = getBossPresentSpawnY(getCharacterRect(state, frameTime));
      const launchVelocity = getHardPresentLaunchVelocity(Math.random(), Math.random());
      present.velocityX = launchVelocity.x;
      present.velocityY = launchVelocity.y;
      present.blue = state.bossPhase === 3 && isHardBluePresent(Math.random());
      present.hasHitWall = true;
      state.audioEvents.push('specialAttack');
      state.fallingPresents.push(present);
      state.bossPresentCount += 1;
      state.bossNextPresentAt += HARD_PRESENT_INTERVAL;
    }
    updateBossPresents(state, viewport, frameTime, deltaTime);
  }
  if (state.hardMode && bossSkillActive && (
    state.bossSkill === 'laser' || state.bossSkill === 'laser-flank'
    || state.bossSkill === 'anger-cross' || state.bossSkill === 'anger-center'
  )) {
    const stepAt = state.bossSkillActiveAt + state.bossLaserStep * (state.bossSkill === 'anger-cross'
      ? HARD_ANGER_LASER_WAVE_INTERVAL : HARD_LASER_WAVE_INTERVAL);
    const stepCount = state.bossSkill === 'anger-cross' ? 2
      : state.bossSkill === 'anger-center' ? 1
        : state.bossSkill === 'laser-flank' ? 4 : 5;
    if (state.bossLaserStep < stepCount && frameTime >= stepAt) {
      launchHardLasers(state, frameTime, viewport.width, viewport.height);
    }
  }
  if (state.hardMode) updateHardLasers(state, frameTime);
  if (state.hardMode) updateHardSnowCrystals(state, frameTime, viewport);
  if (
    bossSkillActive &&
    (!state.hardMode && (state.bossSkill === 'present' || state.bossSkill === 'heavy-present')) &&
    state.fallingPresents.length === 0 &&
    state.bossPresentFadeStartedAt === 0
  ) {
    const heavy = state.bossSkill === 'heavy-present';
    createBossPresents(state, frameTime, heavy);
    if (shouldThrowHeldBallWhenPresentStarts(state.bossSkill)) {
      throwBossHeldBall(state, frameTime);
      holdingHeartBall = false;
    }
  }
  if (
    bossSkillActive &&
    state.bossPresentFadeStartedAt === 0 &&
    (!state.hardMode && (state.bossSkill === 'present' || state.bossSkill === 'heavy-present'))
  ) {
    updateBossPresents(state, viewport, frameTime, deltaTime);
  }
  if (
    bossSkillActive &&
    state.bossSkill === 'icicle-volley' &&
    frameTime >= state.bossNextIcicleAt
  ) {
    launchBossIcicleVolley(state, frameTime);
    state.bossNextIcicleAt = frameTime + BOSS_VOLLEY_INTERVAL;
  }
  if (
    bossSkillActive &&
    (state.bossSkill === 'falling-icicle' || (state.hardMode && isHardFallingSkill(state.bossSkill))) &&
    (!state.hardMode || frameTime - state.bossSkillActiveAt < BOSS_SKILL_DURATION) &&
    frameTime >= state.bossNextIcicleAt
  ) {
    state.audioEvents.push('specialAttack');
    state.roadProjectiles.push({
      kind: 'icicle',
      x: 35 + Math.random() * (viewport.width - 70),
      y: state.hardMode ? HARD_FALLING_ICICLE_SPAWN_Y : -50,
      velocityX: 0,
      velocityY: state.hardMode ? getHardFallingIcicleAttackSpeed(0) : 210,
      rotation: 0,
      friendly: false,
      paddleContactLocked: false,
      bossContactDamageUntil: 0,
      fallingStartedAt: state.hardMode ? frameTime : undefined,
      fromHardFallingAttack: state.hardMode,
    });
    state.bossNextIcicleAt = frameTime + BOSS_FALLING_ICICLE_INTERVAL;
  }
  if (bossSkillActive && canBossEmitNote(state.hardMode, state.bossPhase, state.bossSkill)
    && (state.bossSkill !== 'music-present' || state.bossPresentFadeStartedAt === 0)
    && frameTime >= state.bossNextNoteAt) {
    const boss = getCharacterRect(state, frameTime);
    state.audioEvents.push('specialAttack');
    state.bossNotes.push({
      x: boss.x + boss.width / 2,
      y: boss.y + boss.height / 2,
      angle: Math.PI * (0.28 + Math.random() * 0.44),
      clockwise: Math.random() < 0.5,
      spawnedAt: frameTime,
    });
    state.bossNextNoteAt = frameTime + BOSS_NOTE_SPAWN_INTERVAL;
  }
  state.bossNotes = state.bossNotes.filter((note) => {
    const age = (frameTime - note.spawnedAt) / 1_000;
    const boss = getCharacterRect(state, frameTime);
    const position = getBossNotePosition(
      boss.x + boss.width / 2,
      boss.y + boss.height / 2,
      note.angle,
      note.clockwise,
      age * 1_000,
    );
    note.x = position.x;
    note.y = position.y;
    if (circleIntersectsRect(note.x, note.y, 24, { x: state.paddleX, y: state.paddleY, width: PADDLE_WIDTH, height: PADDLE_HEIGHT })) {
      state.paddleStunnedUntil = Math.max(
        state.paddleStunnedUntil,
        frameTime + BOSS_MUSIC_STUN_DURATION,
      );
      return false;
    }
    return position.radius < 900
      && note.x > -120
      && note.x < viewport.width + 120
      && note.y < viewport.height + 120;
  });

  const magicDue = state.bossNextMagicAt > 0 && frameTime >= state.bossNextMagicAt;
  const snowflakeDue = state.bossNextSnowflakeAt > 0
    && frameTime >= state.bossNextSnowflakeAt
    && canBossFireSnowflake(state.hardMode, state.bossPhase, state.bossSkill);
  if (
    (magicDue || snowflakeDue)
    && state.bossPresentFadeStartedAt === 0
    && canBossFireRangedAttack(
      state.bossPhase,
      state.bossSkill,
      frameTime,
      state.bossSkillActiveAt,
      state.bossMessageUntil,
      getBossSkillDuration(state.bossSkill, state.hardMode),
    )
  ) {
    const boss = getCharacterRect(state, frameTime);
    const x = boss.x + boss.width / 2;
    const y = boss.y + boss.height * 0.72;
    const targetX = state.paddleX + PADDLE_WIDTH / 2;
    const targetY = state.paddleY + PADDLE_HEIGHT / 2;
    const shot = magicDue ? 'magic' : 'snowflake';
    state.audioEvents.push(shot === 'magic' ? 'magicShot' : 'specialAttack');
    const velocities = shot === 'snowflake'
      ? [getAimedSnowflakeVelocity(targetX - x, targetY - y)]
      : getBossMagicVolleyVelocities(targetX - x, targetY - y);
    for (const velocity of velocities) {
      state.roadProjectiles.push({
        kind: shot,
        x,
        y,
        velocityX: velocity.x,
        velocityY: velocity.y,
        rotation: 0,
        friendly: false,
        paddleContactLocked: false,
        bossContactDamageUntil: 0,
      });
    }
    if (magicDue) state.bossNextMagicAt = frameTime + BOSS_MAGIC_VOLLEY_INTERVAL;
    else state.bossNextSnowflakeAt = frameTime + BOSS_SNOWFLAKE_INTERVAL;
  }

  const hasGap = state.blocks.some((block) => !block.alive);
  const canUseIcicle = canBossUseIcicleDuringSkill(state.bossSkill);
  if (
    canUseIcicle &&
    state.bossPhase === 1 &&
    !state.hardMode && hasGap &&
    frameTime >= state.bossNextIcicleAt
  ) {
    state.audioEvents.push('specialAttack');
    state.roadProjectiles.push({ kind: 'icicle', x: 35 + Math.random() * (viewport.width - 70), y: -50, velocityX: 0, velocityY: 210, rotation: 0, friendly: false, paddleContactLocked: false, bossContactDamageUntil: 0 });
    state.bossNextIcicleAt = frameTime + BOSS_ICICLE_INTERVAL;
  }

  updateRoadProjectiles(state, viewport, frameTime, deltaTime);
  if (!holdingHeartBall && state.bossBallTakeActiveAt > 0) {
    holdingHeartBall = updateBossBallTake(state, frameTime);
  }
  if (!holdingHeartBall) {
    for (let step = 0; step < 2 && state.phase === 'boss-playing'; step += 1) {
      updateBall(state, viewport, frameTime, deltaTime / 2);
    }
  }
  if (holdingHeartBall) return;
  if (!shouldApplyBossLaunchedBallCollision(state.bossLaunchedBall)) return;
  for (const enemy of state.roadEnemies) {
    if (enemy.gone || enemy.defeatedAt !== null) continue;
    const rect = getRoadEnemyRect(enemy, frameTime);
    const collision = getCircleRectCollision(state.ball, BALL_RADIUS, rect);
    if (!collision) continue;
    hitRoadEnemyWithHeartBall(state, enemy, rect, collision, frameTime);
    break;
  }
}

function reflectRapidBossHitBall(state: GameState) {
  state.audioEvents.push('specialAttack');
  const reflected = getBossDownwardReflectionVelocity(
    Math.random(),
    Math.random(),
    SNOW_BREAKOUT_RAPID_REFLECTION_SPEED,
  );
  setBossOwnedBall(state, reflected.x, reflected.y, 'rapid');
  state.bossHitsSincePaddleReturn = 0;
  state.bossLastHeartHitAt = 0;
  state.paddleContactLocked = false;
  state.piercedRects = [];
}

function updateBall(state: GameState, viewport: GameCanvasViewport, frameTime: number, deltaTime: number) {
  const ball = state.ball;
  ball.x += ball.velocityX * deltaTime;
  ball.y += ball.velocityY * deltaTime;

  if (ball.x - BALL_RADIUS < 0) {
    ball.x = BALL_RADIUS;
    ball.velocityX = Math.abs(ball.velocityX);
    state.audioEvents.push('bounce');
  } else if (ball.x + BALL_RADIUS > viewport.width) {
    ball.x = viewport.width - BALL_RADIUS;
    ball.velocityX = -Math.abs(ball.velocityX);
    state.audioEvents.push('bounce');
  }

  if (ball.y - BALL_RADIUS < FIELD_TOP) {
    ball.y = FIELD_TOP + BALL_RADIUS;
    ball.velocityY = Math.abs(ball.velocityY);
    state.audioEvents.push('bounce');
  }

  const paddleRect = getPaddleRect(state);
  const bossOwnedPaddleLocked = state.bossLaunchedBall &&
    ball.y < state.bossBallPaddleUnlockY;
  const paddleRotation = getPaddleRotation(state, frameTime);
  const currentPaddleCollision = bossOwnedPaddleLocked
    ? null
    : getRotatedPaddleCollision(
      state,
      frameTime,
      ball.x,
      ball.y,
      BALL_RADIUS,
      ball.velocityX,
      ball.velocityY,
    );
  let sweptPaddleCollision: {
    collision: NonNullable<ReturnType<typeof getSweptHorizontalCapsuleCollision>>;
    velocityX: number;
    velocityY: number;
  } | null = null;
  if (!state.paddleContactLocked && !bossOwnedPaddleLocked && paddleRotation === 0) {
    for (const sweep of state.paddleSweeps) {
      const collision = getSweptHorizontalCapsuleCollision(
        ball.x,
        ball.y,
        BALL_RADIUS,
        {
          x: sweep.fromX + (PADDLE_WIDTH - paddleRect.width) / 2,
          y: sweep.fromY,
          width: paddleRect.width,
          height: PADDLE_HEIGHT,
        },
        sweep.toX + (PADDLE_WIDTH - paddleRect.width) / 2,
        sweep.toY,
        ball.velocityX,
        ball.velocityY,
      );
      if (collision) {
        sweptPaddleCollision = {
          collision,
          velocityX: sweep.velocityX,
          velocityY: sweep.velocityY,
        };
        break;
      }
    }
  }
  state.paddleSweeps = [];

  const paddleCollision = sweptPaddleCollision?.collision ?? currentPaddleCollision;
  if (!paddleCollision) {
    state.paddleContactLocked = false;
  } else if (!state.paddleContactLocked) {
    const paddleVelocityX = sweptPaddleCollision?.velocityX ?? (
      frameTime <= state.paddleMotionUntil ? state.paddleVelocityX : 0
    );
    const paddleVelocityY = sweptPaddleCollision?.velocityY ?? (
      frameTime <= state.paddleMotionUntil ? state.paddleVelocityY : 0
    );
    const collisionPaddleX = sweptPaddleCollision?.collision.paddleX ?? state.paddleX;
    const collisionPaddleY = sweptPaddleCollision?.collision.paddleY ?? paddleRect.y;
    const reflectedVelocity = resolvePaddleReturnVelocity({
      ballVelocityX: ball.velocityX,
      ballVelocityY: ball.velocityY,
      paddleVelocityX,
      paddleVelocityY,
      normalX: paddleCollision.normalX,
      normalY: paddleCollision.normalY,
      centerHit: isPaddleGoldenHit(
        currentPaddleCollision?.localX ?? ball.x,
        currentPaddleCollision?.localY ?? ball.y,
        {
          x: collisionPaddleX,
          y: collisionPaddleY,
          width: paddleRect.width,
          height: paddleRect.height,
        },
      ),
      backsideHit: paddleRotation === 0 &&
        (currentPaddleCollision?.localY ?? ball.y) >= collisionPaddleY + paddleRect.height / 2,
    });

    if (reflectedVelocity) {
      const wasBossLaunched = state.bossLaunchedBall;
      ball.x += paddleCollision.normalX * (paddleCollision.penetration + 0.5);
      ball.y += paddleCollision.normalY * (paddleCollision.penetration + 0.5);
      ball.velocityX = reflectedVelocity.x;
      ball.velocityY = forceUpwardPaddleReturnY(reflectedVelocity.y, true);
      if (wasBossLaunched) {
        normalizeBallSpeed(
          ball,
          getBallSpeedAfterPaddleReturn(
            true,
            Math.hypot(ball.velocityX, ball.velocityY),
          ),
        );
      } else {
        clampBallSpeed(ball);
      }

      state.audioEvents.push('bounce');
      if (reflectedVelocity.golden) {
        state.audioEvents.push('powerup');
        ball.golden = true;
        ball.goldenUntil = frameTime + GOLDEN_DURATION;
        state.paddleGlintUntil = frameTime + 360;
      }

      awardScore(
        state,
        SNOW_BREAKOUT_SCORE.paddleReturn,
        ball.x,
        ball.y,
        frameTime,
      );
      clearBossOwnedBall(state);
      state.paddleContactLocked = true;
    }
  }

  if (!ball.counterattack && shouldApplyBossLaunchedBallCollision(state.bossLaunchedBall)) {
    const collidableBlocks = state.phase === 'road-playing' ? [] : getCombatBlocks(state);
    for (const block of collidableBlocks) {
      if (!block.alive) continue;
      const collision = getCircleRectCollision(ball, BALL_RADIUS, block);
      if (!collision) continue;
      state.audioEvents.push('hit');

      if (block.kind === 'star' && ball.golden) {
        damageBlock(state, block, getSnowBreakoutDamage('star', true), frameTime, true);
        separateAndBounce(ball, block, collision);
        break;
      }
      if (block.kind === 'star') {
        state.starReflectUntil = frameTime + 260;
        state.starReflectX = ball.x;
        state.starReflectY = ball.y;
      }
      const damage = getSnowBreakoutDamage(block.kind, ball.golden);
      if (damage > 0) {
        const destroyed = damageBlock(state, block, damage, frameTime);
        if (destroyed && ball.golden) {
          state.piercedRects.push({ x: block.x, y: block.y, width: block.width, height: block.height });
          continue;
        }
      }

      separateAndBounce(ball, block, collision);
      break;
    }
  }

  const bossRect = getCharacterRect(state, frameTime);
  if (
    state.phase === 'boss-playing' &&
    ball.bossContactDamageUntil > 0 &&
    !isBallInBossContactDamageZone(ball.x, ball.y, BALL_RADIUS, bossRect)
  ) {
    ball.bossContactDamageUntil = 0;
  }
  if (state.phase === 'tutorial-one-playing' && isTutorialOneComplete(state.blocks)) {
    completeTutorialOne(state, frameTime, TUTORIAL_ONE_CLEAR_MESSAGE, false);
    return;
  }

  const bossCollision = state.phase === 'tutorial-one-playing' &&
    shouldApplyBossLaunchedBallCollision(state.bossLaunchedBall)
    ? getCircleRectCollision(ball, BALL_RADIUS, bossRect)
    : null;
  if (bossCollision) {
    const returned = getTutorialOneBossReturnVelocity(ball.velocityX, ball.velocityY);
    ball.x += bossCollision.normalX * (bossCollision.penetration + 0.5);
    ball.y += bossCollision.normalY * (bossCollision.penetration + 0.5);
    setBossOwnedBall(state, returned.x, returned.y, 'normal');
    state.audioEvents.push('hit');
    state.bossHitFlashUntil = frameTime + 320;
    state.tutorialBossHits += 1;
    const reaction = getTutorialOneBossReaction(state.tutorialBossHits);
    if (reaction?.completesTutorial) {
      completeTutorialOne(state, frameTime, reaction.message, true);
      return;
    }
    if (reaction) {
      state.tutorialMessage = reaction.message;
      state.tutorialMessageUntil = frameTime + TUTORIAL_RESULT_MESSAGE_DURATION;
    }
  }

  if (
    state.phase === 'boss-playing' &&
    shouldApplyBossLaunchedBallCollision(state.bossLaunchedBall)
  ) {
    if (state.bossBarrierActive) {
      const barrierRect = { x: 0, y: BOSS_BARRIER_Y, width: viewport.width, height: BOSS_BARRIER_HEIGHT };
      if (shouldForceBallBelowBarrier(ball.y, BALL_RADIUS, barrierRect.y, barrierRect.height)) {
        const returned = getTutorialOneBossReturnVelocity(ball.velocityX, ball.velocityY);
        ball.y = barrierRect.y + barrierRect.height + BALL_RADIUS + 1;
        state.audioEvents.push('bounce');
        setBossOwnedBall(state, returned.x, returned.y, 'normal');
      }
    } else {
      const collision = getCircleRectCollision(ball, BALL_RADIUS, bossRect);
      if (collision) {
        separateAndBounce(ball, bossRect, collision);
        const damageAllowed = canApplyBossContactDamage(
          frameTime,
          ball.bossContactDamageUntil,
        );
        const phaseBeforeDamage = state.bossPhase;
        if (damageAllowed) {
          ball.bossContactDamageUntil = frameTime + BOSS_CONTACT_DAMAGE_COOLDOWN;
          damageBoss(state, getBossDamage(ball.golden ? 'golden' : 'heart'), frameTime);
        }
        if (state.phase === 'boss-playing') {
          const returned = getBossDownwardReflectionVelocity(
            Math.random(),
            Math.random(),
            SNOW_BREAKOUT_BASE_BALL_SPEED,
          );
          setBossOwnedBall(state, returned.x, returned.y, 'normal');
        }
        if (
          damageAllowed &&
          state.phase === 'boss-playing' &&
          state.bossPhase === phaseBeforeDamage &&
          state.bossBallTakeActiveAt === 0
        ) {
          state.bossHitsSincePaddleReturn = getConsecutiveBossHitCount(
            state.bossHitsSincePaddleReturn,
            state.bossLastHeartHitAt,
            frameTime,
            BOSS_RAPID_HIT_INTERVAL,
          );
          state.bossLastHeartHitAt = frameTime;
          if (state.bossHitsSincePaddleReturn >= BOSS_RAPID_HIT_COUNT) {
            reflectRapidBossHitBall(state);
          }
        }
      }
    }
  }

  state.piercedRects = state.piercedRects.filter((rect) =>
    circleIntersectsRect(ball.x, ball.y, BALL_RADIUS, rect),
  );
  const overlapsBoss = circleIntersectsRect(ball.x, ball.y, BALL_RADIUS, bossRect);
  if (ball.golden && !shouldKeepGoldenBall(frameTime, ball.goldenUntil, state.piercedRects.length > 0 || overlapsBoss)) {
    ball.golden = false;
  }

  if (ball.y - BALL_RADIUS > viewport.height) loseBall(state, frameTime);
}

function updateGame(state: GameState, viewport: GameCanvasViewport, frameTime: number) {
  if (!state.initialized) {
    state.initialized = true;
    state.lastFrameTime = frameTime;
  }

  const elapsedFrameTime = Math.max(0, frameTime - state.lastFrameTime);
  const deltaTime = Math.min(0.034, elapsedFrameTime / 1_000);
  state.lastFrameTime = frameTime;
  if (
    state.phase !== 'ready' &&
    state.phase !== 'control-select' &&
    state.phase !== 'won' &&
    state.phase !== 'lost'
  ) {
    state.runElapsedMs += elapsedFrameTime;
  }
  const respawnPaused = isRespawnCountdown(state);
  const combatFrameTime = respawnPaused ? state.roadPauseStartedAt : frameTime;
  state.scorePopups = state.scorePopups.filter(
    (popup) => combatFrameTime - popup.createdAt < popup.duration,
  );
  removeCompletedCombatantFades(
    state,
    combatFrameTime,
  );
  const phasePaddleReturning = state.phasePaddleReturnStartedAt > 0;
  if (!respawnPaused) {
    state.elapsed += deltaTime;
    updateSnow(state, viewport.width, viewport.height, deltaTime);
    updatePhasePaddleReturn(state, frameTime);
  }
  if (
    canControlPaddleWithPointer(state.phase) &&
    !phasePaddleReturning &&
    state.controlMethod === 'follow' &&
    state.mouseTargetX !== null &&
    state.mouseTargetY !== null
  ) {
    if (frameTime >= state.paddleFrozenUntil) state.paddleResumePending = false;
    followPointer(
      state,
      { x: state.mouseTargetX, y: state.mouseTargetY },
      viewport.width,
      viewport.height,
      frameTime,
      true,
    );
  }
  if (
    canControlPaddleWithPointer(state.phase) &&
    !phasePaddleReturning &&
    state.controlMethod === 'point' &&
    state.mouseTargetX !== null &&
    state.mouseTargetY !== null
  ) {
    movePaddleToPointTarget(
      state,
      { x: state.mouseTargetX, y: state.mouseTargetY },
      viewport.width,
      viewport.height,
      frameTime,
    );
  }
  if (state.controlMethod === 'relative' &&
    canControlPaddleWithPointer(state.phase) && !phasePaddleReturning &&
    frameTime >= state.paddleFrozenUntil &&
    state.paddleResumePending &&
    state.mouseInside &&
    state.mouseTargetX !== null &&
    state.mouseTargetY !== null
  ) {
    state.paddleResumePending = false;
    followPointer(
      state,
      { x: state.mouseTargetX, y: state.mouseTargetY },
      viewport.width,
      viewport.height,
      frameTime,
      false,
    );
  } else if (state.controlMethod === 'relative' &&
    canControlPaddleWithPointer(state.phase) && !phasePaddleReturning &&
    frameTime < state.paddleSlowedUntil &&
    state.mouseInside &&
    state.mouseTargetX !== null &&
    state.mouseTargetY !== null
  ) {
    followPointer(
      state,
      { x: state.mouseTargetX, y: state.mouseTargetY },
      viewport.width,
      viewport.height,
      frameTime,
      true,
    );
  }

  if (state.phase === 'ready') {
    state.paddleSweeps = [];
    state.paddleContactLocked = false;
    state.ball.x = state.paddleX + PADDLE_WIDTH / 2;
    state.ball.y = state.paddleY - BALL_RADIUS - 5;
    return;
  }

  if (state.phase === 'control-select') {
    state.paddleSweeps = [];
    state.paddleContactLocked = false;
    state.ball.x = state.paddleX + PADDLE_WIDTH / 2;
    state.ball.y = state.paddleY - BALL_RADIUS - 5;
    return;
  }

  if (state.phase === 'tutorial-one-character-spawn') {
    state.paddleSweeps = [];
    state.paddleContactLocked = false;
    state.ball.x = state.paddleX + PADDLE_WIDTH / 2;
    state.ball.y = state.paddleY - BALL_RADIUS - 5;
    if (frameTime - state.characterSpawnStartedAt >= CHARACTER_SPAWN_DURATION) {
      state.phase = 'tutorial-one-dialogue';
      state.dialogueStartedAt = frameTime;
    }
    return;
  }

  if (state.phase === 'tutorial-one-dialogue') {
    state.paddleSweeps = [];
    state.paddleContactLocked = false;
    state.ball.x = state.paddleX + PADDLE_WIDTH / 2;
    state.ball.y = state.paddleY - BALL_RADIUS - 5;
    if (getTutorialOneDialogue(frameTime - state.dialogueStartedAt).complete) {
      state.phase = 'tutorial-one-block-spawn';
      state.blockSpawnStartedAt = frameTime;
      state.audioEvents.push('star');
    }
    return;
  }

  if (state.phase === 'tutorial-one-block-spawn') {
    state.paddleSweeps = [];
    state.paddleContactLocked = false;
    state.ball.x = state.paddleX + PADDLE_WIDTH / 2;
    state.ball.y = state.paddleY - BALL_RADIUS - 5;
    if (frameTime - state.blockSpawnStartedAt >= BLOCK_SPAWN_EFFECT_DURATION) {
      state.blocks = createTutorialOneBlocks();
      state.phase = 'tutorial-one-countdown';
      state.countdownUntil = frameTime + 3_000;
    }
    return;
  }

  if (state.phase === 'tutorial-one-countdown') {
    state.paddleSweeps = [];
    state.paddleContactLocked = false;
    state.ball.x = state.paddleX + PADDLE_WIDTH / 2;
    state.ball.y = state.paddleY - BALL_RADIUS - 5;
    if (frameTime >= state.countdownUntil) {
      state.phase = 'tutorial-one-playing';
      launchHeartBallAfterCountdown(state);
    }
    return;
  }

  if (state.phase === 'tutorial-one-complete') {
    if (frameTime >= state.tutorialMessageUntil) {
      startTutorialTwo(state, frameTime);
    }
    return;
  }

  if (state.phase === 'tutorial-two-intro' || state.phase === 'tutorial-two-playing') {
    updateTutorialTwo(state, viewport, frameTime, deltaTime);
    state.paddleSweeps = [];
    return;
  }

  if (state.phase.startsWith('tutorial-three-') || state.phase === 'tutorial-complete') {
    updateTutorialThree(state, viewport, frameTime, deltaTime);
    state.paddleSweeps = [];
    return;
  }

  if (state.phase.startsWith('road-')) {
    updateRoadPhase(state, viewport, frameTime, deltaTime);
    state.paddleSweeps = [];
    return;
  }

  if (state.phase.startsWith('boss-')) {
    updateBossPhase(state, viewport, frameTime, deltaTime);
    state.paddleSweeps = [];
    return;
  }

  if (state.phase !== 'tutorial-one-playing') return;
  const steps = 2;
  for (let step = 0; step < steps && state.phase === 'tutorial-one-playing'; step += 1) {
    updateBall(state, viewport, frameTime, deltaTime / steps);
  }
}

function drawBackground(context: CanvasRenderingContext2D, state: GameState, viewport: GameCanvasViewport) {
  const gradient = context.createLinearGradient(0, 0, 0, viewport.height);
  gradient.addColorStop(0, '#181941');
  gradient.addColorStop(0.5, '#29295f');
  gradient.addColorStop(1, '#4a3f7c');
  context.fillStyle = gradient;
  context.fillRect(0, 0, viewport.width, viewport.height);

  context.fillStyle = 'rgba(255, 255, 255, 0.84)';
  for (const snowflake of state.snowflakes) {
    context.beginPath();
    context.arc(snowflake.x, snowflake.y, snowflake.radius, 0, Math.PI * 2);
    context.fill();
  }
}

function drawCharacter(
  context: CanvasRenderingContext2D,
  state: GameState,
  assets: GameAssets,
  frameTime: number,
) {
  if (state.phase === 'ready' || state.phase === 'won') return;
  const boss = getCharacterRect(state, frameTime);
  const spawnAlpha = getEaseOutCubicProgress(
    (frameTime - state.characterSpawnStartedAt) / CHARACTER_SPAWN_DURATION,
  );
  const isExiting = state.phase === 'tutorial-three-character-exit' || state.phase === 'boss-exit';
  const exitStartedAt = state.phase === 'boss-exit' ? state.bossPhaseStartedAt : state.tutorialThreePhaseStartedAt;
  const exitProgress = isExiting
    ? getEaseInCubicProgress(
      (frameTime - exitStartedAt) / TUTORIAL_THREE_CHARACTER_EXIT_DURATION,
    )
    : state.phase === 'tutorial-complete' ? 1 : 0;
  const exitAlpha = isExiting
    ? 1 - exitProgress
    : state.phase === 'tutorial-complete' ? 0 : 1;
  const takingDamage = frameTime < state.bossHitFlashUntil;
  const characterImage = takingDamage || (state.phase === 'boss-defeated' && state.bossDefeatMessageStep <= 3)
    ? assets.characterDamage ?? assets.character
    : assets.character;
  const shakeX = takingDamage ? Math.sin((state.bossHitFlashUntil - frameTime) / 18 * Math.PI) * 7 : 0;
  const blinkAlpha = takingDamage && Math.floor(frameTime / 55) % 2 === 0 ? 0.25 : 1;
  const defeatTilt = state.phase === 'boss-defeated' && state.bossDefeatMessageStep === 3
    ? getBossDefeatReturnTiltRadians(
      frameTime - (state.bossMessageUntil - BOSS_DEFEAT_RETURN_DURATION),
      BOSS_DEFEAT_RETURN_DURATION,
      BOSS_DEFEAT_TILT_RADIANS,
    )
    : state.phase === 'boss-defeated' && state.bossDefeatMessageStep >= 4
    ? 0
    : state.phase === 'boss-defeated'
    ? getBossDefeatTiltRadians(
      frameTime - state.bossPhaseStartedAt,
      BOSS_DEFEAT_TILT_START_AT,
      BOSS_DEFEAT_TILT_DURATION,
      BOSS_DEFEAT_TILT_RADIANS,
    )
    : 0;
  context.save();
  context.globalAlpha = spawnAlpha * exitAlpha * blinkAlpha;
  context.translate(boss.x + boss.width / 2, boss.y + boss.height * 0.9);
  context.rotate(defeatTilt);
  drawAsset(
    context,
    characterImage,
    -boss.width / 2 + shakeX,
    -boss.height * 0.9,
    boss.width,
    boss.height,
    'rgba(91, 66, 142, 0.88)',
  );
  context.restore();
}

function drawTutorialEnemies(
  context: CanvasRenderingContext2D,
  state: GameState,
  assets: GameAssets,
  frameTime: number,
) {
  for (const enemy of state.tutorialEnemies) {
    if (enemy.gone) continue;
    const rect = getTutorialEnemyRect(enemy, frameTime);
    const spawnAlpha = Math.min(
      1,
      Math.max(0, (frameTime - enemy.spawnStartedAt) / TUTORIAL_TWO_ENEMY_SPAWN_DURATION),
    );
    const deathAlpha = enemy.dyingStartedAt === null
      ? 1
      : 1 - Math.min(1, (frameTime - enemy.dyingStartedAt) / TUTORIAL_TWO_ENEMY_DEATH_DURATION);
    context.save();
    context.globalAlpha = spawnAlpha * deathAlpha;
    drawAsset(
      context,
      assets.enemyGingerbread,
      rect.x,
      rect.y,
      rect.width,
      rect.height,
      '#c8733e',
    );
    context.restore();
  }
}

function drawRoadEnemies(
  context: CanvasRenderingContext2D,
  state: GameState,
  assets: GameAssets,
  frameTime: number,
) {
  const visualFrameTime = state.phase === 'road-respawn-countdown'
    ? state.roadPauseStartedAt
    : frameTime;
  for (const enemy of state.roadEnemies) {
    if (enemy.gone) continue;
    const rect = getRoadEnemyRect(enemy, visualFrameTime);
    const age = Math.max(0, visualFrameTime - enemy.spawnedAt);
    const naturalAlpha = age <= ROAD_ENEMY_LIFETIME - ROAD_ENEMY_FADE_DURATION
      ? 1
      : 1 - Math.min(
        1,
        (age - (ROAD_ENEMY_LIFETIME - ROAD_ENEMY_FADE_DURATION)) / ROAD_ENEMY_FADE_DURATION,
      );
    const defeatAlpha = enemy.defeatedAt === null
      ? 1
      : 1 - Math.min(1, (visualFrameTime - enemy.defeatedAt) / ROAD_DEFEAT_FADE_DURATION);
    const takingDamage = visualFrameTime < enemy.hitFlashUntil;
    const shakeX = takingDamage
      ? Math.sin((enemy.hitFlashUntil - visualFrameTime) / 18 * Math.PI) * 6
      : 0;
    const blinkAlpha = takingDamage && Math.floor(visualFrameTime / 55) % 2 === 0 ? 0.25 : 1;
    context.save();
    context.globalAlpha = naturalAlpha * defeatAlpha * blinkAlpha;
    drawAsset(
      context,
      enemy.kind === 'stocking' ? assets.enemyStocking : assets.enemyGingerbread,
      rect.x + shakeX,
      rect.y,
      rect.width,
      rect.height,
      enemy.kind === 'stocking' ? '#b63c62' : '#c8733e',
    );
    context.restore();

    if (
      enemy.telegraphStartedAt === null ||
      enemy.specialAttack !== true ||
      visualFrameTime < enemy.telegraphStartedAt ||
      visualFrameTime - enemy.telegraphStartedAt >= ROAD_SPECIAL_TELEGRAPH_DURATION
    ) continue;
    const progress = Math.min(
      1,
      (visualFrameTime - enemy.telegraphStartedAt) / ROAD_SPECIAL_TELEGRAPH_DURATION,
    );
    const alpha = Math.sin(progress * Math.PI);
    const centerX = rect.x + rect.width / 2;
    const centerY = rect.y + rect.height / 2;
    const arm = 15 + progress * 22;
    context.save();
    context.globalAlpha = alpha;
    context.fillStyle = '#74efff';
    context.fillRect(centerX - arm, centerY - 2, arm * 2, 4);
    context.fillRect(centerX - 2, centerY - arm, 4, arm * 2);
    context.fillStyle = '#e8fdff';
    context.fillRect(centerX - arm * 0.55, centerY - 1, arm * 1.1, 2);
    context.fillRect(centerX - 1, centerY - arm * 0.55, 2, arm * 1.1);
    context.restore();
  }
}

function drawRoadProjectiles(
  context: CanvasRenderingContext2D,
  state: GameState,
  assets: GameAssets,
  frameTime: number,
) {
  const phaseFadeAlpha = state.bossAttackFadeUntil > 0
    ? Math.max(
      0,
      (state.bossAttackFadeUntil - frameTime)
        / Math.max(1, state.bossAttackFadeUntil - state.bossAttackFadeStartedAt),
    )
    : 1;
  context.save();
  for (const projectile of state.roadProjectiles) {
    const projectileFadeAlpha = projectile.fadingStartedAt === undefined
      ? 1
      : Math.max(0, 1 - (frameTime - projectile.fadingStartedAt) / PROJECTILE_FADE_DURATION);
    context.save();
    context.globalAlpha = phaseFadeAlpha * projectileFadeAlpha;
    if (projectile.kind === 'magic') {
      context.fillStyle = projectile.friendly ? '#ffe45c' : '#ffffff';
      context.beginPath();
      context.arc(projectile.x, projectile.y, ROAD_MAGIC_PROJECTILE_RADIUS, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = projectile.friendly ? '#b96f00' : '#c9d4e8';
      context.lineWidth = 2;
      context.stroke();
      context.restore();
      continue;
    }
    const width = projectile.kind === 'snowflake' ? 56 : 58;
    const height = projectile.kind === 'snowflake' ? 56 : ICICLE_RENDER_HEIGHT;
    context.save();
    context.translate(projectile.x, projectile.y);
    context.rotate(projectile.rotation);
    drawAsset(
      context,
      projectile.kind === 'snowflake' ? assets.snowflake : assets.icicle,
      -width / 2,
      -height / 2,
      width,
      height,
      projectile.kind === 'snowflake' ? '#d8f7ff' : '#a8eaff',
    );
    context.restore();
    context.restore();
  }
  context.restore();
}

function drawTutorialMagicProjectiles(
  context: CanvasRenderingContext2D,
  state: GameState,
  frameTime: number,
) {
  for (const projectile of state.magicProjectiles) {
    const fadeAlpha = projectile.fadingStartedAt === undefined
      ? 1
      : Math.max(0, 1 - (frameTime - projectile.fadingStartedAt) / PROJECTILE_FADE_DURATION);
    context.save();
    context.globalAlpha = fadeAlpha;
    context.fillStyle = projectile.friendly ? '#ffe45c' : '#ffffff';
    context.beginPath();
    context.arc(
      projectile.x,
      projectile.y,
      TUTORIAL_TWO_MAGIC_BALL_RADIUS,
      0,
      Math.PI * 2,
    );
    context.fill();
    context.strokeStyle = projectile.friendly ? '#b96f00' : '#c9d4e8';
    context.lineWidth = 2;
    context.stroke();
    context.restore();
  }
}

function drawFallingPresents(
  context: CanvasRenderingContext2D,
  state: GameState,
  assets: GameAssets,
  frameTime: number,
) {
  const tutorialAlpha = state.phase === 'tutorial-three-present-exit'
    ? 1 - Math.min(
      1,
      Math.max(
        0,
        (frameTime - state.tutorialThreePhaseStartedAt) / TUTORIAL_THREE_PRESENT_EXIT_DURATION,
      ),
    )
    : 1;
  const bossPresentAlpha = state.bossPresentFadeStartedAt > 0
    ? Math.max(0, 1 - (frameTime - state.bossPresentFadeStartedAt) / BOSS_PRESENT_FADE_DURATION)
    : 1;
  const phaseFadeAlpha = state.bossAttackFadeUntil > 0
    ? Math.max(
      0,
      (state.bossAttackFadeUntil - frameTime)
        / Math.max(1, state.bossAttackFadeUntil - state.bossAttackFadeStartedAt),
    )
    : 1;
  context.save();
  const baseAlpha = tutorialAlpha * bossPresentAlpha * phaseFadeAlpha;
  for (const present of state.fallingPresents) {
    if (frameTime < present.activeAt) continue;
    const fadeInAlpha = Math.min(
      1,
      Math.max(0, (frameTime - present.activeAt) / BOSS_ATTACK_FADE_IN_DURATION),
    );
    const ownFade = present.fadingStartedAt === undefined
      ? 1 : Math.max(0, 1 - (frameTime - present.fadingStartedAt) / BOSS_PRESENT_FADE_DURATION);
    context.globalAlpha = baseAlpha * fadeInAlpha * ownFade;
    drawAsset(
      context,
      present.blue ? assets.presentBoxBlue : assets.presentBox,
      present.x - PRESENT_SIZE / 2,
      present.y - PRESENT_SIZE / 2,
      PRESENT_SIZE,
      PRESENT_SIZE,
      present.blue ? '#6adfff' : '#f05a9f',
    );
  }
  context.restore();
}

function drawHardBossAttacks(
  context: CanvasRenderingContext2D,
  state: GameState,
  assets: GameAssets,
  frameTime: number,
) {
  if (!state.hardMode) return;
  const laserSkill = state.bossSkill === 'laser' || state.bossSkill === 'laser-flank'
    || state.bossSkill === 'anger-cross' || state.bossSkill === 'anger-center';
  const castAge = frameTime - state.bossSkillActiveAt;
  if (laserSkill && castAge >= 0 && castAge < HARD_LASER_WARNING_DURATION) {
    const boss = getCharacterRect(state, frameTime);
    const centerX = boss.x + boss.width / 2;
    const centerY = boss.y + boss.height / 2;
    context.save();
    context.fillStyle = '#74efff';
    context.strokeStyle = '#74efff';
    if (castAge < 250) {
      const arm = 26 + castAge * 0.3;
      context.globalAlpha = 1 - castAge / 500;
      context.fillRect(centerX - arm, centerY - 3, arm * 2, 6);
      context.fillRect(centerX - 3, centerY - arm, 6, arm * 2);
    } else {
      const waveAge = castAge - 250;
      context.globalAlpha = 1 - waveAge / (HARD_LASER_WARNING_DURATION - 250);
      context.lineWidth = 7;
      context.beginPath();
      context.arc(centerX, centerY, 45 + waveAge * 0.75, 0, Math.PI * 2);
      context.stroke();
    }
    context.restore();
  }
  for (const crystal of state.bossSnowCrystals) {
    const age = frameTime - crystal.spawnedAt;
    const position = getHardCrystalPosition(crystal, frameTime);
    context.save();
    context.globalAlpha = Math.min(1, age / 500, (7_000 - age) / 800);
    context.translate(position.x, position.y);
    context.rotate(age / 750 + crystal.phase);
    drawAsset(context, assets.snowflake, -25, -25, 50, 50, '#d8f7ff');
    context.restore();
  }
  for (const laser of state.bossLasers) {
    const age = frameTime - laser.startedAt;
    const beamWidth = getHardLaserWidth(
      age, HARD_LASER_WARNING_DURATION, HARD_LASER_SHOT_DURATION,
      PADDLE_HEIGHT * (laser.widthScale ?? 1),
    );
    const firing = beamWidth > 0;
    context.save();
    context.strokeStyle = firing ? '#7eeaff' : '#64d8ed';
    context.lineWidth = firing ? beamWidth : 2;
    context.globalAlpha = firing ? 0.95 : 0.35 + age / HARD_LASER_WARNING_DURATION * 0.45;
    if (firing) {
      context.shadowColor = '#7eeaff';
      context.shadowBlur = 16;
    }
    context.beginPath();
    context.moveTo(laser.fromX, laser.fromY);
    context.lineTo(laser.toX, laser.toY);
    context.stroke();
    if (firing) {
      context.strokeStyle = '#e8ffff';
      context.lineWidth = beamWidth * 0.24;
      context.stroke();
    }
    context.restore();
  }
}

function drawBlockSpawnEffect(
  context: CanvasRenderingContext2D,
  state: GameState,
  frameTime: number,
) {
  const bossSpawn = (state.phase === 'boss-playing' || state.phase === 'boss-block-spawn')
    && frameTime - state.blockSpawnStartedAt < BLOCK_SPAWN_EFFECT_DURATION;
  const desperationSpawn = state.bossDesperationSpawnedAt > 0 &&
    frameTime - state.bossDesperationSpawnedAt < BLOCK_SPAWN_EFFECT_DURATION;
  if (state.phase !== 'tutorial-one-block-spawn' && !bossSpawn && !desperationSpawn) return;
  const spawnStartedAt = desperationSpawn
    ? state.bossDesperationSpawnedAt
    : state.blockSpawnStartedAt;
  const progress = Math.min(1, Math.max(0, (frameTime - spawnStartedAt) / BLOCK_SPAWN_EFFECT_DURATION));
  const alpha = Math.sin(progress * Math.PI);
  const armLength = 12 + progress * 42;
  const coreLength = 7 + progress * 23;

  context.save();
  context.globalAlpha = alpha;
  context.fillStyle = '#74efff';
  const effectBlocks = desperationSpawn
    ? state.bossDesperationBlocks
    : bossSpawn ? state.blocks : TUTORIAL_ONE_BLOCK_LAYOUT;
  for (const block of effectBlocks) {
    const centerX = block.x + block.width / 2;
    const centerY = block.y + block.height / 2;
    context.fillRect(centerX - armLength, centerY - 2, armLength * 2, 4);
    context.fillRect(centerX - 2, centerY - armLength, 4, armLength * 2);
    context.fillStyle = '#e8fdff';
    context.fillRect(centerX - coreLength, centerY - 1, coreLength * 2, 2);
    context.fillRect(centerX - 1, centerY - coreLength, 2, coreLength * 2);
    context.fillStyle = '#74efff';
  }
  context.restore();
}

function drawBossEffects(
  context: CanvasRenderingContext2D,
  state: GameState,
  assets: GameAssets,
  viewport: GameCanvasViewport,
  frameTime: number,
) {
  if (!state.phase.startsWith('boss-')) return;
  if (state.bossBarrierActive) {
    const progress = Math.min(1, Math.max(0, (frameTime - state.bossBarrierSpawnedAt) / BLOCK_SPAWN_EFFECT_DURATION));
    if (progress < 1) {
      const alpha = Math.sin(progress * Math.PI);
      const arm = 45 + progress * 150;
      context.save();
      context.globalAlpha = alpha;
      context.fillStyle = '#74efff';
      context.fillRect(viewport.width / 2 - arm, BOSS_BARRIER_Y + 14, arm * 2, 6);
      context.fillRect(viewport.width / 2 - 3, BOSS_BARRIER_Y + 17 - arm, 6, arm * 2);
      context.restore();
    }
    const tileWidth = 54;
    for (let x = 0; x < viewport.width; x += tileWidth) {
      const image = x === 0 ? assets.barrierCapLeft
        : x + tileWidth >= viewport.width ? assets.barrierCapRight
          : assets.barrierMiddle;
      drawAsset(context, image, x, BOSS_BARRIER_Y, Math.min(tileWidth, viewport.width - x), BOSS_BARRIER_HEIGHT, '#78dff4');
    }
    drawAsset(
      context,
      assets.barrierCenter,
      (viewport.width - tileWidth) / 2,
      BOSS_BARRIER_Y,
      tileWidth,
      BOSS_BARRIER_HEIGHT,
      '#78dff4',
    );
  }
  if (
    (state.bossSkill === 'snow' || state.bossSkill === 'icicle-snow')
    && frameTime >= state.bossSkillStartedAt
    && (state.bossSkill !== 'icicle-snow' || frameTime - state.bossSkillStartedAt < BOSS_SKILL_DURATION)
  ) {
    const elapsed = frameTime - state.bossSkillStartedAt;
    const columns = 18;
    const rows = 22;
    const cellWidth = viewport.width / columns;
    const cellHeight = viewport.height / rows;
    context.save();
    context.globalAlpha = 0.78 * Math.min(1, elapsed / BOSS_ATTACK_FADE_IN_DURATION);
    context.fillStyle = '#ffffff';
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const index = row * columns + column;
        const offsetX = ((((index * 37) % 17) / 16) - 0.5) * cellWidth * 0.28;
        const offsetY = ((((index * 11) % 19) / 18) - 0.5) * cellHeight * 0.24;
        const fallDistance = elapsed * (0.035 + index % 5 * 0.004);
        const x = (column + 0.5) * cellWidth + offsetX
          + Math.sin(elapsed / 620 + index * 0.91) * 3;
        const y = ((row + 0.5) * cellHeight + offsetY + fallDistance)
          % (viewport.height + cellHeight) - cellHeight;
        const radius = 1.9 + index % 4 * 0.3;
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
      }
    }
    context.restore();
  }
  const phaseFadeAlpha = state.bossAttackFadeUntil > 0
    ? Math.max(
      0,
      (state.bossAttackFadeUntil - frameTime)
        / Math.max(1, state.bossAttackFadeUntil - state.bossAttackFadeStartedAt),
    )
    : 1;
  context.save();
  context.globalAlpha = phaseFadeAlpha;
  for (const note of state.bossNotes) {
    drawAsset(context, assets.musicNote, note.x - 24, note.y - 24, 48, 48, '#ffe65d');
  }
  context.restore();
  if (state.bossSkill === 'dance' && (state.bossPhase === 3 || state.hardMode)) {
    const age = frameTime - state.bossSkillStartedAt;
    const boss = getCharacterRect(state, frameTime);
    const centerX = boss.x + boss.width / 2;
    const centerY = boss.y + boss.height / 2;
    if (age >= 0 && age < BOSS_DANCE_WAVE_DURATION) {
      context.save();
      context.strokeStyle = '#ffe33e';
      context.fillStyle = '#ffe33e';
      if (age < 260) {
        const arm = 30 + age * 0.25;
        context.fillRect(centerX - arm, centerY - 3, arm * 2, 6);
        context.fillRect(centerX - 3, centerY - arm, 6, arm * 2);
      } else {
        context.globalAlpha = 1 - (age - 260) / 540;
        context.lineWidth = 8;
        context.beginPath();
        context.arc(centerX, centerY, 40 + (age - 260) * 0.8, 0, Math.PI * 2);
        context.stroke();
      }
      context.restore();
    }
  }
}

function drawBlocks(
  context: CanvasRenderingContext2D,
  state: GameState,
  assets: GameAssets,
  frameTime: number,
) {
  const assetForKind: Record<SnowBreakoutBlockKind, HTMLImageElement | undefined> = {
    pink: assets.blockPink,
    gold: assets.blockGold,
    violet: assets.blockViolet,
    star: assets.blockVioletStar,
  };
  const fallbackForKind: Record<SnowBreakoutBlockKind, string> = {
    pink: '#f05dba',
    gold: '#e7b34a',
    violet: '#8d5be3',
    star: '#7252c9',
  };

  for (const block of getCombatBlocks(state)) {
    if (!block.alive && frameTime >= block.shakeUntil) continue;
    const shakeX = frameTime < block.shakeUntil
      ? Math.sin((block.shakeUntil - frameTime) * 0.18) * 4
      : 0;
    const drawnBlock = shakeX === 0 ? block : { ...block, x: block.x + shakeX };
    drawAsset(
      context,
      assetForKind[block.kind],
      drawnBlock.x,
      drawnBlock.y,
      drawnBlock.width,
      drawnBlock.height,
      fallbackForKind[block.kind],
    );
    drawCracks(context, drawnBlock, assets.blockCrack);
  }
  if (frameTime < state.starReflectUntil) {
    const progress = 1 - (state.starReflectUntil - frameTime) / 260;
    context.save();
    context.globalAlpha = 1 - progress;
    context.strokeStyle = '#fff4b0';
    context.lineWidth = 5;
    context.beginPath();
    context.arc(state.starReflectX, state.starReflectY, 20 + progress * 34, 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }
}

function drawPaddle(context: CanvasRenderingContext2D, state: GameState, assets: GameAssets, frameTime: number) {
  const isBlinking = frameTime < state.damageFlashUntil && Math.floor(frameTime / 90) % 2 === 0;
  if (isBlinking) return;

  const paddleRect = getPaddleRect(state);

  const isFrozen = frameTime < state.paddleFrozenUntil;
  const isSlowed = !isFrozen && frameTime < state.paddleSlowedUntil;
  const isBlue = isFrozen || isSlowed;
  const bluePulseAlpha = isSlowed
    ? 0.28 + (Math.sin(frameTime / 105) + 1) * 0.36
    : 1;
  if (isBlue) {
    context.save();
    context.globalAlpha = bluePulseAlpha;
    context.fillStyle = '#247fc4';
    context.beginPath();
    context.roundRect(paddleRect.x - 6, paddleRect.y - 6, paddleRect.width + 12, paddleRect.height + 12, 13);
    context.fill();
    context.fillStyle = '#6edcff';
    context.beginPath();
    context.roundRect(paddleRect.x - 3, paddleRect.y - 3, paddleRect.width + 6, paddleRect.height + 6, 10);
    context.fill();
    context.restore();
  }

  const rotation = getPaddleRotation(state, frameTime);
  context.save();
  context.translate(state.paddleX + PADDLE_WIDTH / 2, paddleRect.y + PADDLE_HEIGHT / 2);
  context.rotate(rotation);
  drawAsset(
    context,
    assets.paddle,
    -PADDLE_WIDTH / 2,
    -PADDLE_HEIGHT / 2,
    PADDLE_WIDTH,
    PADDLE_HEIGHT,
    '#f0bd58',
  );
  context.restore();

  if (frameTime < state.paddleStunnedUntil) {
    const flicker = Math.floor(frameTime / 70) % 2;
    const pixelSize = 4;
    for (let index = 0; index < 8; index += 1) {
      const x = Math.round(
        paddleRect.x - 8 + index * (paddleRect.width / 7) + (index % 2) * 4,
      );
      const topY = Math.round(paddleRect.y - 11 - ((index + flicker) % 3) * 3);
      const bottomY = Math.round(paddleRect.y + paddleRect.height + 3 + ((index + flicker) % 2) * 4);
      context.fillStyle = index % 2 === flicker ? '#fff36b' : '#f3a51c';
      context.fillRect(x, topY, pixelSize * 2, pixelSize);
      context.fillRect(x + pixelSize, topY + pixelSize, pixelSize, pixelSize * 2);
      context.fillRect(x - pixelSize, bottomY, pixelSize * 2, pixelSize);
      context.fillRect(x - pixelSize, bottomY - pixelSize, pixelSize, pixelSize);
    }
  }

  if (isBlue) {
    context.save();
    context.globalAlpha = 0.55 * bluePulseAlpha;
    context.fillStyle = '#39aef0';
    context.beginPath();
    context.roundRect(
      paddleRect.x,
      paddleRect.y,
      paddleRect.width,
      paddleRect.height,
      paddleRect.height / 2,
    );
    context.fill();
    context.restore();
  }

  if (frameTime < state.paddleGlintUntil) {
    drawAsset(
      context,
      assets.paddleGlint,
      state.paddleX + PADDLE_WIDTH / 2 - 8,
      paddleRect.y - 2,
      16,
      10,
      '#fff4a0',
    );
  }
}

function drawBallAura(
  context: CanvasRenderingContext2D,
  ball: Ball,
  outerColor: string,
  innerColor: string,
) {
  context.fillStyle = outerColor;
  context.beginPath();
  context.arc(ball.x, ball.y, 35, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = innerColor;
  context.beginPath();
  context.arc(ball.x, ball.y, 32, 0, Math.PI * 2);
  context.fill();
}

function drawBall(context: CanvasRenderingContext2D, state: GameState, assets: GameAssets) {
  const ball = state.ball;
  if (ball.counterattack || ball.rapidReflection) {
    drawBallAura(context, ball, '#a80f2a', '#ff4058');
  } else if (ball.golden) {
    drawBallAura(context, ball, '#b87800', '#ffd34f');
  }

  drawAsset(
    context,
    assets.ball,
    ball.x - BALL_RADIUS,
    ball.y - BALL_RADIUS,
    BALL_RADIUS * 2,
    BALL_RADIUS * 2,
    '#f4f2ff',
  );
}

function drawHud(
  context: CanvasRenderingContext2D,
  state: GameState,
  assets: GameAssets,
  viewport: GameCanvasViewport,
) {
  context.fillStyle = '#d6a83f';
  context.beginPath();
  context.roundRect(4, 2, viewport.width - 8, 36, 18);
  context.fill();

  context.fillStyle = '#171637';
  context.beginPath();
  context.roundRect(7, 5, viewport.width - 14, 30, 15);
  context.fill();

  drawAsset(context, assets.heart, 12, 5, 29, 29, '#f05a9f');
  context.fillStyle = '#f8edff';
  context.font = `17px ${viewport.fontFamily}`;
  context.textAlign = 'left';
  context.textBaseline = 'middle';
  context.fillText(`HP ${state.playerHp}`, 49, 19);

  context.fillStyle = '#f8edff';
  context.font = `14px ${viewport.fontFamily}`;
  context.textAlign = 'right';
  context.fillText(`SCORE ${state.score}`, PAUSE_BUTTON_RECT.x - 9, 19);

  context.fillStyle = '#ffffff';
  const pauseCenterX = PAUSE_BUTTON_RECT.x + PAUSE_BUTTON_RECT.width / 2;
  const pauseBarTop = PAUSE_BUTTON_RECT.y + (PAUSE_BUTTON_RECT.height - 24) / 2;
  context.fillRect(pauseCenterX - 10, pauseBarTop, 7, 24);
  context.fillRect(pauseCenterX + 3, pauseBarTop, 7, 24);

  if (state.phase.startsWith('boss-')) {
    const displayedHp = state.phase === 'boss-intro' ? state.bossDisplayedHp : state.bossHp;
    const track = { x: 106, y: 9, width: 264, height: 20 };
    context.fillStyle = '#24234d';
    context.fillRect(track.x, track.y, track.width, track.height);
    context.fillStyle = '#d9436f';
    context.fillRect(track.x, track.y, track.width * Math.max(0, displayedHp) / BOSS_MAX_HP, track.height);
    context.fillStyle = '#fff8fc';
    context.font = `14px ${viewport.fontFamily}`;
    context.textAlign = 'center';
    context.fillText(`BOSS ${Math.ceil(displayedHp)}`, track.x + track.width / 2, 19);
    return;
  }

  if (state.phase.startsWith('road-')) {
    const elapsed = state.phase === 'road-countdown'
      ? 0
      : state.phase === 'road-respawn-countdown'
        ? state.roadPauseStartedAt - state.roadStartedAt
      : state.lastFrameTime - state.roadStartedAt;
    const progress = getRoadProgress(elapsed);
    const remainingSeconds = getRoadRemainingSeconds(elapsed);
    const track = { x: 98, y: 9, width: 180, height: 20 };
    context.fillStyle = '#24234d';
    context.fillRect(track.x, track.y, track.width, track.height);
    context.fillStyle = '#5989d9';
    context.fillRect(track.x, track.y, track.width * progress, track.height);
    context.fillStyle = '#d6a83f';
    context.fillRect(286, 7, 2, 26);
    context.fillStyle = '#f8edff';
    context.font = `16px ${viewport.fontFamily}`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(`${remainingSeconds}秒`, 329, 19);
    return;
  }
}

function drawStatusText(
  context: CanvasRenderingContext2D,
  state: GameState,
  viewport: GameCanvasViewport,
  frameTime: number,
  assets: GameAssets,
  retryStatus: string | null,
  coinBalance: number | null,
  freeRetry: boolean,
) {
  context.save();
  context.textAlign = 'center';
  context.textBaseline = 'middle';

  if (state.phase === 'ready') {
    context.fillStyle = 'rgba(7, 5, 24, 0.7)';
    context.fillRect(0, 0, viewport.width, viewport.height);
    context.fillStyle = '#ffffff';
    context.font = `22px ${viewport.fontFamily}`;
    context.fillStyle = '#ffe488';
    context.fillText('操作方法', viewport.width / 2, 300);
    context.fillStyle = '#ffffff';
    context.font = `17px ${viewport.fontFamily}`;
    context.fillText('バーを動かしてボールを跳ね返す', viewport.width / 2, 340);
    context.fillText('バーの真ん中に当てるとパワーアップするよ', viewport.width / 2, 376);
    context.fillText('ボールを返す瞬間にバーを動かすと返球方向を制御できるよ', viewport.width / 2, 412);
    context.font = `28px ${viewport.fontFamily}`;
    context.fillText('タップ / クリックでスタート', viewport.width / 2, 490);
  } else if (state.phase === 'control-select') {
    context.fillStyle = 'rgba(7, 5, 24, 0.86)';
    context.fillRect(0, 0, viewport.width, viewport.height);
    context.fillStyle = '#ffe488';
    context.font = `30px ${viewport.fontFamily}`;
    context.fillText('操作法を選んでください', viewport.width / 2, 205);

    const choices = state.controlSelectionDevice === 'mouse'
      ? [
        { rect: CONTROL_CHOICE_TOP_RECT, title: 'カーソル操作', description: 'マウスで操作する人向き' },
        { rect: CONTROL_CHOICE_BOTTOM_RECT, title: 'タッチ操作', description: 'タッチパネルで操作する人向き' },
      ]
      : [
        { rect: CONTROL_CHOICE_TOP_RECT, title: 'スワイプ操作', description: '指で操作する人向き' },
        { rect: CONTROL_CHOICE_BOTTOM_RECT, title: 'タッチ操作', description: 'タッチペンで操作する人向き' },
      ];
    for (const choice of choices) {
      context.fillStyle = '#d6a83f';
      context.beginPath();
      context.roundRect(choice.rect.x, choice.rect.y, choice.rect.width, choice.rect.height, 12);
      context.fill();
      context.fillStyle = '#171637';
      context.fillRect(choice.rect.x + 4, choice.rect.y + 4, choice.rect.width - 8, choice.rect.height - 8);
      context.fillStyle = '#ffffff';
      context.font = `26px ${viewport.fontFamily}`;
      context.fillText(choice.title, viewport.width / 2, choice.rect.y + 43);
      context.fillStyle = '#f3eaff';
      context.font = `17px ${viewport.fontFamily}`;
      context.fillText(choice.description, viewport.width / 2, choice.rect.y + 84);
    }
  } else if (
    state.phase === 'tutorial-one-countdown' ||
    state.phase === 'road-countdown' ||
    state.phase === 'road-respawn-countdown' ||
    state.phase === 'boss-countdown' ||
    state.phase === 'boss-respawn-countdown'
  ) {
    context.globalAlpha = getCountdownFadeAlpha(frameTime, state.countdownUntil);
    const count = Math.max(1, Math.ceil((state.countdownUntil - frameTime) / 1_000));
    context.fillStyle = 'rgba(7, 5, 24, 0.42)';
    context.fillRect(0, 0, viewport.width, viewport.height);
    if (state.phase === 'road-respawn-countdown' || state.phase === 'boss-respawn-countdown') {
      context.fillStyle = 'rgba(8, 14, 29, 0.66)';
      context.fillRect(0, viewport.height / 2 - 75, viewport.width, 150);
      context.fillStyle = '#ff8da9';
      context.font = `22px ${viewport.fontFamily}`;
      context.fillText('MISS / 再発射', viewport.width / 2, viewport.height / 2 - 43);
    }
    context.fillStyle = '#ffffff';
    context.font = `64px ${viewport.fontFamily}`;
    context.fillText(
      String(count),
      viewport.width / 2,
      state.phase === 'road-respawn-countdown' || state.phase === 'boss-respawn-countdown'
        ? viewport.height / 2 + 20 : viewport.height / 2,
    );
  } else if (state.phase === 'won' || state.phase === 'lost') {
    if (state.phase === 'won') {
      context.globalAlpha = getClearScreenFadeAlpha(
        frameTime - state.bossPhaseStartedAt - TUTORIAL_THREE_CHARACTER_EXIT_DURATION,
      );
    }
    context.fillStyle = 'rgba(7, 5, 24, 0.8)';
    context.fillRect(0, 0, viewport.width, viewport.height);
    context.fillStyle = state.phase === 'won' ? '#ffe488' : '#ff9da8';
    context.font = `48px ${viewport.fontFamily}`;
    context.fillText(state.phase === 'won' ? 'CLEAR!' : 'GAME OVER', viewport.width / 2, 380);
    context.fillStyle = '#ffffff';
    context.font = `25px ${viewport.fontFamily}`;
    context.fillText(`SCORE ${state.score}`, viewport.width / 2, 438);
    if (state.phase === 'won') {
      context.font = `21px ${viewport.fontFamily}`;
      context.fillText(
        `TIME ${formatSnowBreakoutClearTime(state.clearTimeMs, state.debugRun)}`,
        viewport.width / 2,
        477,
      );
      if (state.hardModeUnlockedNow) {
        context.fillStyle = '#ffe488';
        context.font = `20px ${viewport.fontFamily}`;
        context.fillText('ハードモードが解放されました', viewport.width / 2, 514);
      }
      if (!state.debugRun) {
        context.fillStyle = '#d6a83f';
        context.beginPath();
        context.roundRect(
          RANKING_BUTTON_RECT.x,
          RANKING_BUTTON_RECT.y,
          RANKING_BUTTON_RECT.width,
          RANKING_BUTTON_RECT.height,
          12,
        );
        context.fill();
        context.fillStyle = '#171637';
        context.fillRect(
          RANKING_BUTTON_RECT.x + 4,
          RANKING_BUTTON_RECT.y + 4,
          RANKING_BUTTON_RECT.width - 8,
          RANKING_BUTTON_RECT.height - 8,
        );
        context.fillStyle = '#ffffff';
        context.font = `22px ${viewport.fontFamily}`;
        context.fillText('ランキングに載せる', viewport.width / 2, RANKING_BUTTON_RECT.y + 30);

        context.strokeStyle = '#d6a83f';
        context.lineWidth = 3;
        context.strokeRect(
          SKIP_RANKING_BUTTON_RECT.x,
          SKIP_RANKING_BUTTON_RECT.y,
          SKIP_RANKING_BUTTON_RECT.width,
          SKIP_RANKING_BUTTON_RECT.height,
        );
        context.fillStyle = '#ffffff';
        context.font = `19px ${viewport.fontFamily}`;
        context.fillText('登録しない', viewport.width / 2, SKIP_RANKING_BUTTON_RECT.y + 25);
      }
    }
    if (state.phase === 'lost') {
      context.fillStyle = '#d6a83f';
      context.beginPath();
      context.roundRect(
        RETRY_BUTTON_RECT.x,
        RETRY_BUTTON_RECT.y,
        RETRY_BUTTON_RECT.width,
        RETRY_BUTTON_RECT.height,
        12,
      );
      context.fill();
      context.fillStyle = '#171637';
      context.fillRect(
        RETRY_BUTTON_RECT.x + 4,
        RETRY_BUTTON_RECT.y + 4,
        RETRY_BUTTON_RECT.width - 8,
        RETRY_BUTTON_RECT.height - 8,
      );
      context.fillStyle = '#ffffff';
      context.font = `22px ${viewport.fontFamily}`;
      context.fillText('リトライ', viewport.width / 2 - 42, RETRY_BUTTON_RECT.y + RETRY_BUTTON_RECT.height / 2);
      const coin = assets.coin;
      if (!freeRetry && coin) {
        context.drawImage(coin, viewport.width / 2 + 18, RETRY_BUTTON_RECT.y + 17, 24, 24);
      }
      context.font = `18px ${viewport.fontFamily}`;
      context.fillText(freeRetry ? '無料' : '1枚', viewport.width / 2 + 68, RETRY_BUTTON_RECT.y + RETRY_BUTTON_RECT.height / 2);
      if (retryStatus) {
        context.fillStyle = '#ffffff';
        context.font = `16px ${viewport.fontFamily}`;
        context.fillText(retryStatus, viewport.width / 2, RETRY_BUTTON_RECT.y - 24);
      }
      if (coinBalance !== null) {
        context.fillStyle = '#ffffff';
        context.font = `16px ${viewport.fontFamily}`;
        context.fillText(`残りコイン：${coinBalance}枚`, viewport.width / 2, RETRY_BUTTON_RECT.y + RETRY_BUTTON_RECT.height + 24);
      }
    }
  }

  context.restore();
}

function drawScorePopups(
  context: CanvasRenderingContext2D,
  state: GameState,
  viewport: GameCanvasViewport,
  frameTime: number,
) {
  context.save();
  context.fillStyle = '#ffffff';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  for (const popup of state.scorePopups) {
    const progress = Math.min(1, Math.max(0, (frameTime - popup.createdAt) / popup.duration));
    context.globalAlpha = 1 - progress;
    context.font = `${popup.large ? 68 : 22}px ${viewport.fontFamily}`;
    context.fillText(
      `+${popup.value}`,
      popup.x,
      popup.y - progress * (popup.large ? 88 : 48),
    );
  }
  context.restore();
}

function drawPauseOverlay(
  context: CanvasRenderingContext2D,
  state: GameState,
  viewport: GameCanvasViewport,
) {
  if (!state.paused) return;
  context.save();
  context.fillStyle = 'rgba(7, 5, 24, 0.68)';
  context.fillRect(0, 0, viewport.width, viewport.height);
  context.fillStyle = '#ffffff';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = `52px ${viewport.fontFamily}`;
  context.fillText('PAUSE', viewport.width / 2, 235);
  context.font = `24px ${viewport.fontFamily}`;
  context.fillText('操作方法', viewport.width / 2, 311);
  const choices = state.controlSelectionDevice === 'mouse'
    ? [{ rect: PAUSE_CONTROL_TOP_RECT, title: 'カーソル操作', method: 'follow' }, { rect: PAUSE_CONTROL_BOTTOM_RECT, title: 'タッチ操作', method: 'point' }]
    : [{ rect: PAUSE_CONTROL_TOP_RECT, title: 'スワイプ操作', method: 'relative' }, { rect: PAUSE_CONTROL_BOTTOM_RECT, title: 'タッチ操作', method: 'point' }];
  for (const choice of choices) {
    const selected = (state.pendingControlMethod ?? state.controlMethod) === choice.method;
    context.fillStyle = selected ? '#ffe488' : '#d6a83f';
    context.beginPath();
    context.roundRect(choice.rect.x, choice.rect.y, choice.rect.width, choice.rect.height, 10);
    context.fill();
    context.fillStyle = '#171637';
    context.fillRect(choice.rect.x + 4, choice.rect.y + 4, choice.rect.width - 8, choice.rect.height - 8);
    context.fillStyle = selected ? '#ffe488' : '#ffffff';
    context.font = `25px ${viewport.fontFamily}`;
    context.fillText(`${selected ? '✓ ' : ''}${choice.title}`, viewport.width / 2, choice.rect.y + choice.rect.height / 2);
  }
  context.fillStyle = '#ffffff';
  context.font = `17px ${viewport.fontFamily}`;
  context.fillText('画面のほかの場所を押すと再開・反映', viewport.width / 2, 557);
  context.restore();
}

function drawDialogue(
  context: CanvasRenderingContext2D,
  state: GameState,
  viewport: GameCanvasViewport,
  frameTime: number,
) {
  let message: string | null = null;
  if (state.phase === 'tutorial-one-dialogue') {
    message = getTutorialOneDialogue(frameTime - state.dialogueStartedAt).message;
  } else if (
    (state.phase === 'tutorial-one-playing' && frameTime < state.tutorialMessageUntil) ||
    state.phase === 'tutorial-one-complete'
  ) {
    message = state.tutorialMessage;
  } else if (state.phase.startsWith('boss-')) {
    message = state.phase === 'boss-intro' || frameTime < state.bossMessageUntil
      ? state.bossMessage
      : null;
  } else if (
    state.phase === 'tutorial-two-intro' ||
    (state.phase === 'tutorial-two-playing' && frameTime < state.tutorialMessageUntil)
  ) {
    message = state.tutorialMessage;
  } else if (
    state.phase === 'tutorial-three-intro' ||
    state.phase === 'tutorial-three-success' ||
    state.phase === 'tutorial-three-return-ball' ||
    state.phase === 'tutorial-three-farewell'
  ) {
    message = state.tutorialMessage;
  }
  if (!message) return;

  const character = getCharacterRect(state, frameTime);
  const bubble = {
    x: 72,
    y: Math.round(character.y + character.height * 0.58),
    width: viewport.width - 144,
    height: 64,
  };
  const tailCenterX = Math.round(character.x + character.width / 2);

  context.save();
  context.fillStyle = '#d6a83f';
  context.beginPath();
  context.moveTo(tailCenterX - 13, bubble.y);
  context.lineTo(tailCenterX, bubble.y - 18);
  context.lineTo(tailCenterX + 13, bubble.y);
  context.closePath();
  context.fill();
  context.fillRect(bubble.x, bubble.y, bubble.width, bubble.height);

  context.fillStyle = '#fff8fc';
  context.beginPath();
  context.moveTo(tailCenterX - 7, bubble.y + 4);
  context.lineTo(tailCenterX, bubble.y - 10);
  context.lineTo(tailCenterX + 7, bubble.y + 4);
  context.closePath();
  context.fill();
  context.fillRect(bubble.x + 4, bubble.y + 4, bubble.width - 8, bubble.height - 8);

  context.fillStyle = '#291d42';
  const lines = message.split('\n');
  let fontSize = message.length > 20 ? 18 : 22;
  const maximumTextWidth = bubble.width - 24;
  context.font = `${fontSize}px ${viewport.fontFamily}`;
  while (
    fontSize > 13 &&
    lines.some((line) => context.measureText(line).width > maximumTextWidth)
  ) {
    fontSize -= 1;
    context.font = `${fontSize}px ${viewport.fontFamily}`;
  }
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  lines.forEach((line, index) => {
    context.fillText(
      line,
      bubble.x + bubble.width / 2,
      bubble.y + bubble.height / 2 + 1 + (index - (lines.length - 1) / 2) * 24,
    );
  });
  context.restore();
}

function drawDamageFlash(context: CanvasRenderingContext2D, state: GameState, viewport: GameCanvasViewport, frameTime: number) {
  if (frameTime >= state.damageFlashUntil) return;
  const remaining = (state.damageFlashUntil - frameTime) / 720;
  context.fillStyle = `rgba(225, 20, 39, ${0.12 + remaining * 0.32})`;
  context.fillRect(0, 0, viewport.width, viewport.height);
  context.strokeStyle = `rgba(255, 50, 70, ${Math.min(1, remaining)})`;
  context.lineWidth = 18;
  context.strokeRect(0, 0, viewport.width, viewport.height);
}

function drawPaddleStatusOverlay(
  context: CanvasRenderingContext2D,
  state: GameState,
  viewport: GameCanvasViewport,
  frameTime: number,
) {
  if (frameTime < state.paddleFrozenUntil) {
    context.fillStyle = 'rgba(42, 137, 216, 0.3)';
    context.fillRect(0, 0, viewport.width, viewport.height);
    context.strokeStyle = 'rgba(91, 202, 255, 0.88)';
    context.lineWidth = 18;
    context.strokeRect(0, 0, viewport.width, viewport.height);
    return;
  }
  if (frameTime >= state.paddleSlowedUntil) return;
  const edgeSize = 72;
  const left = context.createLinearGradient(0, 0, edgeSize, 0);
  left.addColorStop(0, 'rgba(45, 157, 230, 0.6)');
  left.addColorStop(1, 'rgba(45, 157, 230, 0)');
  context.fillStyle = left;
  context.fillRect(0, 0, edgeSize, viewport.height);
  const right = context.createLinearGradient(viewport.width, 0, viewport.width - edgeSize, 0);
  right.addColorStop(0, 'rgba(45, 157, 230, 0.6)');
  right.addColorStop(1, 'rgba(45, 157, 230, 0)');
  context.fillStyle = right;
  context.fillRect(viewport.width - edgeSize, 0, edgeSize, viewport.height);
  const top = context.createLinearGradient(0, 0, 0, edgeSize);
  top.addColorStop(0, 'rgba(45, 157, 230, 0.55)');
  top.addColorStop(1, 'rgba(45, 157, 230, 0)');
  context.fillStyle = top;
  context.fillRect(0, 0, viewport.width, edgeSize);
  const bottom = context.createLinearGradient(0, viewport.height, 0, viewport.height - edgeSize);
  bottom.addColorStop(0, 'rgba(45, 157, 230, 0.55)');
  bottom.addColorStop(1, 'rgba(45, 157, 230, 0)');
  context.fillStyle = bottom;
  context.fillRect(0, viewport.height - edgeSize, viewport.width, edgeSize);
}

function getPointerPosition(
  event: ReactPointerEvent<HTMLElement>,
  logicalWidth: number,
  logicalHeight: number,
) {
  const canvas = event.currentTarget.matches('.browser-game-canvas')
    ? event.currentTarget
    : event.currentTarget.querySelector<HTMLCanvasElement>('.browser-game-canvas');
  if (!canvas) return null;
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * logicalWidth,
    y: ((event.clientY - rect.top) / rect.height) * logicalHeight,
  };
}

function getControlSelectionDevice(pointerType: string): ControlSelectionDevice {
  return pointerType === 'mouse' || window.matchMedia('(pointer: fine)').matches
    ? 'mouse'
    : 'touch';
}

function getPaddleBlockedRects(state: GameState, frameTime: number) {
  return [
    ...getCombatBlocks(state).filter((block) => block.alive),
    getCharacterRect(state, frameTime),
  ];
}

function getCurrentPaddleMinimumY(state: GameState, frameTime: number) {
  const restrictToBossArea = state.phase.startsWith('boss-') ||
    (state.phase.startsWith('tutorial-') && state.phase !== 'tutorial-complete');
  if (!restrictToBossArea) return 0;
  const combatBlocks = getCombatBlocks(state);
  const blockingRows = combatBlocks.some((block) => block.alive) ? combatBlocks : [];
  return getPaddleMinimumY(
    getCharacterRect(state, frameTime),
    blockingRows,
    state.bossLaunchedBall ? state.bossBallPaddleUnlockY : 0,
  );
}

function followPointer(
  state: GameState,
  point: { x: number; y: number },
  logicalWidth: number,
  logicalHeight: number,
  frameTime: number,
  recordMotion: boolean,
  respectSlow = true,
) {
  if (state.phasePaddleReturnStartedAt > 0) return;
  if (frameTime < state.paddleFrozenUntil || frameTime < state.paddleStunnedUntil) {
    state.paddleVelocityX = 0;
    state.paddleVelocityY = 0;
    state.paddleMotionUntil = 0;
    state.lastPaddleMoveTime = frameTime;
    return;
  }
  const blockedRects = getPaddleBlockedRects(state, frameTime);
  const minimumPaddleY = getCurrentPaddleMinimumY(state, frameTime);
  let target = getPaddleSlidingTarget(
    state.paddleX,
    state.paddleY,
    point.x,
    Math.max(point.y, minimumPaddleY + PADDLE_HEIGHT / 2),
    logicalWidth,
    logicalHeight,
    PADDLE_WIDTH,
    PADDLE_HEIGHT,
    blockedRects,
  );

  if (!target) {
    state.paddleVelocityX = 0;
    state.paddleVelocityY = 0;
    state.paddleMotionUntil = 0;
    state.lastPaddleMoveTime = frameTime;
    state.followBlocked = true;
    return;
  }

  if (respectSlow && frameTime < state.paddleSlowedUntil) {
    const limited = getSlowedPaddlePosition(
      state.paddleX,
      state.paddleY,
      target.x,
      target.y,
      Math.min(50, Math.max(0, frameTime - state.lastPaddleMoveTime)),
    );
    target = getPaddleSlidingTarget(
      state.paddleX,
      state.paddleY,
      limited.x + PADDLE_WIDTH / 2,
      limited.y + PADDLE_HEIGHT / 2,
      logicalWidth,
      logicalHeight,
      PADDLE_WIDTH,
      PADDLE_HEIGHT,
      blockedRects,
    );
    if (!target) return;
  }

  const deltaX = target.x - state.paddleX;
  const deltaY = target.y - state.paddleY;
  const deltaTime = (frameTime - state.lastPaddleMoveTime) / 1_000;
  if (recordMotion && !state.followBlocked && deltaTime > 0) {
    const effectiveDeltaTime = Math.min(0.12, Math.max(0.008, deltaTime));
    const rawVelocityX = deltaX / effectiveDeltaTime;
    const rawVelocityY = deltaY / effectiveDeltaTime;
    const speed = Math.hypot(rawVelocityX, rawVelocityY);
    const scale = speed > 900 ? 900 / speed : 1;
    state.paddleVelocityX = rawVelocityX * scale;
    state.paddleVelocityY = rawVelocityY * scale;
    state.paddleMotionUntil = frameTime + 120;
    if (deltaX !== 0 || deltaY !== 0) {
      state.paddleSweeps = [
        ...state.paddleSweeps,
        {
          fromX: state.paddleX,
          fromY: state.paddleY,
          toX: target.x,
          toY: target.y,
          velocityX: state.paddleVelocityX,
          velocityY: state.paddleVelocityY,
        },
      ].slice(-8);
    }
  } else {
    state.paddleVelocityX = 0;
    state.paddleVelocityY = 0;
    state.paddleMotionUntil = 0;
  }

  state.paddleX = target.x;
  state.paddleY = target.y;
  state.lastPaddleMoveTime = frameTime;
  state.followBlocked = false;
}

function movePaddleToPointTarget(
  state: GameState,
  point: { x: number; y: number },
  logicalWidth: number,
  logicalHeight: number,
  frameTime: number,
) {
  if (frameTime < state.paddleSlowedUntil) {
    followPointer(state, point, logicalWidth, logicalHeight, frameTime, true);
    return;
  }
  state.paddleSweeps = [];
  followPointer(state, point, logicalWidth, logicalHeight, frameTime, false, false);
}

function setPointPaddleTarget(
  state: GameState,
  point: { x: number; y: number },
  logicalWidth: number,
  logicalHeight: number,
  frameTime: number,
) {
  state.mouseTargetX = point.x;
  state.mouseTargetY = point.y;
  movePaddleToPointTarget(state, point, logicalWidth, logicalHeight, frameTime);
}

function followTouchDelta(
  state: GameState,
  point: { x: number; y: number },
  logicalWidth: number,
  logicalHeight: number,
  frameTime: number,
) {
  const lastTouchX = state.lastTouchX;
  const lastTouchY = state.lastTouchY;
  state.lastTouchX = point.x;
  state.lastTouchY = point.y;
  if (lastTouchX === null || lastTouchY === null) return;

  const blockedRects = getPaddleBlockedRects(state, frameTime);
  const target = getPaddleDeltaTarget(
    state.paddleX,
    state.paddleY,
    point.x - lastTouchX,
    point.y - lastTouchY,
    logicalWidth,
    logicalHeight,
    PADDLE_WIDTH,
    PADDLE_HEIGHT,
    blockedRects,
  );

  if (!target) {
    state.paddleVelocityX = 0;
    state.paddleVelocityY = 0;
    state.paddleMotionUntil = 0;
    state.lastPaddleMoveTime = frameTime;
    state.followBlocked = true;
    return;
  }

  followPointer(
    state,
    { x: target.x + PADDLE_WIDTH / 2, y: target.y + PADDLE_HEIGHT / 2 },
    logicalWidth,
    logicalHeight,
    frameTime,
    true,
  );
}

function pointIsInsideRect(point: { x: number; y: number }, rect: Rect) {
  return point.x >= rect.x
    && point.x <= rect.x + rect.width
    && point.y >= rect.y
    && point.y <= rect.y + rect.height;
}

function canControlPaddleWithPointer(phase: GamePhase) {
  return phase !== 'ready' && phase !== 'control-select' && phase !== 'won' && phase !== 'lost';
}

function getGamePointerCursor(state: GameState, point: { x: number; y: number }) {
  if (state.paused) return pointIsInsideRect(point, PAUSE_CONTROL_TOP_RECT)
    || pointIsInsideRect(point, PAUSE_CONTROL_BOTTOM_RECT) ? 'pointer' : 'default';
  if (state.phase === 'ready' || (
    state.phase === 'control-select' &&
    (pointIsInsideRect(point, CONTROL_CHOICE_TOP_RECT) || pointIsInsideRect(point, CONTROL_CHOICE_BOTTOM_RECT))
  )) return 'pointer';
  if (
    state.phase === 'won' &&
    (state.debugRun || pointIsInsideRect(point, RANKING_BUTTON_RECT) || pointIsInsideRect(point, SKIP_RANKING_BUTTON_RECT))
  ) return 'pointer';
  if (state.phase === 'lost' && pointIsInsideRect(point, RETRY_BUTTON_RECT)) return 'pointer';
  return 'default';
}

function readPendingRankingResult() {
  try {
    const stored = window.sessionStorage.getItem(PENDING_RANKING_STORAGE_KEY);
    if (!stored) return null;
    const result = JSON.parse(stored) as Partial<PendingGameRankingResult>;
    if (
      !result.ticket ||
      typeof result.ticket.token !== 'string' ||
      typeof result.score !== 'number' ||
      typeof result.clearTimeMs !== 'number' ||
      !Array.isArray(result.scoreEvents) ||
      !Array.isArray(result.pointerSamples) ||
      result.debugRun !== false
    ) return null;
    if (result.ticket.expiresAt < Date.now()) {
      window.sessionStorage.removeItem(PENDING_RANKING_STORAGE_KEY);
      return null;
    }
    return result as PendingGameRankingResult;
  } catch {
    return null;
  }
}

function readPendingRetryState() {
  try {
    const stored = window.sessionStorage.getItem(PENDING_RETRY_STORAGE_KEY);
    if (!stored) return null;
    const retry = JSON.parse(stored) as Partial<PendingRetryState>;
    if (
      retry.version !== 1 ||
      typeof retry.retryId !== 'string' ||
      !retry.gameState ||
      retry.gameState.phase !== 'lost' ||
      !Array.isArray(retry.pointerSamples) ||
      typeof retry.savedAt !== 'number'
    ) {
      window.sessionStorage.removeItem(PENDING_RETRY_STORAGE_KEY);
      return null;
    }
    return retry as PendingRetryState;
  } catch {
    return null;
  }
}

function storePendingRetryState(retry: PendingRetryState) {
  try {
    window.sessionStorage.setItem(PENDING_RETRY_STORAGE_KEY, JSON.stringify(retry));
    return true;
  } catch {
    return false;
  }
}

function openAccountModal(view: 'login' | 'coin-purchase') {
  const returnUrl = new URL(`${window.location.pathname}${window.location.search}`, window.location.origin);
  if (view === 'coin-purchase') returnUrl.searchParams.set('retryPurchase', '1');
  window.dispatchEvent(new CustomEvent(OPEN_ACCOUNT_EVENT, {
    detail: view === 'coin-purchase'
      ? { view, returnTo: `${returnUrl.pathname}${returnUrl.search}` }
      : view,
  }));
}

export function SnowBreakoutGame({
  logicalWidth,
  logicalHeight,
  startFromBoss = false,
  hardMode = false,
}: {
  logicalWidth: number;
  logicalHeight: number;
  startFromBoss?: boolean;
  hardMode?: boolean;
}) {
  const router = useRouter();
  const { firebaseUser, profile, profileLoading, authResolved, profileResolved, signOut, unlockSnowBreakoutHardMode } = useFirebaseAuth();
  const assetsRef = useRef<GameAssets>({});
  const audioRef = useRef<SnowBreakoutAudio | null>(null);
  const musicTrackRef = useRef<SnowBreakoutMusicTrack | null>(null);
  const soundFrameRef = useRef<SnowBreakoutSoundFrame | null>(null);
  const danceSoundAtRef = useRef(0);
  const stateRef = useRef<GameState>(createGameState(logicalWidth, logicalHeight));
  const startModeAppliedRef = useRef(false);
  const ticketRef = useRef<GameRunTicket | null>(null);
  const pointerSamplesRef = useRef<GamePointerSample[]>([]);
  const preparedRunIdRef = useRef<string | null>(null);
  const retryRestoredRef = useRef(false);
  const hardUnlockRecordedRef = useRef(false);
  const hardUnlockErrorRef = useRef(false);
  const retryChargingRef = useRef(false);
  const retryModalModeRef = useRef<'login' | 'coin-purchase' | null>(null);
  const retryStatusRef = useRef<string | null>(null);
  const [pendingRankingResult, setPendingRankingResult] = useState<PendingGameRankingResult | null>(null);
  const [rankingDialogOpen, setRankingDialogOpen] = useState(false);
  const [pendingRetry, setPendingRetry] = useState<PendingRetryState | null>(null);
  const rankingMode = hardMode ? GAME_RANKING_MODES.snowBreakoutHard : GAME_RANKING_MODES.snowBreakoutNormal;

  const requestRankingTicket = useCallback(async () => {
    if (startFromBoss) {
      ticketRef.current = null;
      return;
    }

    try {
      const response = await fetch('/api/games/runs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameId: rankingMode.gameId,
          modeId: rankingMode.modeId,
          rulesVersion: rankingMode.rulesVersion,
        }),
      });
      const body = await response.json() as { ticket?: GameRunTicket };
      ticketRef.current = response.ok && body.ticket ? body.ticket : null;
    } catch {
      ticketRef.current = null;
    }
  }, [rankingMode.gameId, rankingMode.modeId, rankingMode.rulesVersion, startFromBoss]);

  const saveCompletedRankingResult = useCallback((state: GameState) => {
    const ticket = ticketRef.current;
    if (!ticket || state.debugRun || preparedRunIdRef.current === ticket.runId) return null;
    preparedRunIdRef.current = ticket.runId;
    const result: PendingGameRankingResult = {
      ticket,
      gameId: rankingMode.gameId,
      modeId: rankingMode.modeId,
      rulesVersion: rankingMode.rulesVersion,
      score: state.score,
      clearTimeMs: Math.round(state.clearTimeMs),
      scoreEvents: state.scoreEvents,
      pointerSamples: pointerSamplesRef.current,
      debugRun: false,
      completedAt: Date.now(),
    };
    try {
      window.sessionStorage.setItem(PENDING_RANKING_STORAGE_KEY, JSON.stringify(result));
    } catch {
      // 一時保存できない場合も、現在のタブでは登録を続行できる。
    }
    setPendingRankingResult(result);
    return result;
  }, [rankingMode.gameId, rankingMode.modeId, rankingMode.rulesVersion]);

  const resetToInitialState = useCallback(() => {
    stateRef.current = createGameState(logicalWidth, logicalHeight, performance.now());
    musicTrackRef.current = null;
    soundFrameRef.current = null;
    danceSoundAtRef.current = 0;
    audioRef.current?.syncMusic(null, false);
    hardUnlockRecordedRef.current = false;
    hardUnlockErrorRef.current = false;
    stateRef.current.hardMode = hardMode;
    pointerSamplesRef.current = [];
    preparedRunIdRef.current = null;
    setPendingRankingResult(null);
    setPendingRetry(null);
    setRankingDialogOpen(false);
    retryStatusRef.current = null;
    retryModalModeRef.current = null;
    try {
      window.sessionStorage.removeItem(PENDING_RANKING_STORAGE_KEY);
      window.sessionStorage.removeItem(PENDING_RETRY_STORAGE_KEY);
    } catch {
      // sessionStorageが無効な環境ではメモリ上の状態だけを破棄する。
    }
    void requestRankingTicket();
  }, [hardMode, logicalHeight, logicalWidth, requestRankingTicket]);

  const returnToGameDetail = useCallback(() => {
    try {
      window.sessionStorage.removeItem(PENDING_RANKING_STORAGE_KEY);
      window.sessionStorage.removeItem(PENDING_RETRY_STORAGE_KEY);
    } catch {
      // 保存を利用できない環境でも画面遷移は続ける。
    }
    setPendingRankingResult(null);
    setRankingDialogOpen(false);
    router.replace('/games/snow-breakout');
  }, [router]);

  const recordPointerSample = useCallback((point: { x: number; y: number }) => {
    const state = stateRef.current;
    if (state.phase === 'ready' || state.phase === 'won' || state.phase === 'lost') return;
    const atMs = Math.max(0, Math.round(state.runElapsedMs));
    const previous = pointerSamplesRef.current.at(-1);
    if (previous && atMs - previous.atMs < 8) return;
    pointerSamplesRef.current.push({
      atMs,
      x: Math.round(Math.min(logicalWidth, Math.max(0, point.x))),
      y: Math.round(Math.min(logicalHeight, Math.max(0, point.y))),
    });
  }, [logicalHeight, logicalWidth]);

  const preparePaidRetry = useCallback(() => {
    const state = stateRef.current;
    if (state.phase !== 'lost') return;
    if (pendingRetry) {
      if (retryModalModeRef.current) {
        openAccountModal(retryModalModeRef.current);
      } else {
        setPendingRetry({ ...pendingRetry });
      }
      return;
    }
    let retryId: string;
    try {
      retryId = createSnowBreakoutRetryId(window.crypto);
    } catch {
      retryStatusRef.current = 'リトライIDを生成できませんでした';
      return;
    }
    const retry: PendingRetryState = {
      version: 1,
      retryId,
      gameState: state,
      ticket: ticketRef.current,
      pointerSamples: pointerSamplesRef.current,
      savedAt: Date.now(),
    };
    if (!storePendingRetryState(retry)) {
      retryStatusRef.current = 'リトライ状態を保存できませんでした';
      return;
    }
    retryStatusRef.current = 'コインを確認しています…';
    setPendingRetry(retry);
  }, [pendingRetry]);

  useEffect(() => {
    const retry = readPendingRetryState();
    if (retry && (retry.gameState.hardMode === true) === hardMode && retry.gameState.debugRun === startFromBoss) {
      const frameTime = performance.now();
      if (!Number.isFinite(retry.gameState.bossNextMagicAt)) {
        const previousNextAt = (retry.gameState as GameState & { bossNextRangedAt?: number }).bossNextRangedAt;
        retry.gameState.bossNextMagicAt = typeof previousNextAt === 'number' ? previousNextAt : 0;
      }
      if (!Number.isFinite(retry.gameState.bossNextSnowflakeAt)) {
        retry.gameState.bossNextSnowflakeAt = retry.gameState.bossNextMagicAt > 0
          ? retry.gameState.bossNextMagicAt + BOSS_SNOWFLAKE_INTERVAL / 2 : 0;
      }
      if (!['relative', 'follow', 'point'].includes(retry.gameState.controlMethod)) {
        retry.gameState.controlMethod = 'relative';
      }
      if (!['mouse', 'touch'].includes(retry.gameState.controlSelectionDevice)) {
        retry.gameState.controlSelectionDevice = 'touch';
      }
      retry.gameState.paused = false;
      retry.gameState.pauseStartedAt = 0;
      retry.gameState.totalPausedDuration = frameTime - retry.gameState.lastFrameTime;
      retry.gameState.activePointerId = null;
      retry.gameState.audioEvents = [];
      retry.gameState.lastTouchX = null;
      retry.gameState.lastTouchY = null;
      stateRef.current = retry.gameState;
      ticketRef.current = retry.ticket;
      pointerSamplesRef.current = retry.pointerSamples;
      retryRestoredRef.current = true;
      retryStatusRef.current = '購入したコインを確認しています…';
      setPendingRetry(retry);
      return;
    }
    const stored = readPendingRankingResult();
    if (stored && stored.modeId === rankingMode.modeId) {
      setPendingRankingResult(stored);
      setRankingDialogOpen(true);
      preparedRunIdRef.current = stored.ticket.runId;
      return;
    }
    void requestRankingTicket();
  }, [hardMode, rankingMode.modeId, requestRankingTicket, startFromBoss]);

  useEffect(() => {
    if (!pendingRetry || retryChargingRef.current) return;
    if (!firebaseUser) {
      retryStatusRef.current = 'ログイン後にリトライできます';
      if (retryModalModeRef.current !== 'login') {
        retryModalModeRef.current = 'login';
        openAccountModal('login');
      }
      return;
    }
    if (profileLoading || !profile) {
      retryStatusRef.current = 'コインを確認しています…';
      return;
    }
    const freeRetry = profile.snowBreakoutPurchased || hasActiveTicket(profile, 'blue');
    if (!freeRetry && profile.coins < GAME_RETRY_COIN_COST) {
      retryStatusRef.current = 'コインが足りません';
      if (retryModalModeRef.current !== 'coin-purchase') {
        retryModalModeRef.current = 'coin-purchase';
        openAccountModal('coin-purchase');
      }
      return;
    }

    retryChargingRef.current = true;
    retryStatusRef.current = freeRetry ? 'リトライを準備しています…' : 'コイン1枚を消費しています…';
    const submitCharge = async (forceRefresh: boolean) => {
      const response = await fetch('/api/games/retry', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${await firebaseUser.getIdToken(forceRefresh)}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ retryId: pendingRetry.retryId, gameId: 'snow-breakout', expectedFree: freeRetry }),
      });
      const body = await response.json() as { error?: string; code?: string };
      return { response, body };
    };

    void (async () => {
      try {
        let submission = await submitCharge(false);
        if (submission.response.status === 401) submission = await submitCharge(true);
        if (submission.response.status === 401) {
          await signOut();
          retryModalModeRef.current = null;
          throw new Error('ログインの有効期限が切れました。');
        }
        if (!submission.response.ok) {
          if (submission.body.code === 'ENTITLEMENT_EXPIRED') {
            window.sessionStorage.removeItem(PENDING_RETRY_STORAGE_KEY);
            setPendingRetry(null);
            retryStatusRef.current = submission.body.error || '青チケットの期限が切れました。';
            return;
          }
          if (submission.body.code === 'INSUFFICIENT_COINS') {
            retryStatusRef.current = 'コインが足りません';
            retryModalModeRef.current = 'coin-purchase';
            openAccountModal('coin-purchase');
            return;
          }
          throw new Error(submission.body.error || 'リトライを開始できませんでした。');
        }

        const state = stateRef.current.phase === 'lost' ? stateRef.current : pendingRetry.gameState;
        stateRef.current = state;
        const frameTime = getGameFrameTime(state, performance.now());
        retryAfterGameOver(state, frameTime);
        window.sessionStorage.removeItem(PENDING_RETRY_STORAGE_KEY);
        retryStatusRef.current = null;
        retryModalModeRef.current = null;
        setPendingRetry(null);
        window.dispatchEvent(new Event(CLOSE_ACCOUNT_EVENT));
      } catch (error) {
        retryStatusRef.current = error instanceof Error ? error.message : 'リトライを開始できませんでした。';
      } finally {
        retryChargingRef.current = false;
      }
    })();
  }, [firebaseUser, pendingRetry, profile, profileLoading, signOut]);

  useEffect(() => {
    if ((!startFromBoss && !hardMode) || startModeAppliedRef.current || retryRestoredRef.current) return;
    startModeAppliedRef.current = true;
    const state = createGameState(logicalWidth, logicalHeight, performance.now());
    state.playerHp = 3;
    state.debugRun = startFromBoss;
    state.hardMode = hardMode;
    stateRef.current = state;
  }, [hardMode, logicalHeight, logicalWidth, startFromBoss]);

  useEffect(() => {
    let active = true;
    for (const [key, source] of Object.entries(ASSET_SOURCES) as [AssetKey, string][]) {
      const image = new Image();
      image.onload = () => {
        if (active) assetsRef.current[key] = image;
      };
      image.src = source;
    }
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current ?? new SnowBreakoutAudio();
    audioRef.current = audio;
    audio.preload();
    const syncVisibility = () => audio.syncMusic(musicTrackRef.current, stateRef.current.paused || document.hidden);
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      document.removeEventListener('visibilitychange', syncVisibility);
      audio.dispose();
      if (audioRef.current === audio) audioRef.current = null;
    };
  }, []);

  const render = useCallback((context: CanvasRenderingContext2D, viewport: GameCanvasViewport, frameTime: number) => {
    const state = stateRef.current;
    const gameFrameTime = getGameFrameTime(state, frameTime);
    context.imageSmoothingEnabled = false;
    if (!state.paused) {
      const debuffBefore = [state.paddleFrozenUntil, state.paddleStunnedUntil, state.paddleSlowedUntil];
      updateGame(state, viewport, gameFrameTime);
      const debuffAfter = [state.paddleFrozenUntil, state.paddleStunnedUntil, state.paddleSlowedUntil];
      if (debuffAfter.some((until, i) => until > debuffBefore[i] && debuffBefore[i] <= gameFrameTime)) state.audioEvents.push('playerDamage');
      const frameSounds = getSnowBreakoutFrameSounds(state.phase, state.countdownUntil, gameFrameTime, soundFrameRef.current);
      soundFrameRef.current = frameSounds.next;
      state.audioEvents.push(...frameSounds.effects);
      if (state.phase === 'boss-playing' && state.bossSkill === 'dance' && state.bossSkillActiveAt > 0 && gameFrameTime >= state.bossSkillActiveAt && danceSoundAtRef.current !== state.bossSkillActiveAt) {
        danceSoundAtRef.current = state.bossSkillActiveAt;
        state.audioEvents.push('specialAttack');
      }
    }
    musicTrackRef.current = getSnowBreakoutMusicTrack(state.phase, musicTrackRef.current);
    audioRef.current?.syncMusic(musicTrackRef.current, state.paused || document.hidden);
    if (state.audioEvents.length > 0) {
      audioRef.current?.playEffects(state.audioEvents);
      state.audioEvents.length = 0;
    }
    if (state.phase === 'won' && !state.hardMode && !state.debugRun && !hardUnlockRecordedRef.current
      && authResolved && (!firebaseUser || profileResolved)) {
      hardUnlockRecordedRef.current = true;
      if (firebaseUser) {
        if (!profile?.snowBreakoutHardUnlockedAt) {
          const completedState = state;
          void unlockSnowBreakoutHardMode().then(() => {
            if (stateRef.current === completedState) completedState.hardModeUnlockedNow = true;
          }).catch(() => {
            if (stateRef.current === completedState) hardUnlockErrorRef.current = true;
          });
        }
      } else if (!hasHardModeUnlockCookie(document.cookie)) {
        document.cookie = HARD_MODE_UNLOCK_COOKIE;
        state.hardModeUnlockedNow = true;
      }
    }
    const visualFrameTime = isRespawnCountdown(state) ? state.roadPauseStartedAt : gameFrameTime;
    drawBackground(context, state, viewport);
    drawCharacter(context, state, assetsRef.current, visualFrameTime);
    drawTutorialEnemies(context, state, assetsRef.current, visualFrameTime);
    drawRoadEnemies(context, state, assetsRef.current, visualFrameTime);
    drawBossEffects(context, state, assetsRef.current, viewport, visualFrameTime);
    drawHardBossAttacks(context, state, assetsRef.current, visualFrameTime);
    drawBlockSpawnEffect(context, state, visualFrameTime);
    drawBlocks(context, state, assetsRef.current, visualFrameTime);
    drawFallingPresents(context, state, assetsRef.current, visualFrameTime);
    drawPaddle(context, state, assetsRef.current, visualFrameTime);
    drawBall(context, state, assetsRef.current);
    drawTutorialMagicProjectiles(context, state, visualFrameTime);
    drawRoadProjectiles(context, state, assetsRef.current, visualFrameTime);
    drawHud(context, state, assetsRef.current, viewport);
    drawDamageFlash(context, state, viewport, gameFrameTime);
    drawPaddleStatusOverlay(context, state, viewport, visualFrameTime);
    drawScorePopups(context, state, viewport, visualFrameTime);
    drawStatusText(
      context,
      state,
      viewport,
      gameFrameTime,
      assetsRef.current,
      retryStatusRef.current,
      firebaseUser && profile ? profile.coins : null,
      profile?.snowBreakoutPurchased === true || (profile !== null && hasActiveTicket(profile, 'blue')),
    );
    if (state.phase === 'won' && hardUnlockErrorRef.current) {
      context.fillStyle = '#ff9da8';
      context.font = `18px ${viewport.fontFamily}`;
      context.textAlign = 'center';
      context.fillText('ハードモードの解放状態を保存できませんでした', viewport.width / 2, 514);
    }
    drawDialogue(context, state, viewport, visualFrameTime);
    drawPauseOverlay(context, state, viewport);
    if (state.phase === 'won' && !state.debugRun && preparedRunIdRef.current !== ticketRef.current?.runId) {
      window.setTimeout(() => saveCompletedRankingResult(state), 0);
    }
  }, [authResolved, firebaseUser, profile, profileResolved, saveCompletedRankingResult, unlockSnowBreakoutHardMode]);

  // WebKit may recognize click/touchend as activation even when pointerdown is not.
  // Only unlock playback here; the stage countdown still decides when to start BGM.
  const handleAudioActivation = useCallback(() => {
    const audio = audioRef.current ?? new SnowBreakoutAudio();
    audioRef.current = audio;
    audio.unlock();
  }, []);

  const handlePointerDown = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
    handleAudioActivation();
    const point = getPointerPosition(event, logicalWidth, logicalHeight);
    if (!point) return;
    const browserFrameTime = performance.now();
    const state = stateRef.current;

    if (state.phase === 'control-select') {
      const choseTop = pointIsInsideRect(point, CONTROL_CHOICE_TOP_RECT);
      const choseBottom = pointIsInsideRect(point, CONTROL_CHOICE_BOTTOM_RECT);
      if (!choseTop && !choseBottom) return;
      state.controlMethod = getSnowBreakoutControlMethod(state.controlSelectionDevice, choseTop ? 'top' : 'bottom');
      state.mouseTargetX = null;
      state.mouseTargetY = null;
      state.lastTouchX = null;
      state.lastTouchY = null;
      startSelectedGameMode(state, getGameFrameTime(state, browserFrameTime));
      if (event.pointerType === 'mouse' && state.controlMethod === 'follow') {
        state.mouseInside = true;
        state.mouseTargetX = point.x;
        state.mouseTargetY = point.y;
      }
      event.preventDefault();
      return;
    }

    if (state.phase === 'won') {
      if (state.debugRun) {
        resetToInitialState();
        return;
      }
      if (pointIsInsideRect(point, RANKING_BUTTON_RECT)) {
        const result = pendingRankingResult || saveCompletedRankingResult(state);
        if (result) setRankingDialogOpen(true);
        event.preventDefault();
        return;
      }
      if (pointIsInsideRect(point, SKIP_RANKING_BUTTON_RECT)) {
        returnToGameDetail();
        event.preventDefault();
      }
      return;
    }

    if (state.paused) {
      const choseTop = pointIsInsideRect(point, PAUSE_CONTROL_TOP_RECT);
      const choseBottom = pointIsInsideRect(point, PAUSE_CONTROL_BOTTOM_RECT);
      if (choseTop || choseBottom) {
        state.pendingControlMethod = getSnowBreakoutControlMethod(state.controlSelectionDevice, choseTop ? 'top' : 'bottom');
        event.preventDefault();
        return;
      }
      state.controlMethod = state.pendingControlMethod ?? state.controlMethod;
      state.pendingControlMethod = null;
      state.totalPausedDuration += browserFrameTime - state.pauseStartedAt;
      state.paused = false;
      state.pauseStartedAt = 0;
      state.lastTouchX = null;
      state.lastTouchY = null;
      state.mouseTargetX = state.controlMethod === 'follow' && event.pointerType === 'mouse' ? point.x : null;
      state.mouseTargetY = state.controlMethod === 'follow' && event.pointerType === 'mouse' ? point.y : null;
      event.preventDefault();
      return;
    }

    const insidePause = point.x >= PAUSE_BUTTON_RECT.x
      && point.x <= PAUSE_BUTTON_RECT.x + PAUSE_BUTTON_RECT.width
      && point.y >= PAUSE_BUTTON_RECT.y
      && point.y <= PAUSE_BUTTON_RECT.y + PAUSE_BUTTON_RECT.height;
    if (
      insidePause &&
      state.phase !== 'ready' &&
      state.phase !== 'lost'
    ) {
      state.paused = true;
      state.pendingControlMethod = state.controlMethod;
      state.pauseStartedAt = browserFrameTime;
      state.activePointerId = null;
      state.lastTouchX = null;
      state.lastTouchY = null;
      state.paddleVelocityX = 0;
      state.paddleVelocityY = 0;
      state.paddleMotionUntil = 0;
      state.paddleSweeps = [];
      event.preventDefault();
      return;
    }

    let frameTime = getGameFrameTime(state, browserFrameTime);

    if (state.phase === 'lost') {
      const insideRetry = point.x >= RETRY_BUTTON_RECT.x
        && point.x <= RETRY_BUTTON_RECT.x + RETRY_BUTTON_RECT.width
        && point.y >= RETRY_BUTTON_RECT.y
        && point.y <= RETRY_BUTTON_RECT.y + RETRY_BUTTON_RECT.height;
      if (!insideRetry) return;
      if (getControlSelectionDevice(event.pointerType) === 'mouse' && state.controlMethod === 'relative') {
        state.controlMethod = 'follow';
      }
      preparePaidRetry();
      event.preventDefault();
      return;
    }
    if (state.phase === 'ready') {
      state.phase = 'control-select';
      state.controlSelectionDevice = getControlSelectionDevice(event.pointerType);
      state.mouseTargetX = null;
      state.mouseTargetY = null;
      event.preventDefault();
      return;
    }
    recordPointerSample(point);
    if (event.pointerType === 'mouse' && state.controlMethod === 'follow') {
      state.mouseInside = true;
      state.mouseTargetX = point.x;
      state.mouseTargetY = point.y;
      event.preventDefault();
      return;
    }

    state.activePointerId = event.pointerId;
    if (state.controlMethod === 'relative') {
      state.lastTouchX = point.x;
      state.lastTouchY = point.y;
    } else if (state.controlMethod === 'point') {
      setPointPaddleTarget(state, point, logicalWidth, logicalHeight, frameTime);
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  }, [handleAudioActivation, logicalHeight, logicalWidth, pendingRankingResult, preparePaidRetry, recordPointerSample, resetToInitialState, returnToGameDetail, saveCompletedRankingResult]);

  const handlePointerMove = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    const state = stateRef.current;
    const isMouse = event.pointerType === 'mouse';
    if (isMouse && !state.mouseInside) return;
    if (!isMouse && state.activePointerId !== event.pointerId) return;

    const point = getPointerPosition(event, logicalWidth, logicalHeight);
    if (!point) return;
    if (isMouse) event.currentTarget.style.cursor = getGamePointerCursor(state, point);
    if (state.paused) return;
    if (!canControlPaddleWithPointer(state.phase)) return;
    recordPointerSample(point);
    if (isMouse && state.controlMethod === 'follow') {
      state.mouseTargetX = point.x;
      state.mouseTargetY = point.y;
    } else if (state.controlMethod === 'point') {
      if (state.activePointerId !== event.pointerId) return;
      setPointPaddleTarget(
        state,
        point,
        logicalWidth,
        logicalHeight,
        getGameFrameTime(state, performance.now()),
      );
    } else if (state.controlMethod === 'relative') {
      followTouchDelta(
        state,
        point,
        logicalWidth,
        logicalHeight,
        getGameFrameTime(state, performance.now()),
      );
    }
    event.preventDefault();
  }, [logicalHeight, logicalWidth, recordPointerSample]);

  const handlePointerEnd = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    if (event.isPrimary && event.type === 'pointerup') handleAudioActivation();
    if (stateRef.current.activePointerId !== event.pointerId) return;
    stateRef.current.activePointerId = null;
    stateRef.current.lastTouchX = null;
    stateRef.current.lastTouchY = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    event.preventDefault();
  }, [handleAudioActivation]);

  const handlePointerEnter = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return;
    const point = getPointerPosition(event, logicalWidth, logicalHeight);
    if (!point) return;
    stateRef.current.mouseInside = true;
    stateRef.current.mouseTargetX = point.x;
    stateRef.current.mouseTargetY = point.y;
    event.currentTarget.style.cursor = getGamePointerCursor(stateRef.current, point);
    if (stateRef.current.paused) return;
    if (!canControlPaddleWithPointer(stateRef.current.phase)) return;
    if (stateRef.current.controlMethod !== 'follow') {
      stateRef.current.mouseTargetX = null;
      stateRef.current.mouseTargetY = null;
    }
  }, [logicalHeight, logicalWidth]);

  const handlePointerLeave = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse') {
      event.currentTarget.style.cursor = 'default';
      stateRef.current.mouseInside = false;
      if (stateRef.current.controlMethod === 'follow') {
        stateRef.current.mouseTargetX = null;
        stateRef.current.mouseTargetY = null;
        stateRef.current.paddleVelocityX = 0;
        stateRef.current.paddleVelocityY = 0;
        stateRef.current.paddleMotionUntil = 0;
      }
    }
  }, []);

  return (
    <>
      <div
        className="browser-game-input-surface"
        onClick={handleAudioActivation}
        onTouchEnd={handleAudioActivation}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
      >
        <FixedGameCanvas
          logicalWidth={logicalWidth}
          logicalHeight={logicalHeight}
          ariaLabel="サンタ・クレースの挑戦。開始時からスマートフォンでスワイプ操作とタッチ操作、PCでカーソル操作とタッチ操作を選べます。"
          render={render}
          continuous
        />
      </div>
      {rankingDialogOpen ? (
        <SnowBreakoutRankingDialog
          result={pendingRankingResult}
          mode={rankingMode}
          onSubmitted={() => {
            try {
              window.sessionStorage.removeItem(PENDING_RANKING_STORAGE_KEY);
            } catch {
              // 登録は完了しているため、ストレージ削除の失敗だけは画面に出さない。
            }
          }}
          onClose={pendingRankingResult ? returnToGameDetail : () => setRankingDialogOpen(false)}
        />
      ) : null}
    </>
  );
}
