import { canTap, kick, startBall, step, type Ball, type World } from './physics';

export type Phase = 'ready' | 'playing' | 'paused' | 'over';

export type Round = { phase: Phase; ball: Ball; taps: number; lastTapMs: number };

export function newRound(world: World): Round {
  'worklet';
  return { phase: 'ready', ball: startBall(world), taps: 0, lastTapMs: -Infinity };
}

/** Returns the same round when the tap does not count. */
export function tapRound(round: Round, x: number, y: number, nowMs: number, world: World): Round {
  'worklet';
  if (round.phase === 'over' || !canTap(nowMs, round.lastTapMs)) {
    return round;
  }
  const ball = kick(round.ball, x, y, world);
  return ball ? { phase: 'playing', ball, taps: round.taps + 1, lastTapMs: nowMs } : round;
}

/** Holds the ball in place until the next tap on it. */
export function pauseRound(round: Round): Round {
  'worklet';
  return round.phase === 'playing' ? { ...round, phase: 'paused' } : round;
}

/** Returns the same round when nothing is moving. */
export function tickRound(round: Round, dtMs: number, world: World): Round {
  'worklet';
  if (round.phase !== 'playing') {
    return round;
  }
  const { ball, landed } = step(round.ball, dtMs, world);
  return { ...round, ball, phase: landed ? 'over' : 'playing' };
}

/** Keeps a run going when the screen changes size, for example on a foldable phone. */
export function resizeRound(round: Round, from: World, to: World): Round {
  'worklet';
  const scaleX = to.width / from.width;
  const scaleY = to.height / from.height;
  const { x, y, vx, vy } = round.ball;
  // The ball's size follows the width, so map the space between the top and the floor.
  const drop = (y - from.radius) / (from.floorY - 2 * from.radius);
  return {
    ...round,
    ball: {
      x: x * scaleX,
      y: to.radius + drop * (to.floorY - 2 * to.radius),
      vx: vx * scaleY,
      vy: vy * scaleY,
    },
  };
}
