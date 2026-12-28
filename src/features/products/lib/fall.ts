import { clamp } from "@/lib/math";

/**
 * The motion of the falling photograph (MOTION.md "The Falling Photograph", D-052, D-053). One card
 * moves down a staircase. Its place is a single number: 2 is resting on the third step, 2.4 is forty
 * percent of the way through the fall to the fourth. The place follows the scroll directly, so the
 * card moves with the hand; when the scrolling stops in the middle of a fall it goes
 * on to the step it was heading for. Each fall has a manner of its own. The components only move these numbers into a
 * transform.
 */

/** Spring rates (1/s) of the card's place: close behind the hand, and easing home when it stops. */
export const FOLLOW_RATE = 24;
export const HOME_RATE = 8.5;
/** Scrolling that has paused this long lets a card in mid-air settle. */
export const SETTLE_MS = 160;

/** The middle of the window, where the card is read. */
const READING_LINE = 0.5;
/** A fall ends while its step is still this far below that line (share of the window). */
const ARRIVE = 0.09;
/** Scroll distance of one fall: a share of the step's height, capped by a share of the window. */
const FALL_OF_STEP = 0.68;
const FALL_OF_WINDOW = 0.5;

/** The card's place for the current scroll, from the middles of the steps (px from the window's top). */
export function placeAt(middles: readonly number[], viewportH: number): number {
  let place = 0;
  for (let k = 1; k < middles.length; k += 1) {
    const middle = middles[k]!;
    const run = Math.min(FALL_OF_STEP * (middle - middles[k - 1]!), FALL_OF_WINDOW * viewportH);
    const left = middle - (READING_LINE + ARRIVE) * viewportH;
    place += run > 0 ? clamp(1 - left / run, 0, 1) : 0;
  }
  return place;
}

/**
 * Where the card should go when the scroll moves. After it has settled ahead of (or behind) the
 * scroll it waits for the scroll to catch up, so it never moves against the hand.
 */
export const follow = (target: number, scrolled: number, direction: number): number =>
  direction >= 0 ? Math.max(target, scrolled) : Math.min(target, scrolled);

/** Progress after which a card left in mid-air goes on in the direction of the scroll. */
const COMMIT = 0.2;

/** The step a card in mid-air settles on when the scrolling stops. */
export function settleOn(target: number, direction: number): number {
  const from = Math.floor(target);
  const progress = target - from;
  const goesOn = direction >= 0 ? progress > COMMIT : progress > 1 - COMMIT;
  return goesOn ? from + 1 : from;
}

/** One manner of falling per flight of the stairs. */
export const MANNERS = ["flip", "somersault", "spiral"] as const;
export type Manner = (typeof MANNERS)[number];
export const mannerOf = (from: number): Manner => MANNERS[from % MANNERS.length]!;

export interface FallPose {
  /** 0..1 along the way down. */
  drop: number;
  /** 0..1 along the way across. */
  slide: number;
  /** Sideways swing, in card widths. */
  sway: number;
  /** 0..1 towards the viewer. */
  depth: number;
  /** Degrees round the vertical and the horizontal axis; one of them brings the next view to the front. */
  turnY: number;
  turnX: number;
  /** Degrees of sideways lean. */
  roll: number;
  /** Degrees of curl from edge to edge, and of S-shape, that the air gives the paper. */
  bend: number;
  wave: number;
}

/** Starts and ends without a jolt, in speed and in acceleration. */
const smooth = (t: number): number => {
  const c = clamp(t, 0, 1);
  return c * c * c * (c * (6 * c - 15) + 10);
};
const hump = (t: number): number => Math.sin(Math.PI * clamp(t, 0, 1));
const swing = (t: number): number => Math.sin(2 * Math.PI * t);

/** Gathers speed and is still moving when it lands; the landing itself is physics (`print.ts`). */
const gravity = (f: number, late: number): number => f * f * (1 + late * (1 - f));

/**
 * The choreography of a fall at fraction `f`. Flat and square at both ends. The parts overlap instead
 * of moving together: the paper lifts first, then turns, then drops.
 */
export function fallPose(f: number, manner: Manner): FallPose {
  switch (manner) {
    // Lifts at one edge and turns over like a page.
    case "flip":
      return {
        drop: gravity(f, 0.8),
        slide: smooth(f * 1.04),
        sway: 0,
        depth: hump(f ** 0.8),
        turnY: 180 * smooth((f - 0.03) / 0.91),
        turnX: -15 * hump(f),
        roll: 9 * swing(f) * (1 - 0.4 * f),
        bend: 46 * hump(f ** 0.85),
        wave: 8 * swing(f),
      };
    // Head over heels, close to the viewer.
    case "somersault":
      return {
        drop: gravity(f, 0.6),
        slide: smooth(f * 1.04),
        sway: 0,
        depth: 1.25 * hump(f ** 0.85),
        turnY: 0,
        turnX: -180 * smooth((f - 0.04) / 0.92),
        roll: -7 * hump(f),
        bend: -34 * hump(f),
        wave: 10 * swing(f),
      };
    // A leaf: swings out to both sides, turns one and a half times, and hangs a moment in each swing.
    case "spiral":
      return {
        drop: smooth(f) + 0.035 * Math.sin(4 * Math.PI * f) * hump(f),
        slide: smooth(f),
        sway: 0.26 * swing(f) * hump(f),
        depth: 0.85 * hump(f),
        turnY: -540 * smooth(f),
        turnX: -12 * hump(f),
        roll: -17 * swing(f) * hump(f),
        bend: 52 * hump(f) * Math.cos(2 * Math.PI * f),
        wave: 14 * swing(f),
      };
  }
}
