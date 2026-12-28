import { clamp } from "@/lib/math";

/**
 * The motion of the falling photograph (MOTION.md "The Falling Photograph", D-052, D-053). One card
 * moves down a staircase. Its place is a single number: 2 is resting on the third step, 2.4 is forty
 * percent of the way through the fall to the fourth. The place follows the scroll directly, so the
 * card moves with the hand; when the scrolling stops in the middle of a fall it goes
 * on to the step it was heading for. Each fall has a manner of its own. The components only move these numbers into a
 * transform.
 */

/** How tightly the card follows the scroll (per second): about a tenth of a second behind. */
export const FOLLOW_RATE = 13;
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
}

const ease = (t: number): number => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};
const between = (f: number, from: number, to: number): number =>
  clamp((f - from) / (to - from), 0, 1);
const wave = (t: number): number => Math.sin(Math.PI * t);

/** Down with gathering speed until `land`, then one soft hop of the given height. */
const dropTo = (f: number, land: number, power: number, hop: number): number =>
  f < land ? (f / land) ** power : 1 - 4 * between(f, land, 1) * (1 - between(f, land, 1)) * hop;

/** The card's pose at fraction `f` of a fall. Still and flat at both ends. */
export function fallPose(f: number, manner: Manner): FallPose {
  switch (manner) {
    // Turns over like a page, tipping forward a little.
    case "flip":
      return {
        drop: dropTo(f, 0.8, 1.7, 0.045),
        slide: ease(f / 0.8),
        sway: 0,
        depth: wave(f),
        turnY: 180 * ease(f / 0.9),
        turnX: -16 * wave(f),
        roll: 8 * Math.sin(2 * Math.PI * f),
      };
    // Head over heels, close to the viewer, with a firmer landing.
    case "somersault":
      return {
        drop: dropTo(f, 0.82, 2.1, 0.07),
        slide: ease(f / 0.82),
        sway: 0,
        depth: 1.3 * wave(f),
        turnY: 0,
        turnX: -180 * ease(f / 0.88),
        roll: -6 * wave(f),
      };
    // Floats down like a leaf: swings out to both sides and turns one and a half times, backwards.
    case "spiral":
      return {
        drop: ease(f),
        slide: ease(f),
        sway: 0.24 * Math.sin(2 * Math.PI * f) * wave(f),
        depth: 0.8 * wave(f),
        turnY: -540 * ease(f),
        turnX: -10 * wave(f),
        roll: -15 * Math.sin(2 * Math.PI * f) * wave(f),
      };
  }
}
