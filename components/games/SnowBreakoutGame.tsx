'use client';

import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import ballAsset from '@/sample/assets/ball.png';
import ballGlowAsset from '@/sample/assets/ball_glow.png';
import ballTrailAsset from '@/sample/assets/ball_trail.png';
import blockGoldAsset from '@/sample/assets/block_gold.png';
import blockPinkAsset from '@/sample/assets/block_pink.png';
import blockVioletAsset from '@/sample/assets/block_violet.png';
import blockVioletStarAsset from '@/sample/assets/block_violet_star.png';
import heartAsset from '@/sample/assets/heart.png';
import hudPlateAsset from '@/sample/assets/hud_plate.png';
import paddleAsset from '@/sample/assets/paddle.png';
import paddleGlintAsset from '@/sample/assets/paddle_glint.png';
import paddleShadowAsset from '@/sample/assets/paddle_shadow.png';
import { FixedGameCanvas, type GameCanvasViewport } from '@/components/games/FixedGameCanvas';
import {
  SNOW_BREAKOUT_BLOCK_HP,
  SNOW_BREAKOUT_BASE_BALL_SPEED,
  SNOW_BREAKOUT_COUNTERATTACK_SPEED,
  circleIntersectsRect,
  getHorizontalCapsuleCollision,
  getPaddleDeltaTarget,
  getPaddleFollowTarget,
  getSweptHorizontalCapsuleCollision,
  getSnowBreakoutDamage,
  isStrictPaddleCenterHit,
  reduceSnowBreakoutPlayerHp,
  resolvePaddleReturnVelocity,
  shouldTriggerBossCounterattack,
  shouldKeepGoldenBall,
  type Rect,
  type SnowBreakoutBlockKind,
} from '@/lib/games/snowBreakout';

const PADDLE_WIDTH = 112;
const PADDLE_HEIGHT = 20;
const BALL_RADIUS = 15;
const FIELD_TOP = 42;
const BOSS_MAX_HP = 18;
const GOLDEN_DURATION = 2_000;

type AssetKey =
  | 'ball'
  | 'ballGlow'
  | 'ballTrail'
  | 'blockGold'
  | 'blockPink'
  | 'blockViolet'
  | 'blockVioletStar'
  | 'heart'
  | 'hudPlate'
  | 'paddle'
  | 'paddleGlint'
  | 'paddleShadow';

const ASSET_SOURCES: Record<AssetKey, string> = {
  ball: ballAsset.src,
  ballGlow: ballGlowAsset.src,
  ballTrail: ballTrailAsset.src,
  blockGold: blockGoldAsset.src,
  blockPink: blockPinkAsset.src,
  blockViolet: blockVioletAsset.src,
  blockVioletStar: blockVioletStarAsset.src,
  heart: heartAsset.src,
  hudPlate: hudPlateAsset.src,
  paddle: paddleAsset.src,
  paddleGlint: paddleGlintAsset.src,
  paddleShadow: paddleShadowAsset.src,
};

type GameAssets = Partial<Record<AssetKey, HTMLImageElement>>;
type GamePhase = 'ready' | 'countdown' | 'playing' | 'won' | 'lost';

type Ball = {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  golden: boolean;
  goldenUntil: number;
  counterattack: boolean;
};

type Block = Rect & {
  kind: SnowBreakoutBlockKind;
  hitPoints: number;
  maxHitPoints: number;
  alive: boolean;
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

type GameState = {
  phase: GamePhase;
  initialized: boolean;
  lastFrameTime: number;
  elapsed: number;
  countdownUntil: number;
  playerHp: number;
  bossHp: number;
  bossHitsSincePaddleReturn: number;
  paddleX: number;
  paddleY: number;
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
  snowflakes: Snowflake[];
};

type Collision = {
  normalX: number;
  normalY: number;
  penetration: number;
  centerInside: boolean;
};

const blockLayout: SnowBreakoutBlockKind[][] = [
  ['pink', 'violet', 'gold', 'violet', 'pink'],
  ['violet', 'star', 'pink', 'star', 'violet'],
  ['gold', 'pink', 'violet', 'pink', 'gold'],
  ['pink', 'violet', 'gold', 'violet', 'pink'],
];

function createBlocks(): Block[] {
  const width = 84;
  const height = 42;
  const gap = 9;
  const left = (540 - (width * 5 + gap * 4)) / 2;
  const top = 278;

  return blockLayout.flatMap((row, rowIndex) =>
    row.map((kind, columnIndex) => ({
      x: left + columnIndex * (width + gap),
      y: top + rowIndex * (height + gap),
      width,
      height,
      kind,
      hitPoints: SNOW_BREAKOUT_BLOCK_HP[kind],
      maxHitPoints: SNOW_BREAKOUT_BLOCK_HP[kind],
      alive: true,
    })),
  );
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
    phase: 'ready',
    initialized: frameTime > 0,
    lastFrameTime: frameTime,
    elapsed: 0,
    countdownUntil: 0,
    playerHp: 3,
    bossHp: BOSS_MAX_HP,
    bossHitsSincePaddleReturn: 0,
    paddleX,
    paddleY,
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
    },
    blocks: createBlocks(),
    piercedRects: [],
    snowflakes: createSnowflakes(width, height),
  };
}

function getBossRect(elapsed: number): Rect {
  return {
    x: 155 + Math.sin(elapsed * 0.72) * 76,
    y: 113 + Math.sin(elapsed * 1.08) * 12,
    width: 230,
    height: 104,
  };
}

function getCircleRectCollision(ball: Ball, radius: number, rect: Rect): Collision | null {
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

function separateAndBounce(ball: Ball, rect: Rect, collision: Collision) {
  if (collision.centerInside) {
    if (collision.normalX < 0) ball.x = rect.x - BALL_RADIUS - 0.5;
    if (collision.normalX > 0) ball.x = rect.x + rect.width + BALL_RADIUS + 0.5;
    if (collision.normalY < 0) ball.y = rect.y - BALL_RADIUS - 0.5;
    if (collision.normalY > 0) ball.y = rect.y + rect.height + BALL_RADIUS + 0.5;
  } else {
    ball.x += collision.normalX * (collision.penetration + 0.5);
    ball.y += collision.normalY * (collision.penetration + 0.5);
  }

  const dot = ball.velocityX * collision.normalX + ball.velocityY * collision.normalY;
  if (dot >= 0) return;
  ball.velocityX -= 2 * dot * collision.normalX;
  ball.velocityY -= 2 * dot * collision.normalY;
}

function normalizeBallSpeed(ball: Ball, targetSpeed = SNOW_BREAKOUT_BASE_BALL_SPEED) {
  const speed = Math.hypot(ball.velocityX, ball.velocityY) || 1;
  ball.velocityX = (ball.velocityX / speed) * targetSpeed;
  ball.velocityY = (ball.velocityY / speed) * targetSpeed;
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

function drawCracks(context: CanvasRenderingContext2D, block: Block) {
  const damage = block.maxHitPoints - block.hitPoints;
  if (damage <= 0 || block.kind === 'star') return;

  context.save();
  context.strokeStyle = 'rgba(49, 24, 70, 0.86)';
  context.lineWidth = 2;
  context.lineCap = 'square';
  for (let index = 0; index < damage; index += 1) {
    const originX = block.x + block.width * (0.36 + index * 0.12);
    const originY = block.y + 5;
    context.beginPath();
    context.moveTo(originX, originY);
    context.lineTo(originX - 5, block.y + 15 + index * 2);
    context.lineTo(originX + 3, block.y + 23 + index * 3);
    context.lineTo(originX - 2, block.y + block.height - 5);
    context.stroke();
  }
  context.restore();
}

function updateSnow(state: GameState, width: number, height: number, deltaTime: number) {
  for (const snowflake of state.snowflakes) {
    snowflake.y += snowflake.speed * deltaTime;
    snowflake.x += Math.sin(state.elapsed * 0.6 + snowflake.phase) * snowflake.drift * deltaTime;
    if (snowflake.y > height + 3) {
      snowflake.y = -3;
      snowflake.x = Math.random() * width;
    }
    if (snowflake.x < -3) snowflake.x = width + 3;
    if (snowflake.x > width + 3) snowflake.x = -3;
  }
}

function loseBall(state: GameState, frameTime: number) {
  state.playerHp = reduceSnowBreakoutPlayerHp(state.playerHp);
  state.ball.golden = false;
  state.ball.goldenUntil = 0;
  state.ball.counterattack = false;
  state.bossHitsSincePaddleReturn = 0;
  state.paddleContactLocked = false;
  state.paddleSweeps = [];
  state.ball.velocityX = 0;
  state.ball.velocityY = 0;
  state.damageFlashUntil = frameTime + 720;
  state.piercedRects = [];

  if (state.playerHp <= 0) {
    state.phase = 'lost';
    return;
  }

  state.phase = 'countdown';
  state.countdownUntil = frameTime + 3_000;
}

function startGame(state: GameState, frameTime: number) {
  state.phase = 'countdown';
  state.countdownUntil = frameTime + 3_000;
  state.lastFrameTime = frameTime;
  state.paddleSweeps = [];
  state.paddleContactLocked = false;
}

function updateBall(state: GameState, viewport: GameCanvasViewport, frameTime: number, deltaTime: number) {
  const ball = state.ball;
  ball.x += ball.velocityX * deltaTime;
  ball.y += ball.velocityY * deltaTime;

  if (ball.x - BALL_RADIUS < 0) {
    ball.x = BALL_RADIUS;
    ball.velocityX = Math.abs(ball.velocityX);
  } else if (ball.x + BALL_RADIUS > viewport.width) {
    ball.x = viewport.width - BALL_RADIUS;
    ball.velocityX = -Math.abs(ball.velocityX);
  }

  if (ball.y - BALL_RADIUS < FIELD_TOP) {
    ball.y = FIELD_TOP + BALL_RADIUS;
    ball.velocityY = Math.abs(ball.velocityY);
  }

  const paddleRect: Rect = {
    x: state.paddleX,
    y: state.paddleY,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
  };
  const currentPaddleCollision = getHorizontalCapsuleCollision(
    ball.x,
    ball.y,
    BALL_RADIUS,
    paddleRect,
    ball.velocityX,
    ball.velocityY,
  );
  let sweptPaddleCollision: {
    collision: NonNullable<ReturnType<typeof getSweptHorizontalCapsuleCollision>>;
    velocityX: number;
    velocityY: number;
  } | null = null;
  if (!state.paddleContactLocked) {
    for (const sweep of state.paddleSweeps) {
      const collision = getSweptHorizontalCapsuleCollision(
        ball.x,
        ball.y,
        BALL_RADIUS,
        {
          x: sweep.fromX,
          y: sweep.fromY,
          width: PADDLE_WIDTH,
          height: PADDLE_HEIGHT,
        },
        sweep.toX,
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
    const collisionPaddleY = sweptPaddleCollision?.collision.paddleY ?? state.paddleY;
    const reflectedVelocity = resolvePaddleReturnVelocity({
      ballVelocityX: ball.velocityX,
      ballVelocityY: ball.velocityY,
      paddleVelocityX,
      paddleVelocityY,
      normalX: paddleCollision.normalX,
      normalY: paddleCollision.normalY,
      centerHit: isStrictPaddleCenterHit(ball.x, collisionPaddleX, PADDLE_WIDTH),
      backsideHit: ball.y >= collisionPaddleY + PADDLE_HEIGHT / 2,
    });

    if (reflectedVelocity) {
      ball.x += paddleCollision.normalX * (paddleCollision.penetration + 0.5);
      ball.y += paddleCollision.normalY * (paddleCollision.penetration + 0.5);
      ball.velocityX = reflectedVelocity.x;
      ball.velocityY = reflectedVelocity.y;
      clampBallSpeed(ball);

      if (reflectedVelocity.golden) {
        ball.golden = true;
        ball.goldenUntil = frameTime + GOLDEN_DURATION;
        state.paddleGlintUntil = frameTime + 360;
      }

      ball.counterattack = false;
      state.bossHitsSincePaddleReturn = 0;
      state.paddleContactLocked = true;
    }
  }

  if (!ball.counterattack) {
    for (const block of state.blocks) {
      if (!block.alive) continue;
      const collision = getCircleRectCollision(ball, BALL_RADIUS, block);
      if (!collision) continue;

      const damage = getSnowBreakoutDamage(block.kind, ball.golden);
      if (damage > 0) {
        block.hitPoints = Math.max(0, block.hitPoints - damage);
        if (block.hitPoints === 0) {
          block.alive = false;
          if (ball.golden) {
            state.piercedRects.push({ x: block.x, y: block.y, width: block.width, height: block.height });
            continue;
          }
        }
      }

      separateAndBounce(ball, block, collision);
      break;
    }
  }

  const bossRect = getBossRect(state.elapsed);
  const bossCollision = getCircleRectCollision(ball, BALL_RADIUS, bossRect);
  if (bossCollision) {
    state.bossHp = Math.max(0, state.bossHp - 1);
    state.bossHitsSincePaddleReturn += 1;
    separateAndBounce(ball, bossRect, bossCollision);
    if (state.bossHp === 0) {
      state.phase = 'won';
      ball.velocityX = 0;
      ball.velocityY = 0;
    } else if (shouldTriggerBossCounterattack(state.bossHitsSincePaddleReturn, state.bossHp)) {
      ball.counterattack = true;
      ball.golden = false;
      ball.goldenUntil = 0;
      state.piercedRects = [];
      ball.y = bossRect.y + bossRect.height + BALL_RADIUS + 0.5;
      ball.velocityY = Math.max(220, Math.abs(ball.velocityY));
      normalizeBallSpeed(ball, SNOW_BREAKOUT_COUNTERATTACK_SPEED);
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

  const deltaTime = Math.min(0.034, Math.max(0, (frameTime - state.lastFrameTime) / 1_000));
  state.lastFrameTime = frameTime;
  state.elapsed += deltaTime;
  updateSnow(state, viewport.width, viewport.height, deltaTime);

  if (state.phase === 'ready') {
    state.paddleSweeps = [];
    state.paddleContactLocked = false;
    state.ball.x = state.paddleX + PADDLE_WIDTH / 2;
    state.ball.y = state.paddleY - BALL_RADIUS - 5;
    return;
  }

  if (state.phase === 'countdown') {
    state.paddleSweeps = [];
    state.paddleContactLocked = false;
    state.ball.x = state.paddleX + PADDLE_WIDTH / 2;
    state.ball.y = state.paddleY - BALL_RADIUS - 5;
    if (frameTime >= state.countdownUntil) {
      state.phase = 'playing';
      state.ball.velocityX = 205;
      state.ball.velocityY = -300;
      normalizeBallSpeed(state.ball);
    }
    return;
  }

  if (state.phase !== 'playing') return;
  const steps = 2;
  for (let step = 0; step < steps && state.phase === 'playing'; step += 1) {
    updateBall(state, viewport, frameTime, deltaTime / steps);
  }
}

function drawBackground(context: CanvasRenderingContext2D, state: GameState, viewport: GameCanvasViewport) {
  const gradient = context.createLinearGradient(0, 0, 0, viewport.height);
  gradient.addColorStop(0, '#090b25');
  gradient.addColorStop(0.48, '#151a48');
  gradient.addColorStop(1, '#251744');
  context.fillStyle = gradient;
  context.fillRect(0, 0, viewport.width, viewport.height);

  context.fillStyle = 'rgba(255, 255, 255, 0.84)';
  for (const snowflake of state.snowflakes) {
    context.beginPath();
    context.arc(snowflake.x, snowflake.y, snowflake.radius, 0, Math.PI * 2);
    context.fill();
  }
}

function drawBoss(context: CanvasRenderingContext2D, state: GameState, viewport: GameCanvasViewport) {
  const boss = getBossRect(state.elapsed);
  context.save();
  context.shadowColor = 'rgba(188, 146, 255, 0.7)';
  context.shadowBlur = 18;
  const gradient = context.createLinearGradient(boss.x, boss.y, boss.x, boss.y + boss.height);
  gradient.addColorStop(0, 'rgba(91, 66, 142, 0.88)');
  gradient.addColorStop(1, 'rgba(35, 21, 74, 0.92)');
  context.fillStyle = gradient;
  context.fillRect(boss.x, boss.y, boss.width, boss.height);
  context.shadowBlur = 0;
  context.setLineDash([8, 6]);
  context.strokeStyle = '#c7a8ff';
  context.lineWidth = 3;
  context.strokeRect(boss.x, boss.y, boss.width, boss.height);
  context.setLineDash([]);
  context.fillStyle = '#f2eaff';
  context.font = `24px ${viewport.fontFamily}`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('BOSS', boss.x + boss.width / 2, boss.y + boss.height / 2);
  context.restore();
}

function drawBlocks(context: CanvasRenderingContext2D, state: GameState, assets: GameAssets) {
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

  for (const block of state.blocks) {
    if (!block.alive) continue;
    drawAsset(
      context,
      assetForKind[block.kind],
      block.x,
      block.y,
      block.width,
      block.height,
      fallbackForKind[block.kind],
    );
    drawCracks(context, block);
  }
}

function drawPaddle(context: CanvasRenderingContext2D, state: GameState, assets: GameAssets, frameTime: number) {
  const isBlinking = frameTime < state.damageFlashUntil && Math.floor(frameTime / 90) % 2 === 0;
  if (isBlinking) return;

  drawAsset(
    context,
    assets.paddleShadow,
    state.paddleX,
    state.paddleY + 15,
    PADDLE_WIDTH,
    10,
    'rgba(0, 0, 0, 0.35)',
  );
  drawAsset(context, assets.paddle, state.paddleX, state.paddleY, PADDLE_WIDTH, PADDLE_HEIGHT, '#f0bd58');

  if (frameTime < state.paddleGlintUntil) {
    drawAsset(
      context,
      assets.paddleGlint,
      state.paddleX + PADDLE_WIDTH / 2 - 8,
      state.paddleY - 2,
      16,
      10,
      '#fff4a0',
    );
  }
}

function drawBall(context: CanvasRenderingContext2D, state: GameState, assets: GameAssets) {
  const ball = state.ball;
  if (ball.counterattack) {
    context.save();
    context.translate(ball.x, ball.y);
    context.rotate(Math.atan2(ball.velocityY, ball.velocityX));
    context.globalAlpha = 0.86;
    drawAsset(context, assets.ballTrail, -88, -11, 80, 22, 'rgba(255, 55, 70, 0.7)');
    context.restore();

    context.save();
    context.shadowColor = '#ff243d';
    context.shadowBlur = 28;
    const redGlow = context.createRadialGradient(ball.x, ball.y, 2, ball.x, ball.y, 32);
    redGlow.addColorStop(0, 'rgba(255, 235, 235, 0.95)');
    redGlow.addColorStop(0.42, 'rgba(255, 48, 66, 0.62)');
    redGlow.addColorStop(1, 'rgba(210, 0, 28, 0)');
    context.fillStyle = redGlow;
    context.beginPath();
    context.arc(ball.x, ball.y, 32, 0, Math.PI * 2);
    context.fill();
    context.restore();
  } else if (ball.golden) {
    context.save();
    context.translate(ball.x, ball.y);
    context.rotate(Math.atan2(ball.velocityY, ball.velocityX));
    context.globalAlpha = 0.78;
    drawAsset(context, assets.ballTrail, -78, -10, 70, 20, 'rgba(255, 205, 82, 0.55)');
    context.restore();

    context.save();
    context.shadowColor = '#ffd45c';
    context.shadowBlur = 24;
    const glow = context.createRadialGradient(ball.x, ball.y, 2, ball.x, ball.y, 29);
    glow.addColorStop(0, 'rgba(255, 252, 197, 0.95)');
    glow.addColorStop(0.48, 'rgba(255, 205, 76, 0.52)');
    glow.addColorStop(1, 'rgba(255, 185, 40, 0)');
    context.fillStyle = glow;
    context.beginPath();
    context.arc(ball.x, ball.y, 29, 0, Math.PI * 2);
    context.fill();
    drawAsset(context, assets.ballGlow, ball.x - 25, ball.y - 25, 50, 50, 'transparent');
    context.restore();
  }

  context.save();
  if (ball.counterattack) {
    context.shadowColor = '#ff243d';
    context.shadowBlur = 16;
  }
  drawAsset(context, assets.ball, ball.x - BALL_RADIUS, ball.y - BALL_RADIUS, 30, 30, '#f4f2ff');
  context.restore();
}

function drawHud(
  context: CanvasRenderingContext2D,
  state: GameState,
  assets: GameAssets,
  viewport: GameCanvasViewport,
) {
  drawAsset(context, assets.hudPlate, 0, 0, viewport.width, 38, 'rgba(12, 12, 43, 0.92)');

  drawAsset(context, assets.heart, 12, 5, 29, 29, '#f05a9f');

  context.fillStyle = '#f8edff';
  context.font = `17px ${viewport.fontFamily}`;
  context.textAlign = 'left';
  context.textBaseline = 'middle';
  context.fillText(`HP ${state.playerHp}`, 49, 19);
  context.fillText('BOSS', 128, 19);

  const barX = 184;
  const barY = 11;
  const barWidth = 333;
  const barHeight = 16;
  context.fillStyle = 'rgba(17, 10, 42, 0.9)';
  context.fillRect(barX, barY, barWidth, barHeight);
  context.fillStyle = '#d96fff';
  context.fillRect(barX + 2, barY + 2, (barWidth - 4) * (state.bossHp / BOSS_MAX_HP), barHeight - 4);
  context.strokeStyle = '#f7d9ff';
  context.lineWidth = 2;
  context.strokeRect(barX, barY, barWidth, barHeight);
}

function drawStatusText(
  context: CanvasRenderingContext2D,
  state: GameState,
  viewport: GameCanvasViewport,
  frameTime: number,
) {
  context.save();
  context.textAlign = 'center';
  context.textBaseline = 'middle';

  if (state.phase === 'ready') {
    context.fillStyle = 'rgba(7, 5, 24, 0.7)';
    context.fillRect(0, 0, viewport.width, viewport.height);
    context.fillStyle = '#ffffff';
    context.shadowColor = '#8f73ff';
    context.shadowBlur = 12;
    context.font = `28px ${viewport.fontFamily}`;
    context.fillText('タップ / クリックでスタート', viewport.width / 2, 400);
  } else if (state.phase === 'countdown') {
    const count = Math.max(1, Math.ceil((state.countdownUntil - frameTime) / 1_000));
    context.fillStyle = '#ffffff';
    context.shadowColor = '#8f73ff';
    context.shadowBlur = 12;
    context.font = `64px ${viewport.fontFamily}`;
    context.fillText(String(count), viewport.width / 2, 616);
  } else if (state.phase === 'won' || state.phase === 'lost') {
    context.fillStyle = 'rgba(7, 5, 24, 0.8)';
    context.fillRect(0, 0, viewport.width, viewport.height);
    context.fillStyle = state.phase === 'won' ? '#ffe488' : '#ff9da8';
    context.font = `48px ${viewport.fontFamily}`;
    context.fillText(state.phase === 'won' ? 'CLEAR!' : 'GAME OVER', viewport.width / 2, 380);
    context.fillStyle = '#ffffff';
    context.font = `22px ${viewport.fontFamily}`;
    context.fillText('タップ / クリックでリトライ', viewport.width / 2, 430);
  }

  context.restore();
}

function drawDamageFlash(context: CanvasRenderingContext2D, state: GameState, viewport: GameCanvasViewport, frameTime: number) {
  if (frameTime >= state.damageFlashUntil) return;
  const remaining = (state.damageFlashUntil - frameTime) / 720;
  context.fillStyle = `rgba(225, 20, 39, ${0.12 + remaining * 0.32})`;
  context.fillRect(0, 0, viewport.width, viewport.height);
}

function getPointerPosition(
  event: ReactPointerEvent<HTMLCanvasElement>,
  logicalWidth: number,
  logicalHeight: number,
) {
  const rect = event.currentTarget.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * logicalWidth,
    y: ((event.clientY - rect.top) / rect.height) * logicalHeight,
  };
}

function followPointer(
  state: GameState,
  point: { x: number; y: number },
  logicalWidth: number,
  logicalHeight: number,
  frameTime: number,
  recordMotion: boolean,
) {
  const blockedRects = [
    ...state.blocks.filter((block) => block.alive),
    getBossRect(state.elapsed),
  ];
  const target = getPaddleFollowTarget(
    point.x,
    point.y,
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

  const blockedRects = [
    ...state.blocks.filter((block) => block.alive),
    getBossRect(state.elapsed),
  ];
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

export function SnowBreakoutGame({ logicalWidth, logicalHeight }: { logicalWidth: number; logicalHeight: number }) {
  const assetsRef = useRef<GameAssets>({});
  const stateRef = useRef<GameState>(createGameState(logicalWidth, logicalHeight));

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

  const render = useCallback((context: CanvasRenderingContext2D, viewport: GameCanvasViewport, frameTime: number) => {
    const state = stateRef.current;
    context.imageSmoothingEnabled = false;
    updateGame(state, viewport, frameTime);
    drawBackground(context, state, viewport);
    drawBoss(context, state, viewport);
    drawBlocks(context, state, assetsRef.current);
    drawPaddle(context, state, assetsRef.current, frameTime);
    drawBall(context, state, assetsRef.current);
    drawHud(context, state, assetsRef.current, viewport);
    drawDamageFlash(context, state, viewport, frameTime);
    drawStatusText(context, state, viewport, frameTime);
  }, []);

  const handlePointerDown = useCallback((event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const point = getPointerPosition(event, logicalWidth, logicalHeight);
    const frameTime = performance.now();

    if (stateRef.current.phase === 'won' || stateRef.current.phase === 'lost') {
      stateRef.current = createGameState(logicalWidth, logicalHeight, frameTime);
    }
    if (stateRef.current.phase === 'ready') {
      startGame(stateRef.current, frameTime);
    }

    if (event.pointerType === 'mouse') {
      stateRef.current.mouseInside = true;
      followPointer(stateRef.current, point, logicalWidth, logicalHeight, frameTime, false);
      event.preventDefault();
      return;
    }

    stateRef.current.activePointerId = event.pointerId;
    stateRef.current.lastTouchX = point.x;
    stateRef.current.lastTouchY = point.y;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  }, [logicalHeight, logicalWidth]);

  const handlePointerMove = useCallback((event: ReactPointerEvent<HTMLCanvasElement>) => {
    const state = stateRef.current;
    const isMouse = event.pointerType === 'mouse';
    if (isMouse && !state.mouseInside) return;
    if (!isMouse && state.activePointerId !== event.pointerId) return;

    const point = getPointerPosition(event, logicalWidth, logicalHeight);
    if (isMouse) {
      followPointer(state, point, logicalWidth, logicalHeight, performance.now(), true);
    } else {
      followTouchDelta(state, point, logicalWidth, logicalHeight, performance.now());
    }
    event.preventDefault();
  }, [logicalHeight, logicalWidth]);

  const handlePointerEnd = useCallback((event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (stateRef.current.activePointerId !== event.pointerId) return;
    stateRef.current.activePointerId = null;
    stateRef.current.lastTouchX = null;
    stateRef.current.lastTouchY = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    event.preventDefault();
  }, []);

  const handlePointerEnter = useCallback((event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (event.pointerType !== 'mouse') return;
    const point = getPointerPosition(event, logicalWidth, logicalHeight);
    stateRef.current.mouseInside = true;
    followPointer(stateRef.current, point, logicalWidth, logicalHeight, performance.now(), false);
  }, [logicalHeight, logicalWidth]);

  const handlePointerLeave = useCallback((event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (event.pointerType === 'mouse') {
      stateRef.current.mouseInside = false;
      stateRef.current.paddleVelocityX = 0;
      stateRef.current.paddleVelocityY = 0;
      stateRef.current.paddleMotionUntil = 0;
    }
  }, []);

  return (
    <FixedGameCanvas
      logicalWidth={logicalWidth}
      logicalHeight={logicalHeight}
      ariaLabel="雪夜のブロック崩し。スマートフォンではドラッグまたはスワイプの移動量に合わせて、PCではCanvas内のマウス位置にバーが追従します。"
      render={render}
      continuous
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    />
  );
}
