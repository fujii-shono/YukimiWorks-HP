export type SnowBreakoutBlockKind = 'pink' | 'gold' | 'violet' | 'star';

export type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type CapsuleCollision = {
  normalX: number;
  normalY: number;
  penetration: number;
};

export type SweptCapsuleCollision = CapsuleCollision & {
  paddleX: number;
  paddleY: number;
};

export const SNOW_BREAKOUT_BLOCK_HP: Record<SnowBreakoutBlockKind, number> = {
  pink: 1,
  gold: 3,
  violet: 4,
  star: 1,
};

export const BOSS_HITS_PER_COUNTERATTACK = 5;
export const BOSS_DESPERATION_HP_THRESHOLD = 15;
export const BOSS_MUSIC_STUN_DURATION = 300;
export const BOSS_BARRIER_Y = 264;
export const BOSS_OWNED_BALL_PADDLE_LOCK_DISTANCE = 110;
export const BOSS_CONTACT_DAMAGE_COOLDOWN = 700;
export const BOSS_CONTACT_DAMAGE_ZONE_PADDING = 72;
export const SNOW_BREAKOUT_BASE_BALL_SPEED = 420;
export const SNOW_BREAKOUT_COUNTERATTACK_SPEED = SNOW_BREAKOUT_BASE_BALL_SPEED * 1.5;
export const SNOW_BREAKOUT_RAPID_REFLECTION_SPEED = SNOW_BREAKOUT_BASE_BALL_SPEED * 1.3;
export const TUTORIAL_ONE_DIALOGUE_MESSAGE_DURATION = 2_200;
export const TUTORIAL_ONE_DIALOGUE_GAP_DURATION = 650;
export const TUTORIAL_ONE_DIALOGUE_MESSAGES = [
  'わたしサンタ・クレース！',
  '一緒に遊びましょ♪',
  'ボールを弾いてブロックを崩してね！',
] as const;
export const TUTORIAL_ONE_BLOCK_LAYOUT = Array.from({ length: 5 }, (_, index) => ({
  x: 37.5 + index * 93,
  y: 324,
  width: 84,
  height: 42,
  kind: 'pink' as const,
}));

export const TUTORIAL_ONE_BOSS_HINT_HITS = 5;
export const TUTORIAL_ONE_BOSS_SKIP_HITS = 15;
export const TUTORIAL_ONE_BOSS_HINT_MESSAGE = 'ブロックを壊してね？';
export const TUTORIAL_ONE_BOSS_SKIP_MESSAGE = '痛いって〜！';
export const TUTORIAL_ONE_CLEAR_MESSAGE = 'うまいうまい！';
export const TUTORIAL_TWO_BOSS_HINT_HITS = 10;
export const TUTORIAL_TWO_BOSS_SKIP_HITS = 30;
export const TUTORIAL_TWO_BOSS_HINT_MESSAGE = '敵を倒してね？';
export const TUTORIAL_THREE_SURVIVAL_DURATION = 6_000;
export const TUTORIAL_PRESENT_SPEED = 300;
export const ROAD_DURATION = 60_000;
export const ROAD_FIRST_ENEMY_SPAWN_DELAY = 1_500;
export const ROAD_DEFEAT_SPAWN_DELAY = 600;
export const ROAD_ENEMY_LIFETIME = 8_000;
export const ROAD_ENEMY_FADE_DURATION = 2_000;
export const ROAD_SPECIAL_TELEGRAPH_DURATION = 260;
export const ROAD_SLOW_DURATION = 1_000;
export const ROAD_FREEZE_DURATION = 500;
export const ROAD_SLOWED_PADDLE_SPEED = 180;
export const ENEMY_HEART_DOWNWARD_REFLECT_CHANCE = 0.3;
export const BOSS_MAX_HP = 100;
export const BOSS_PHASE_TWO_HP = 66;
export const BOSS_PHASE_THREE_HP = 33;
export const BOSS_ICICLE_INTERVAL = 9_000;
export const BOSS_DANCE_WAVE_DURATION = 800;
export const SNOW_BREAKOUT_SCORE = {
  gingerbreadDefeat: 10,
  stockingDefeat: 20,
  paddleReturn: 1,
  bossDefeat: 1_000,
} as const;

export function canAwardSnowBreakoutScore(phase: string) {
  return phase === 'road-playing' || phase === 'boss-playing';
}

export function getSnowBreakoutEnemyDefeatScore(kind: 'gingerbread' | 'stocking') {
  return kind === 'stocking'
    ? SNOW_BREAKOUT_SCORE.stockingDefeat
    : SNOW_BREAKOUT_SCORE.gingerbreadDefeat;
}

function createBossBlockRow(
  pattern: string,
  y: number,
): Array<Rect & { kind: SnowBreakoutBlockKind }> {
  const blockWidth = 84;
  const gap = 18;
  const totalWidth = pattern.length * blockWidth + (pattern.length - 1) * gap;
  const startX = (540 - totalWidth) / 2;
  return [...pattern].flatMap((symbol, index) => {
    const kind: SnowBreakoutBlockKind | null = symbol === 'p' ? 'pink'
      : symbol === 'g' ? 'gold'
        : symbol === 'v' ? 'violet'
          : symbol === 's' ? 'star'
            : null;
    return kind ? [{ x: startX + index * (blockWidth + gap), y, width: blockWidth, height: 42, kind }] : [];
  });
}

export const BOSS_PHASE_ONE_BLOCK_LAYOUT = [
  ...createBossBlockRow('ggvgg', 300),
  ...createBossBlockRow('pp pp', 350),
] as const;
export const BOSS_PHASE_TWO_BLOCK_LAYOUT = [
  ...createBossBlockRow('vvvvv', 300),
  ...createBossBlockRow('gg gg', 350),
] as const;
export const BOSS_PHASE_THREE_BLOCK_LAYOUT = [
  ...createBossBlockRow('vsssv', 300),
  ...createBossBlockRow('gvvvg', 350),
] as const;
export const HARD_BOSS_BLOCK_LAYOUTS = {
  1: [...createBossBlockRow('vvvvv', 300), ...createBossBlockRow('ggggg', 350)],
  2: [...createBossBlockRow('sssss', 300), ...createBossBlockRow('v v v', 350)],
  3: [...createBossBlockRow('sssss', 300), ...createBossBlockRow('ss ss', 350)],
} as const;

export function getNextHardBossSkill(phase: 1 | 2 | 3, currentSkill: string, barrierBroken = false) {
  if (phase === 1) {
    if (currentSkill === 'icicle-volley') return 'music' as const;
    if (currentSkill === 'music') return 'dance' as const;
    return 'icicle-volley' as const;
  }
  if (phase === 2) {
    if (currentSkill === 'present') return 'snow' as const;
    if (currentSkill === 'snow') return 'falling-icicle' as const;
    return 'present' as const;
  }
  if (barrierBroken) {
    if (currentSkill === 'none') return 'anger-cross' as const;
    if (currentSkill === 'anger-cross') return 'anger-center' as const;
    if (currentSkill === 'anger-center') return 'music-present' as const;
    if (currentSkill === 'music-present') return 'icicle-snow' as const;
    if (currentSkill === 'icicle-snow') return 'laser-flank' as const;
    return 'music-present' as const;
  }
  if (currentSkill === 'laser') return 'present' as const;
  if (currentSkill === 'present') return 'icicle-snow' as const;
  if (currentSkill === 'icicle-snow') return 'laser-flank' as const;
  return 'present' as const;
}

export function getHardLaserEndX(fromX: number, fromY: number, targetX: number, targetY: number, bottomY: number) {
  return fromX + (targetX - fromX) * (bottomY - fromY) / Math.max(1, targetY - fromY);
}

export function getHardLaserWidth(age: number, warning = 1_000, shot = 500, fullWidth = 20) {
  if (age < warning || age >= warning + shot) return 0;
  return fullWidth * (1 - (age - warning) / shot);
}

export function getHardBarrierBreakSchedule(startAt: number, messageDuration: number, actionDelay: number) {
  const ballReturnAt = startAt + messageDuration + actionDelay;
  return { ballReturnAt, laserStartAt: ballReturnAt + actionDelay };
}

export function getBossPhase(hitPoints: number) {
  if (hitPoints <= BOSS_PHASE_THREE_HP) return 3 as const;
  if (hitPoints <= BOSS_PHASE_TWO_HP) return 2 as const;
  return 1 as const;
}

export function getBossDamage(source: 'magic' | 'heart' | 'golden'): number {
  if (source === 'magic') return getReflectedProjectileDamage(getBossDamage('heart'));
  return source === 'golden' ? 2 : 1;
}

export function getBossDanceRotation(elapsedMilliseconds: number, duration = 12_000) {
  const progress = Math.min(1, Math.max(0, elapsedMilliseconds / Math.max(1, duration)));
  return progress * Math.PI * 2;
}

export function shouldRestoreBossDanceRotation(
  skill: string,
  frameTime: number,
  skillActiveAt: number,
  rotationStartedAt: number,
  rotationUntil: number,
  duration = 12_000,
  waveDuration = BOSS_DANCE_WAVE_DURATION,
) {
  const rotationActiveAt = skillActiveAt + waveDuration;
  return skill === 'dance'
    && frameTime >= rotationActiveAt
    && frameTime < rotationActiveAt + duration
    && (rotationStartedAt <= 0 || rotationUntil <= frameTime);
}

export function getBossNotePosition(
  centerX: number,
  centerY: number,
  baseAngle: number,
  clockwise: boolean,
  elapsedMilliseconds: number,
) {
  const elapsedSeconds = Math.max(0, elapsedMilliseconds) / 1_000 * BOSS_NOTE_SPEED_MULTIPLIER;
  const radius = elapsedSeconds * 230;
  const curveDirection = clockwise ? 1 : -1;
  const lateralCurve = Math.sin(elapsedSeconds * 3.1) * (70 + elapsedSeconds * 32)
    * curveDirection;
  const forwardX = Math.cos(baseAngle) * radius;
  const forwardY = Math.sin(baseAngle) * radius;
  return {
    x: centerX + forwardX + Math.cos(baseAngle + Math.PI / 2) * lateralCurve,
    y: centerY + forwardY + Math.sin(baseAngle + Math.PI / 2) * lateralCurve,
    radius,
  };
}

export const BOSS_NOTE_SPEED_MULTIPLIER = 0.85;

export function getBossNoteSpawnInterval(hardMode: boolean) {
  return hardMode ? 1_400 : 700;
}

export function canBossEmitNote(hardMode: boolean, phase: 0 | 1 | 2 | 3, skill: string) {
  return skill === 'music' || (hardMode && (skill === 'music-present' || (phase === 3 && skill === 'dance')));
}

export function getNextBossSkill(phase: 2 | 3, currentSkill: string) {
  if (phase === 2) {
    if (currentSkill === 'present') return 'snow' as const;
    if (currentSkill === 'snow') return 'music' as const;
    return 'none' as const;
  }

  if (currentSkill === 'wait') return 'dance' as const;
  if (currentSkill === 'dance' || currentSkill === 'music') return 'heavy-present' as const;
  if (currentSkill === 'heavy-present') return 'snow' as const;
  if (currentSkill === 'snow') return 'music' as const;
  return 'wait' as const;
}

export function getNextBossBarrierSkill(currentSkill: string) {
  if (currentSkill === 'dance') return 'falling-icicle' as const;
  if (currentSkill === 'falling-icicle') return 'icicle-volley' as const;
  return 'dance' as const;
}

export function shouldStartBossDesperation(remainingHp: number, alreadyStarted: boolean) {
  return remainingHp <= BOSS_DESPERATION_HP_THRESHOLD && !alreadyStarted;
}

export function getLoopingBossBlockPosition(
  currentX: number,
  distance: number,
  viewportWidth: number,
  loopWidth: number,
) {
  const movedX = currentX + distance;
  if (movedX < viewportWidth) return { x: movedX, wrapped: false };
  return { x: movedX - loopWidth, wrapped: true };
}

export function getBossDesperationBlockPositions(blockWidth: number) {
  const spacing = blockWidth * 2;
  return [-spacing, 0, spacing, spacing * 2];
}

export function shouldPreserveBossEnemiesForPhase(_phase: 2 | 3) {
  return false;
}

export function shouldPreserveBossEnemyAtPhaseChange(
  _phase: 2 | 3,
  _hasCompletedSpawn: boolean,
) {
  return false;
}

export function getPresentVelocityYAfterGravity(
  currentVelocityY: number,
  gravity: number,
  deltaTime: number,
) {
  return currentVelocityY + gravity * Math.max(0, deltaTime);
}

export function getNextBossPostBarrierSkill(currentSkill: string) {
  if (currentSkill === 'heavy-present') return 'music' as const;
  if (currentSkill === 'music') return 'snow' as const;
  if (currentSkill === 'snow') return 'icicle-volley' as const;
  return 'heavy-present' as const;
}

export function forceUpwardPaddleReturnY(velocityY: number, forceUpward: boolean) {
  return forceUpward && velocityY > 0 ? -velocityY : velocityY;
}

export function canBossUseIcicleDuringSkill(skill: string) {
  return !['present', 'heavy-present', 'snow', 'music', 'dance'].includes(skill);
}

export function getEnemySpecialRepeatInterval(kind: 'gingerbread' | 'stocking') {
  return kind === 'stocking' ? 7_000 : 5_000;
}

export function shouldApplyBossLaunchedBallCollision(bossLaunched: boolean) {
  return !bossLaunched;
}

export function shouldLockPaddleBelowOwnedBall(
  hasAliveBlocks: boolean,
  velocityY: number,
) {
  return hasAliveBlocks && velocityY > 0;
}

export function shouldReflectMagicProjectileAtPaddle(paddleContactLocked: boolean) {
  return !paddleContactLocked;
}

export function shouldPresentCollideWithTargets(armedByPaddle: boolean) {
  return armedByPaddle;
}

export function shouldThrowHeldBallWhenPresentStarts(
  skill: string,
) {
  return skill === 'heavy-present';
}

export function shouldFadeBossCombatantsForSkill(skill: string) {
  return skill === 'present' || skill === 'heavy-present';
}

export function getBallSpeedAfterPaddleReturn(wasBossLaunched: boolean, currentSpeed: number) {
  return wasBossLaunched ? SNOW_BREAKOUT_BASE_BALL_SPEED : currentSpeed;
}

export function getRetryLaunchVelocity(
  originX: number,
  originY: number,
  blocks: readonly Rect[],
  speed = SNOW_BREAKOUT_BASE_BALL_SPEED,
) {
  const target = blocks.reduce<Rect | null>((nearest, block) => {
    if (!nearest) return block;
    const blockX = block.x + block.width / 2;
    const blockY = block.y + block.height / 2;
    const nearestX = nearest.x + nearest.width / 2;
    const nearestY = nearest.y + nearest.height / 2;
    const blockDistance = (blockX - originX) ** 2 + (blockY - originY) ** 2;
    const nearestDistance = (nearestX - originX) ** 2 + (nearestY - originY) ** 2;
    return blockDistance < nearestDistance ? block : nearest;
  }, null);
  const directionX = target ? target.x + target.width / 2 - originX : 205;
  const directionY = target ? target.y + target.height / 2 - originY : -300;
  const directionLength = Math.hypot(directionX, directionY) || 1;
  const launchSpeed = Math.max(1, speed);
  return {
    x: directionX / directionLength * launchSpeed,
    y: directionY / directionLength * launchSpeed,
  };
}

export function rotateVector(x: number, y: number, radians: number) {
  const cosine = Math.cos(radians);
  const sine = Math.sin(radians);
  return {
    x: x * cosine - y * sine,
    y: x * sine + y * cosine,
  };
}

export function getPaddleMinimumY(
  _boss: Rect,
  blocks: readonly Rect[],
  ownedBallUnlockY = 0,
) {
  const blockBottom = blocks.length > 0
    ? Math.max(...blocks.map((block) => block.y + block.height))
    : 0;
  return Math.max(blockBottom, ownedBallUnlockY);
}

export function shouldForceBallBelowBarrier(
  ballY: number,
  ballRadius: number,
  barrierY: number,
  barrierHeight: number,
) {
  return ballY - ballRadius <= barrierY + barrierHeight;
}

export function getHeavyPresentLaunchVelocity(horizontalDirection: number, launchSpeed: number) {
  return getPresentPaddleReturnVelocity(horizontalDirection, launchSpeed, 280);
}

export function getPresentPaddleReturnVelocity(
  horizontalDirection: number,
  launchSpeed: number,
  minimumUpwardSpeed: number,
) {
  const speed = Math.max(1, launchSpeed);
  const upward = Math.max(0, Math.min(speed, minimumUpwardSpeed));
  const maximumHorizontal = Math.sqrt(Math.max(0, speed * speed - upward * upward));
  const horizontal = Math.max(-maximumHorizontal, Math.min(horizontalDirection, maximumHorizontal));
  return {
    x: horizontal,
    y: -Math.sqrt(Math.max(0, speed * speed - horizontal * horizontal)),
  };
}

export function getClearScreenFadeAlpha(elapsedMilliseconds: number, duration = 1_600) {
  return Math.min(1, Math.max(0, elapsedMilliseconds / Math.max(1, duration)));
}

export function getCountdownFadeAlpha(
  frameTime: number,
  countdownUntil: number,
  countdownDuration = 3_000,
  fadeDuration = 500,
) {
  const startedAt = countdownUntil - countdownDuration;
  return Math.min(1, Math.max(0, (frameTime - startedAt) / Math.max(1, fadeDuration)));
}

export function getConsecutiveBossHitCount(
  currentCount: number,
  previousHitAt: number,
  currentHitAt: number,
  intervalMilliseconds: number,
) {
  if (previousHitAt <= 0 || currentHitAt - previousHitAt > intervalMilliseconds) return 1;
  return currentCount + 1;
}

export function getBossDownwardReflectionVelocity(
  directionRandom: number,
  angleRandom: number,
  speed: number,
) {
  const horizontalRatio = 0.42 + Math.max(0, Math.min(1, angleRandom)) * 0.3;
  const direction = directionRandom < 0.5 ? -1 : 1;
  return {
    x: direction * Math.max(1, speed) * horizontalRatio,
    y: Math.max(1, speed) * Math.sqrt(1 - horizontalRatio * horizontalRatio),
  };
}

export function getTutorialOneDialogue(elapsedMilliseconds: number) {
  const elapsed = Math.max(0, elapsedMilliseconds);
  const stepDuration = TUTORIAL_ONE_DIALOGUE_MESSAGE_DURATION + TUTORIAL_ONE_DIALOGUE_GAP_DURATION;
  const messageIndex = Math.floor(elapsed / stepDuration);
  const stepElapsed = elapsed % stepDuration;

  if (messageIndex >= TUTORIAL_ONE_DIALOGUE_MESSAGES.length) {
    return { message: null, complete: true } as const;
  }

  return {
    message: stepElapsed < TUTORIAL_ONE_DIALOGUE_MESSAGE_DURATION
      ? TUTORIAL_ONE_DIALOGUE_MESSAGES[messageIndex]
      : null,
    complete: false,
  } as const;
}

export function isTutorialOneComplete(blocks: readonly { alive: boolean }[]) {
  return blocks.length > 0 && blocks.every((block) => !block.alive);
}

export function getTutorialOneBossReaction(hitCount: number) {
  if (hitCount >= TUTORIAL_ONE_BOSS_SKIP_HITS) {
    return { message: TUTORIAL_ONE_BOSS_SKIP_MESSAGE, completesTutorial: true } as const;
  }
  if (hitCount === TUTORIAL_ONE_BOSS_HINT_HITS) {
    return { message: TUTORIAL_ONE_BOSS_HINT_MESSAGE, completesTutorial: false } as const;
  }
  return null;
}

export function getTutorialTwoBossReaction(hitCount: number) {
  if (hitCount >= TUTORIAL_TWO_BOSS_SKIP_HITS) {
    return { message: TUTORIAL_ONE_BOSS_SKIP_MESSAGE, completesTutorial: true } as const;
  }
  if (hitCount === TUTORIAL_TWO_BOSS_HINT_HITS) {
    return { message: TUTORIAL_TWO_BOSS_HINT_MESSAGE, completesTutorial: false } as const;
  }
  return null;
}

export function getTutorialOneBossReturnVelocity(velocityX: number, velocityY: number) {
  const speed = Math.max(1, Math.hypot(velocityX, velocityY));
  const horizontal = Math.max(-speed * 0.55, Math.min(velocityX, speed * 0.55));
  return {
    x: horizontal,
    y: Math.sqrt(Math.max(0, speed * speed - horizontal * horizontal)),
  };
}

export function getEaseOutCubicProgress(progress: number) {
  const clamped = Math.max(0, Math.min(1, progress));
  return 1 - (1 - clamped) ** 3;
}

export function getEaseInCubicProgress(progress: number) {
  const clamped = Math.max(0, Math.min(1, progress));
  return clamped ** 3;
}

export function getBossDefeatTiltRadians(
  elapsedMilliseconds: number,
  tiltStartedAt: number,
  tiltDuration: number,
  maximumRadians: number,
) {
  const elapsed = Math.max(0, elapsedMilliseconds - tiltStartedAt);
  const progress = getEaseOutCubicProgress(elapsed / Math.max(1, tiltDuration));
  return maximumRadians * progress;
}

export function getBossDefeatReturnTiltRadians(
  elapsedMilliseconds: number,
  returnDuration: number,
  maximumRadians: number,
) {
  const progress = Math.max(0, Math.min(1, elapsedMilliseconds / Math.max(1, returnDuration)));
  const easedProgress = progress * progress * (3 - 2 * progress);
  return maximumRadians * (1 - easedProgress);
}

export function getPhasePaddleReturnPosition(
  startX: number,
  startY: number,
  targetX: number,
  targetY: number,
  elapsedMilliseconds: number,
  durationMilliseconds: number,
) {
  const progress = getEaseOutCubicProgress(
    elapsedMilliseconds / Math.max(1, durationMilliseconds),
  );
  return {
    x: startX + (targetX - startX) * progress,
    y: startY + (targetY - startY) * progress,
    complete: progress >= 1,
  };
}

export function getBossPhaseThreeOpeningStep(
  frameTime: number,
  blockSpawnedAt: number,
  barrierSpawnedAt: number,
  spawnDuration: number,
) {
  if (frameTime - blockSpawnedAt < spawnDuration) return 'blocks-spawning' as const;
  if (barrierSpawnedAt <= 0) return 'start-barrier' as const;
  if (frameTime - barrierSpawnedAt < spawnDuration) return 'barrier-spawning' as const;
  return 'ready-to-throw' as const;
}

export function shouldCommitProjectileUpdate(
  updateStartedAtResetVersion: number,
  currentResetVersion: number,
) {
  return updateStartedAtResetVersion === currentResetVersion;
}

export function getFloatingBallTakePosition(
  startX: number,
  startY: number,
  targetX: number,
  targetY: number,
  elapsedMilliseconds: number,
  durationMilliseconds: number,
) {
  const elapsed = Math.max(0, elapsedMilliseconds);
  const progress = getEaseOutCubicProgress(elapsed / Math.max(1, durationMilliseconds));
  const floatingEnvelope = Math.sin(progress * Math.PI);
  return {
    x: startX + (targetX - startX) * progress
      + Math.sin(elapsed / 170) * 5 * floatingEnvelope,
    y: progress >= 1
      ? targetY + Math.sin(elapsed / 430) * 5
      : startY + (targetY - startY) * progress
        + Math.cos(elapsed / 210) * 4 * floatingEnvelope,
    complete: progress >= 1,
  };
}

export function areTutorialEnemiesDefeated(enemies: readonly { gone: boolean }[]) {
  return enemies.length > 0 && enemies.every((enemy) => enemy.gone);
}

export function getTutorialTwoShotVelocities(
  deltaX: number,
  deltaY: number,
  speed: number,
  spreadRadians = 0.12,
) {
  const baseAngle = Math.atan2(deltaY, deltaX);
  return [-spreadRadians, spreadRadians].map((offset) => ({
    x: Math.cos(baseAngle + offset) * speed,
    y: Math.sin(baseAngle + offset) * speed,
  }));
}

export function getBossMagicVolleyVelocities(deltaX: number, deltaY: number, speed = 250) {
  const angle = Math.atan2(Math.max(120, deltaY), deltaX);
  return [-0.24, 0, 0.24].map((offset) => ({
    x: Math.cos(angle + offset) * speed,
    y: Math.sin(angle + offset) * speed,
  }));
}

export function getAimedSnowflakeVelocity(deltaX: number, deltaY: number, speed = 190) {
  const downwardY = Math.max(50, deltaY);
  const scale = speed / Math.hypot(deltaX, downwardY);
  return { x: deltaX * scale, y: downwardY * scale };
}

export function getNextBossRangedShot(current: 'magic' | 'snowflake') {
  return current === 'magic' ? 'snowflake' as const : 'magic' as const;
}

export function getBossRangedShotKind(
  hardMode: boolean,
  phase: 0 | 1 | 2 | 3,
  skill: string,
  nextShot: 'magic' | 'snowflake',
) {
  if (!hardMode && skill === 'snow') return nextShot;
  if (!hardMode && phase === 1) return nextShot;
  return 'magic' as const;
}

export type SnowBreakoutControlMethod = 'relative' | 'follow' | 'point';

export function getSnowBreakoutControlMethod(device: 'mouse' | 'touch', choice: 'top' | 'bottom'): SnowBreakoutControlMethod {
  return choice === 'bottom' ? 'point' : device === 'mouse' ? 'follow' : 'relative';
}

export function createSnowBreakoutRetryId(cryptoSource: Crypto) {
  if (typeof cryptoSource.randomUUID === 'function') return cryptoSource.randomUUID();
  const bytes = cryptoSource.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function canBossFireRangedAttack(
  phase: 0 | 1 | 2 | 3,
  skill: string,
  frameTime: number,
  activeAt: number,
  messageUntil: number,
  duration: number,
) {
  if (phase === 0 || frameTime < activeAt || frameTime < messageUntil) return false;
  if (phase === 1 && skill === 'none') return true;
  return skill !== 'none' && skill !== 'wait' && skill !== 'barrier-break'
    && frameTime < activeAt + duration;
}

export function hasCompletedTutorialThreeSurvival(elapsedMilliseconds: number) {
  return elapsedMilliseconds >= TUTORIAL_THREE_SURVIVAL_DURATION;
}

export function getTutorialCompleteSnowSpeedMultiplier(elapsedMilliseconds: number) {
  const progress = Math.min(1, Math.max(0, elapsedMilliseconds / 1_500));
  return 1 + progress ** 2 * 5;
}

export function getTutorialPresentLaunchVelocity(
  randomValue: number,
  speed = TUTORIAL_PRESENT_SPEED,
  angleRandomValue = randomValue,
) {
  const clamped = Math.max(0, Math.min(1, randomValue));
  const clampedAngle = Math.max(0, Math.min(1, angleRandomValue));
  const direction = clamped < 0.5 ? -1 : 1;
  const downwardAngle = 0.42 + clampedAngle * 0.13;
  return {
    x: Math.cos(downwardAngle) * speed * direction,
    y: Math.sin(downwardAngle) * speed,
  };
}

export function getRoadProgress(elapsedMilliseconds: number) {
  return Math.min(1, Math.max(0, elapsedMilliseconds / ROAD_DURATION));
}

export function getRoadOpeningEnemyPositions(
  enemies: readonly { targetX: number; targetY: number; gone: boolean }[],
) {
  return enemies
    .filter((enemy) => !enemy.gone)
    .map((enemy) => ({ x: enemy.targetX, y: enemy.targetY }));
}

export function getRoadRemainingSeconds(elapsedMilliseconds: number) {
  return Math.max(0, Math.ceil((ROAD_DURATION - Math.max(0, elapsedMilliseconds)) / 1_000));
}

export function getRoadSpecialAttackChance(
  elapsedMilliseconds: number,
  hardMode = false,
  kind: 'gingerbread' | 'stocking' = 'stocking',
) {
  if (hardMode && kind === 'gingerbread') return 1;
  return 0.3 + getRoadProgress(elapsedMilliseconds) * 0.5;
}

export const HARD_CRYSTAL_SPAWN_INTERVAL = 1_500;
export const HARD_CRYSTAL_DRIFT_AMPLITUDE = 24;

export function getHardCrystalSpawnX(spawnIndex: number, randomValue: number, width: number) {
  const lanes = 5;
  const margin = 25;
  const lane = (Math.max(0, Math.floor(spawnIndex)) * 3) % lanes;
  const unit = (lane + Math.max(0, Math.min(1, randomValue))) / lanes;
  return margin + unit * (width - margin * 2);
}

export function getHardFallingIcicleSpeed(elapsedMilliseconds: number) {
  return Math.min(1_500, 220 + Math.max(0, elapsedMilliseconds) / 1_000 * 400);
}

export const HARD_FALLING_ICICLE_SLOW_DURATION = 1_200;
export const HARD_FALLING_ICICLE_SLOW_SPEED = 30;

export function getHardFallingIcicleAttackSpeed(elapsedMilliseconds: number) {
  if (elapsedMilliseconds < HARD_FALLING_ICICLE_SLOW_DURATION) return HARD_FALLING_ICICLE_SLOW_SPEED;
  return getHardFallingIcicleSpeed(elapsedMilliseconds - HARD_FALLING_ICICLE_SLOW_DURATION);
}

export function getHardLaserFlankXs(targetX: number, width: number, paddleWidth: number) {
  const offset = paddleWidth;
  const clamp = (x: number) => Math.max(20, Math.min(width - 20, x));
  return [clamp(targetX - offset), clamp(targetX + offset)];
}

export function getHardPresentLaunchVelocity(
  directionRandom: number,
  angleRandom: number,
  speed = TUTORIAL_PRESENT_SPEED,
) {
  const direction = directionRandom < 0.5 ? -1 : 1;
  const angle = 0.6 + Math.max(0, Math.min(1, angleRandom)) * 0.65;
  return { x: Math.cos(angle) * speed * direction, y: Math.sin(angle) * speed };
}

export function isHardBluePresent(randomValue: number) {
  return randomValue < 1 / 3;
}

export function getBossPresentSpawnY(boss: Pick<Rect, 'y' | 'height'>) {
  return boss.y + boss.height * 0.57;
}

export function getBossFallingIcicleDuration(hardMode: boolean) {
  return hardMode ? 12_000 : 5_000;
}

export function canFinishHardFallingIcicleAttack(elapsedMilliseconds: number, remainingIcicles: number) {
  return elapsedMilliseconds >= getBossFallingIcicleDuration(true) && remainingIcicles === 0;
}

export function getHardBossSkillMessage(phase: 1 | 2 | 3, skill: string) {
  if (skill === 'music') return '一緒に歌おう！';
  if (skill === 'dance') return phase === 1 ? '楽しいね！' : '楽しんでる〜？♪';
  if (skill === 'snow') return '雪がきれいね☆';
  if (skill === 'falling-icicle' && phase === 2) return 'つららに気を付けて♪';
  if (skill === 'present' || skill === 'music-present') return phase === 2
    ? 'プレゼント、いっぱいあげちゃう！'
    : '青いプレゼントに注意してね♪';
  if (skill === 'anger-cross') return 'もー怒った！';
  return null;
}

export function shouldUseEnemySpecialAttack(isSpawnAttack: boolean, specialSelected: boolean) {
  return isSpawnAttack && specialSelected;
}

export function shouldTriggerEnemySpecialAttack(randomValue: number, chance: number) {
  return randomValue < Math.min(1, Math.max(0, chance));
}

export function shouldReflectHeartBallDownward(
  randomValue: number,
  chance = ENEMY_HEART_DOWNWARD_REFLECT_CHANCE,
) {
  return randomValue < chance;
}

export function getRoadEnemySpawnInterval(elapsedMilliseconds: number) {
  const progress = getRoadProgress(elapsedMilliseconds);
  const firstInterval = 3_400;
  const lastInterval = 1_600;
  return firstInterval + (lastInterval - firstInterval) * progress;
}

export function getAcceleratedRoadEnemySpawnAt(
  scheduledAt: number,
  defeatedAt: number,
  delay = ROAD_DEFEAT_SPAWN_DELAY,
) {
  return Math.min(scheduledAt, defeatedAt + delay);
}

export function shouldApplyReflectedProjectileCollision(
  friendly: boolean,
  attackLockedUntilPaddle: boolean,
) {
  return friendly && !attackLockedUntilPaddle;
}

export function formatSnowBreakoutClearTime(milliseconds: number, debugRun = false) {
  if (debugRun) return '（デバッグ用 00:00）';
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1_000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function getRoadTripleShotVelocities(
  baseAngle: number,
  speed = 180,
  spacingRadians = Math.PI * 2 / 3,
) {
  return [-spacingRadians, 0, spacingRadians].map((offset) => ({
    x: Math.cos(baseAngle + offset) * speed,
    y: Math.sin(baseAngle + offset) * speed,
  }));
}

export function shouldKeepRoadProjectileInView(
  x: number,
  y: number,
  radius: number,
  width: number,
  height: number,
) {
  const spawnMargin = 60;
  return y + radius >= -spawnMargin && y - radius <= height
    && x + radius >= 0 && x - radius <= width;
}

export function getBossIcicleVolleyVelocities(
  randomValue: number,
  speed = 190,
) {
  const angleGap = Math.PI / 4;
  const centerAngle = Math.PI / 2
    + (Math.max(0, Math.min(1, randomValue)) - 0.5) * Math.PI / 9;
  return [-1, 0, 1].map((offset) => {
    const angle = centerAngle + offset * angleGap;
    return {
      x: Math.cos(angle) * speed,
      y: Math.sin(angle) * speed,
    };
  });
}

export function getStockingIcicleVelocities(hardRoad: boolean, randomValue: number) {
  return hardRoad
    ? getBossIcicleVolleyVelocities(randomValue)
    : getRoadTripleShotVelocities(randomValue * Math.PI * 2);
}

export function getRandomDownwardVelocity(randomValue: number, speed: number) {
  const angle = Math.max(0, Math.min(1, randomValue)) * Math.PI;
  return {
    x: Math.cos(angle) * speed,
    y: Math.sin(angle) * speed,
  };
}

export function getSlowedPaddlePosition(
  currentX: number,
  currentY: number,
  targetX: number,
  targetY: number,
  elapsedMilliseconds: number,
  maximumSpeed = ROAD_SLOWED_PADDLE_SPEED,
) {
  const deltaX = targetX - currentX;
  const deltaY = targetY - currentY;
  const distance = Math.hypot(deltaX, deltaY);
  const maximumDistance = maximumSpeed * Math.max(0, elapsedMilliseconds) / 1_000;
  if (distance <= maximumDistance || distance === 0) return { x: targetX, y: targetY };
  const scale = maximumDistance / distance;
  return {
    x: currentX + deltaX * scale,
    y: currentY + deltaY * scale,
  };
}

export function getSnowBreakoutDamage(kind: SnowBreakoutBlockKind, golden: boolean) {
  if (kind === 'star') return golden ? 10 : 1;
  return golden ? 2 : 1;
}

export function getReflectedMagicBlockDamage(kind: SnowBreakoutBlockKind) {
  return getReflectedProjectileDamage(getSnowBreakoutDamage(kind, false));
}

export function getReflectedProjectileDamage(heartBallDamage: number) {
  return heartBallDamage / 2;
}

export function reduceSnowBreakoutPlayerHp(currentHp: number) {
  return Math.max(0, currentHp - 1);
}

export function shouldTriggerBossCounterattack(hitsSincePaddleReturn: number, remainingBossHp: number) {
  return hitsSincePaddleReturn >= BOSS_HITS_PER_COUNTERATTACK && remainingBossHp > 0;
}

export function shouldKeepGoldenBall(
  currentTime: number,
  goldenUntil: number,
  overlapsProtectedTarget: boolean,
) {
  return currentTime < goldenUntil || overlapsProtectedTarget;
}

export function circleIntersectsRect(
  circleX: number,
  circleY: number,
  radius: number,
  rect: Rect,
) {
  const nearestX = Math.max(rect.x, Math.min(circleX, rect.x + rect.width));
  const nearestY = Math.max(rect.y, Math.min(circleY, rect.y + rect.height));
  const deltaX = circleX - nearestX;
  const deltaY = circleY - nearestY;
  return deltaX * deltaX + deltaY * deltaY <= radius * radius;
}

export function isBallInBossContactDamageZone(
  ballX: number,
  ballY: number,
  ballRadius: number,
  boss: Rect,
  padding = BOSS_CONTACT_DAMAGE_ZONE_PADDING,
) {
  return circleIntersectsRect(ballX, ballY, ballRadius, {
    x: boss.x - padding,
    y: boss.y - padding,
    width: boss.width + padding * 2,
    height: boss.height + padding * 2,
  });
}

export function canApplyBossContactDamage(frameTime: number, cooldownUntil: number) {
  return cooldownUntil <= 0 || frameTime >= cooldownUntil;
}

function rectanglesOverlap(first: Rect, second: Rect) {
  return (
    first.x < second.x + second.width &&
    first.x + first.width > second.x &&
    first.y < second.y + second.height &&
    first.y + first.height > second.y
  );
}

export function horizontalCapsuleIntersectsRect(capsule: Rect, rect: Rect) {
  const radius = capsule.height / 2;
  const centerY = capsule.y + radius;
  const centerRect: Rect = {
    x: capsule.x + radius,
    y: capsule.y,
    width: Math.max(0, capsule.width - radius * 2),
    height: capsule.height,
  };
  if (rectanglesOverlap(centerRect, rect)) return true;
  return (
    circleIntersectsRect(capsule.x + radius, centerY, radius, rect) ||
    circleIntersectsRect(capsule.x + capsule.width - radius, centerY, radius, rect)
  );
}

export function getPaddleFollowTarget(
  pointerX: number,
  pointerY: number,
  fieldWidth: number,
  fieldHeight: number,
  paddleWidth: number,
  paddleHeight: number,
  blockedRects: Rect[],
) {
  const clampedPointerX = Math.max(paddleWidth / 2, Math.min(fieldWidth - paddleWidth / 2, pointerX));
  const clampedPointerY = Math.max(paddleHeight / 2, Math.min(fieldHeight - paddleHeight / 2, pointerY));
  const target: Rect = {
    x: clampedPointerX - paddleWidth / 2,
    y: clampedPointerY - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
  };
  if (
    target.x < 0 ||
    target.y < 0 ||
    target.x + target.width > fieldWidth ||
    target.y + target.height > fieldHeight ||
    blockedRects.some((rect) => horizontalCapsuleIntersectsRect(target, rect))
  ) {
    return null;
  }
  return { x: target.x, y: target.y };
}

export function getPaddleDeltaTarget(
  paddleX: number,
  paddleY: number,
  deltaX: number,
  deltaY: number,
  fieldWidth: number,
  fieldHeight: number,
  paddleWidth: number,
  paddleHeight: number,
  blockedRects: Rect[],
) {
  return getPaddleSlidingTarget(
    paddleX,
    paddleY,
    paddleX + paddleWidth / 2 + deltaX,
    paddleY + paddleHeight / 2 + deltaY,
    fieldWidth,
    fieldHeight,
    paddleWidth,
    paddleHeight,
    blockedRects,
  );
}

export function getPaddleSlidingTarget(
  paddleX: number,
  paddleY: number,
  pointerX: number,
  pointerY: number,
  fieldWidth: number,
  fieldHeight: number,
  paddleWidth: number,
  paddleHeight: number,
  blockedRects: Rect[],
) {
  const direct = getPaddleFollowTarget(
    pointerX,
    pointerY,
    fieldWidth,
    fieldHeight,
    paddleWidth,
    paddleHeight,
    blockedRects,
  );
  if (direct) return direct;

  const horizontal = getPaddleFollowTarget(
    pointerX,
    paddleY + paddleHeight / 2,
    fieldWidth,
    fieldHeight,
    paddleWidth,
    paddleHeight,
    blockedRects,
  );
  if (horizontal && (horizontal.x !== paddleX || horizontal.y !== paddleY)) return horizontal;

  const vertical = getPaddleFollowTarget(
    paddleX + paddleWidth / 2,
    pointerY,
    fieldWidth,
    fieldHeight,
    paddleWidth,
    paddleHeight,
    blockedRects,
  );
  if (vertical && (vertical.x !== paddleX || vertical.y !== paddleY)) return vertical;
  return null;
}

export function getHorizontalCapsuleCollision(
  circleX: number,
  circleY: number,
  circleRadius: number,
  capsule: Rect,
  velocityX: number,
  velocityY: number,
): CapsuleCollision | null {
  const capsuleRadius = capsule.height / 2;
  const centerY = capsule.y + capsuleRadius;
  const segmentStart = capsule.x + capsuleRadius;
  const segmentEnd = capsule.x + capsule.width - capsuleRadius;
  const nearestX = Math.max(segmentStart, Math.min(circleX, segmentEnd));
  const deltaX = circleX - nearestX;
  const deltaY = circleY - centerY;
  const combinedRadius = circleRadius + capsuleRadius;
  const distanceSquared = deltaX * deltaX + deltaY * deltaY;
  if (distanceSquared > combinedRadius * combinedRadius) return null;

  if (distanceSquared > 0.0001) {
    const distance = Math.sqrt(distanceSquared);
    return {
      normalX: deltaX / distance,
      normalY: deltaY / distance,
      penetration: combinedRadius - distance,
    };
  }

  const speed = Math.hypot(velocityX, velocityY) || 1;
  return {
    normalX: -velocityX / speed,
    normalY: -velocityY / speed,
    penetration: combinedRadius,
  };
}

export function getSweptHorizontalCapsuleCollision(
  circleX: number,
  circleY: number,
  circleRadius: number,
  from: Rect,
  toX: number,
  toY: number,
  velocityX: number,
  velocityY: number,
): SweptCapsuleCollision | null {
  const distance = Math.hypot(toX - from.x, toY - from.y);
  const stepSize = Math.max(3, from.height / 4);
  const steps = Math.max(1, Math.ceil(distance / stepSize));

  for (let step = 0; step <= steps; step += 1) {
    const progress = step / steps;
    const paddleX = from.x + (toX - from.x) * progress;
    const paddleY = from.y + (toY - from.y) * progress;
    const collision = getHorizontalCapsuleCollision(
      circleX,
      circleY,
      circleRadius,
      { x: paddleX, y: paddleY, width: from.width, height: from.height },
      velocityX,
      velocityY,
    );
    if (collision) return { ...collision, paddleX, paddleY };
  }
  return null;
}

export function reflectVelocityFromMovingSurface(
  ballVelocityX: number,
  ballVelocityY: number,
  surfaceVelocityX: number,
  surfaceVelocityY: number,
  normalX: number,
  normalY: number,
) {
  const relativeVelocityX = ballVelocityX - surfaceVelocityX;
  const relativeVelocityY = ballVelocityY - surfaceVelocityY;
  const collisionDot = relativeVelocityX * normalX + relativeVelocityY * normalY;
  if (collisionDot >= 0) return null;
  return {
    x: relativeVelocityX - 2 * collisionDot * normalX + surfaceVelocityX,
    y: relativeVelocityY - 2 * collisionDot * normalY + surfaceVelocityY,
  };
}

export function isStrictPaddleCenterHit(
  ballX: number,
  paddleX: number,
  paddleWidth: number,
  halfWidth = 5,
) {
  return Math.abs(ballX - (paddleX + paddleWidth / 2)) <= halfWidth;
}

export function isPaddleGoldenHit(
  localBallX: number,
  _localBallY: number,
  paddle: Rect,
  centerHalfWidth = 5,
) {
  return isStrictPaddleCenterHit(localBallX, paddle.x, paddle.width, centerHalfWidth);
}

export function resolvePaddleReturnVelocity({
  ballVelocityX,
  ballVelocityY,
  paddleVelocityX,
  paddleVelocityY,
  normalX,
  normalY,
  centerHit,
  backsideHit = false,
  forwardThreshold = 90,
}: {
  ballVelocityX: number;
  ballVelocityY: number;
  paddleVelocityX: number;
  paddleVelocityY: number;
  normalX: number;
  normalY: number;
  centerHit: boolean;
  backsideHit?: boolean;
  forwardThreshold?: number;
}) {
  const relativeCollision = reflectVelocityFromMovingSurface(
    ballVelocityX,
    ballVelocityY,
    paddleVelocityX,
    paddleVelocityY,
    normalX,
    normalY,
  );
  if (!relativeCollision && !backsideHit) return null;

  const forwardSpeed = paddleVelocityX * normalX + paddleVelocityY * normalY;
  const pushedForward = forwardSpeed > forwardThreshold;
  const golden = centerHit;
  const paddleSpeed = Math.hypot(paddleVelocityX, paddleVelocityY);
  const ballSpeed = Math.hypot(ballVelocityX, ballVelocityY) || SNOW_BREAKOUT_BASE_BALL_SPEED;
  const forceBacksideHitForward = (x: number, y: number) => ({
    x,
    y: backsideHit && y >= 0 ? -(Math.abs(y) || ballSpeed * 0.25) : y,
  });

  if (pushedForward && paddleSpeed > 0.0001) {
    const velocity = forceBacksideHitForward(
      (paddleVelocityX / paddleSpeed) * ballSpeed,
      (paddleVelocityY / paddleSpeed) * ballSpeed,
    );
    return {
      ...velocity,
      golden,
    };
  }

  const ballDot = ballVelocityX * normalX + ballVelocityY * normalY;
  if (ballDot >= 0) {
    return { ...forceBacksideHitForward(ballVelocityX, ballVelocityY), golden };
  }

  const reflectedX = ballVelocityX - 2 * ballDot * normalX;
  const reflectedY = ballVelocityY - 2 * ballDot * normalY;
  return {
    ...forceBacksideHitForward(reflectedX, reflectedY),
    golden,
  };
}
