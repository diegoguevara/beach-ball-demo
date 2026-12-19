// Speeds and accelerations are in screen heights, so every screen plays the same.
export const GRAVITY = 1.5;
export const KICK = 0.95;
export const PUSH = 0.45;
export const MAX_VX = 0.7;

export const WALL_BOUNCE = 0.75;
export const HIT_SCALE = 1.35;
export const MAX_DT_MS = 34;
export const TAP_COOLDOWN_MS = 150;

/** Center position in px, speed in px per second. */
export type Ball = { x: number; y: number; vx: number; vy: number };

export type World = { width: number; height: number; floorY: number; radius: number };

export function makeWorld(width: number, height: number): World {
  'worklet';
  return { width, height, floorY: height * 0.88, radius: width * 0.16 };
}

export function startBall(world: World): Ball {
  'worklet';
  return { x: world.width / 2, y: world.height * 0.45, vx: 0, vy: 0 };
}

export function step(ball: Ball, dtMs: number, world: World): { ball: Ball; landed: boolean } {
  'worklet';
  // A long pause, such as a trip to the background, must not throw the ball to the floor.
  const dt = Math.min(dtMs, MAX_DT_MS) / 1000;
  const gravity = GRAVITY * world.height;

  let { vx } = ball;
  let x = ball.x + vx * dt;
  // The exact solution for constant gravity gives the same path at 60 and 120 Hz.
  let y = ball.y + ball.vy * dt + (gravity * dt * dt) / 2;
  let vy = ball.vy + gravity * dt;

  const left = world.radius;
  const right = world.width - world.radius;
  if (x < left || x > right) {
    x = x < left ? left : right;
    vx = -vx * WALL_BOUNCE;
  }

  if (y < world.radius) {
    y = world.radius;
    // Bounce down, or fast taps could hold the ball against the top.
    vy = Math.abs(vy) * WALL_BOUNCE;
  }

  const ground = world.floorY - world.radius;
  const landed = y >= ground;
  if (landed) {
    y = ground;
  }

  return { ball: { x, y, vx, vy }, landed };
}

/** Returns the ball after a tap, or null when the tap missed it. */
export function kick(ball: Ball, tapX: number, tapY: number, world: World): Ball | null {
  'worklet';
  const dx = ball.x - tapX;
  const dy = ball.y - tapY;
  if (Math.hypot(dx, dy) > world.radius * HIT_SCALE) {
    return null;
  }

  const offset = Math.max(-1, Math.min(1, dx / world.radius));
  const maxVx = MAX_VX * world.height;
  const vx = ball.vx + offset * PUSH * world.height;
  return { ...ball, vx: Math.max(-maxVx, Math.min(maxVx, vx)), vy: -KICK * world.height };
}

export function canTap(nowMs: number, lastTapMs: number): boolean {
  'worklet';
  return nowMs - lastTapMs >= TAP_COOLDOWN_MS;
}
