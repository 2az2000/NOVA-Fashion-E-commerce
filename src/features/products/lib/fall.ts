import { clamp } from "@/lib/math";

/**
 * The motion of the falling photograph (MOTION.md "The Falling Photograph", D-052). One card moves
 * down a staircase of moulds. Its place is a single number: 2 is resting on the third step, 2.4 is
 * forty percent of the way through the fall to the fourth. Scrolling only chooses the step to be on;
 * the fall itself runs in time, so it always finishes, and turning back in the middle just runs it
 * the other way. The components only move these numbers into a transform.
 */

/** Seconds of one fall. */
export const FALL_SECONDS = 1.5;
/** A step takes the card once its middle has risen above this share of the window. */
export const CATCH_LINE = 0.84;
/** Share of the fall at which the card leaves its mould, and at which it meets the next one. */
const LEAVE = 0.08;
export const LAND = 0.74;

/** The step the card belongs on, from the middles of the moulds (px from the window's top). */
export function stepAt(middles: readonly number[], viewportH: number): number {
  let step = 0;
  middles.forEach((middle, k) => {
    if (middle < viewportH * CATCH_LINE) step = k;
  });
  return step;
}

/** The card's place after `dt` seconds. Several steps away it tumbles faster, never skips one. */
export function advance(place: number, target: number, dt: number): number {
  const left = target - place;
  const speed = Math.max(1, Math.ceil(Math.abs(left) - 1e-6)) / FALL_SECONDS;
  const move = speed * dt;
  return Math.abs(left) <= move ? target : place + Math.sign(left) * move;
}

export interface FallPose {
  /** 0..1 along the way down: accelerating, then a small soft bounce. */
  drop: number;
  /** 0..1 along the way across. */
  slide: number;
  /** 0..1 of the half turn that brings the next view to the front. */
  turn: number;
  /** 0..1 towards the viewer. */
  depth: number;
  /** Degrees: forward tip and sideways roll. */
  pitch: number;
  roll: number;
}

const ease = (t: number): number => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};
const between = (f: number, from: number, to: number): number =>
  clamp((f - from) / (to - from), 0, 1);

/** Two shrinking hops after the landing, as a share of the step's height. */
function bounce(b: number): number {
  const hop = (t: number, height: number) => 4 * t * (1 - t) * height;
  return b < 0.62 ? hop(b / 0.62, 0.05) : hop((b - 0.62) / 0.38, 0.012);
}

/** The card's pose at fraction `f` of one fall. Still and flat at both ends. */
export function fallPose(f: number): FallPose {
  const air = between(f, LEAVE, LAND);
  const after = between(f, LAND, 1);
  const arc = Math.sin(Math.PI * between(f, 0, LAND + 0.06));
  return {
    drop: f < LAND ? air ** 1.8 : 1 - bounce(after),
    slide: ease(air),
    turn: ease(between(f, 0.02, LAND + 0.06)),
    depth: arc,
    pitch: -18 * arc + 3 * Math.sin(2 * Math.PI * after) * (1 - after),
    roll: 9 * Math.sin(2 * Math.PI * between(f, 0, LAND)) * (1 - air * 0.4),
  };
}
