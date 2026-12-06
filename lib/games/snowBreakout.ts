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
  pink: 2,
  gold: 3,
  violet: 4,
  star: 1,
};

export const BOSS_HITS_PER_COUNTERATTACK = 5;
export const SNOW_BREAKOUT_BASE_BALL_SPEED = 420;
export const SNOW_BREAKOUT_COUNTERATTACK_SPEED = SNOW_BREAKOUT_BASE_BALL_SPEED * 1.5;

export function getSnowBreakoutDamage(kind: SnowBreakoutBlockKind, golden: boolean) {
  if (kind === 'star') return golden ? 1 : 0;
  return golden ? 2 : 1;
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
  const target: Rect = {
    x: pointerX - paddleWidth / 2,
    y: pointerY - paddleHeight / 2,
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
  return getPaddleFollowTarget(
    paddleX + paddleWidth / 2 + deltaX,
    paddleY + paddleHeight / 2 + deltaY,
    fieldWidth,
    fieldHeight,
    paddleWidth,
    paddleHeight,
    blockedRects,
  );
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
  halfWidth = 3,
) {
  return Math.abs(ballX - (paddleX + paddleWidth / 2)) <= halfWidth;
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
