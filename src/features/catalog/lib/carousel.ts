import { clamp } from "@/lib/math";

/**
 * Pure maths for the category carousel (DESIGN.md "Category carousel"). A straight row of `n`
 * cards; `pos` is a float in card units and the card whose index equals `pos` faces the viewer.
 * Only the cards near the front are visible, so the row scales to any number of categories.
 * Everything is unit-tested; the component only moves numbers into CSS variables.
 */

export interface CardPose {
  /** Offset from the centre, in card widths (positive = towards the inline end, in LTR). */
  x: number;
  /** Depth, in card widths (negative = away from the viewer). */
  z: number;
  /** Turn towards the centre, in degrees. */
  r: number;
  /** 0 at the front → 1 far away; drives the fade to the page colour. */
  fog: number;
  /** Distance from the front; drives the light streak (hidden when the card is at rest). */
  sheen: number;
  /** Whole-card opacity: cards far from the front disappear. */
  alpha: number;
}

const smoothstep = (edge0: number, edge1: number, value: number): number => {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * Pose of a card `rel` places from the front (negative = before it). The first neighbour swings
 * round to about 58° and sits behind the front card; the rest compress towards the edge.
 */
export function cardPose(rel: number): CardPose {
  const a = Math.abs(rel);
  const side = Math.sign(rel);
  const near = Math.min(a, 1);
  const far = Math.max(a - 1, 0);
  return {
    x: side * (near * 0.88 + far * 0.34),
    z: -(near * 0.9 + far * 0.18),
    r: -side * (near * 58 + Math.min(far, 1) * 4),
    fog: clamp(a / 2.4, 0, 1),
    sheen: a,
    alpha: 1 - smoothstep(3, 4.2, a),
  };
}

export const nearestIndex = (pos: number, n: number): number => clamp(Math.round(pos), 0, n - 1);

/** Where a plain step lands: a whole card, never past either end. */
export const stepTarget = (pos: number, delta: number, n: number): number =>
  clamp(Math.round(pos) + delta, 0, n - 1);

/** Where a released drag settles: the position plus a short glide, snapped to a card. */
export const inertiaTarget = (pos: number, cardsPerSecond: number, n: number): number =>
  clamp(Math.round(pos + clamp(cardsPerSecond, -9, 9) * 0.3), 0, n - 1);

/** While dragging, the row may be pulled a little past either end (it springs back on release). */
export const rubberBand = (pos: number, n: number): number => clamp(pos, -0.35, n - 1 + 0.35);
