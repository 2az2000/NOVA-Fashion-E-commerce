import { effectivePrice, getProductAvailability } from "@/features/catalog/lib/availability";
import { padIndex } from "@/lib/format";
import { clamp } from "@/lib/math";
import type { Money } from "@/types/commerce";
import type { Product, ProductRail } from "@/types/catalog";

/**
 * Pure rules and maths for the product page's clothes rail (DESIGN.md "The Rail", MOTION.md
 * "Clothes rail", D-033). Which products hang on the rail, how wide a piece is at each turn, where
 * each hanger rests, how the stage is sized and how the detail view's turn is limited all live here
 * so they can be tested; `rail-sim.ts` holds the spring simulation and the components only move
 * these numbers into transforms.
 *
 * Every piece is a real photograph cut out of its backdrop. Positions in the simulation are logical:
 * x grows from the inline start and angles are written for a left-to-right page; the components mirror
 * both when they paint a right-to-left one.
 */

// ---------------------------------------------------------------------------------------------
// Selection
// ---------------------------------------------------------------------------------------------

/** The rail never shows more pieces than this. */
export const MAX_RAIL_PIECES = 8;
/** Fewer qualifying pieces than this and the page keeps its plain "You may also like" cards. */
export const MIN_RAIL_PIECES = 3;

export type RailProduct = Product & { rail: ProductRail };

export const hasRail = (product: Product): product is RailProduct => product.rail !== undefined;

/** What the rail components render for one piece. Prices are resolved here, not in the component. */
export interface RailCard {
  id: string;
  slug: string;
  code: string;
  name: string;
  subtitle?: string;
  price: Money;
  compareAt?: Money;
  material?: string;
  fit?: string;
  colorId?: string;
  /** Swatch of the colour on show: the stage takes its tint from it (D-049). */
  hex?: string;
  rail: ProductRail;
}

export function toRailCard(product: RailProduct): RailCard {
  return {
    id: product.id,
    slug: product.slug,
    code: product.code,
    name: product.name,
    subtitle: product.subtitle,
    price: effectivePrice(product),
    compareAt: product.compareAtPrice,
    material: product.materials[0],
    fit: product.fit,
    colorId: product.colors[0]?.id,
    hex: product.colors[0]?.hex,
    rail: product.rail,
  };
}

/**
 * The pieces hung on one product page: must have a cut-out, not the current product, not sold out.
 * A different category comes first (the rail completes the outfit), then a shared collection, then
 * the mock popularity score. Fewer than `min` qualifying pieces returns nothing.
 */
export function selectRailProducts(
  current: Product,
  products: Product[],
  limit = MAX_RAIL_PIECES,
  min = MIN_RAIL_PIECES,
): RailProduct[] {
  const rank = (product: RailProduct) =>
    (product.category !== current.category ? 2 : 0) +
    (product.collectionIds.some((id) => current.collectionIds.includes(id)) ? 1 : 0);
  const pool = products
    .filter(hasRail)
    .filter(
      (product) => product.id !== current.id && getProductAvailability(product) !== "sold_out",
    )
    .sort((a, b) => rank(b) - rank(a) || b.popularity - a.popularity || a.id.localeCompare(b.id))
    .slice(0, limit);
  return pool.length >= min ? pool : [];
}

/** "01 / 05" counter, in the locale's digits. */
export const counterLabel = (index: number, total: number, locale = "en"): string =>
  `${padIndex(index + 1, locale)} / ${padIndex(total, locale)}`;

// ---------------------------------------------------------------------------------------------
// Geometry: a piece is a 200 x 310 canvas (the cut-outs are that at 4x); the hook's tip is at y = 0
// ---------------------------------------------------------------------------------------------

export const VB_W = 200;
export const VB_H = 310;
export const ASPECT = VB_W / VB_H;
/** The rail's centre line, in canvas units from the top of a piece. */
export const HOOK_TOP = 4;
/** The rail bar's radius, in canvas units. */
export const RAIL_R = 4.6;
/** Where a hook meets its hanger (the collar apex, or the top of a photographed wooden hanger). */
export const APEX_Y = 34;
/** Resting turn of every piece: edge-on, so a rail of them reads as a row of hangers. */
export const REST = -70;
export const PERSPECTIVE = 1100;
/** Gap between neighbours, as a share of the piece height. */
export const GAP = 0.035;
export const MAX_H = 440;
/** Below this piece height the rail becomes a swipe carousel. */
export const MIN_WIDE_H = 200;
export const CAROUSEL_H = 340;
/** Share of the canvas width a piece fills at rest: a side photograph is thin, a turned front is not. */
export const SIDE_WITH_PHOTO = 0.3;
export const SIDE_FRONT_ONLY = 0.4;
/** A piece facing the front fills this share of the canvas width. */
export const FRONT_SPAN = 0.94;

export interface RailPhotos {
  back?: string;
  side?: string;
}

/** A piece with a real side photograph rests thin; without one its front photo is simply turned away. */
export const sideWidthOf = (rail: RailPhotos): number =>
  rail.side ? SIDE_WITH_PHOTO : SIDE_FRONT_ONLY;

/** Horizontal room a piece takes at a given turn (`angle` runs from REST up to 0). */
export function footprint(h: number, angle: number, sideW = SIDE_FRONT_ONLY): number {
  const e = clamp(1 - angle / REST, 0, 1);
  const ease = e * e * (3 - 2 * e);
  return h * ASPECT * (sideW + (FRONT_SPAN - sideW) * ease);
}

/** Lambert-style light on a piece as it turns away: 1 facing the front, darker at rest. */
export function lambert(angle: number): number {
  const r = (angle * Math.PI) / 180;
  const diffuse = Math.max(0, Math.sin(r) * 0.42 + Math.cos(r) * 0.91);
  return 0.66 + 0.34 * diffuse;
}

export interface RailSize {
  width: number;
  h: number;
  carousel: boolean;
}

/** Piece height for a stage width: as tall as fits, a swipe carousel when that gets too small. */
export function measureRail(width: number, sideWidths: number[], maxH = MAX_H): RailSize {
  const count = Math.max(1, sideWidths.length);
  const sideW = sideWidths.reduce((sum, w) => sum + w, 0) / count;
  const restK = footprint(1, REST, sideW) + GAP;
  const activeK = footprint(1, 0, sideW) + GAP;
  const fit = (width - 24) / (count * restK + (activeK - restK));
  const carousel = fit < MIN_WIDE_H;
  const h = carousel ? Math.min(CAROUSEL_H, Math.max(220, width * 0.86)) : Math.min(maxH, fit);
  return { width, h: Math.round(h), carousel };
}

/**
 * Resting x of every hanger. On a wide stage the row is centred as a whole and the `front` piece
 * takes the room it needs; in carousel mode the `front` piece sits in the middle and the others line
 * up either side.
 */
export function railTargets(
  h: number,
  width: number,
  carousel: boolean,
  front: number | null,
  sideWidths: number[],
): number[] {
  const feet = sideWidths.map((sideW, i) => footprint(h, i === front ? 0 : REST, sideW) + h * GAP);
  if (carousel) {
    const centre = front ?? 0;
    const xs = feet.map(() => 0);
    xs[centre] = width / 2;
    for (let i = centre + 1; i < feet.length; i++) {
      xs[i] = (xs[i - 1] ?? 0) + ((feet[i - 1] ?? 0) + (feet[i] ?? 0)) / 2;
    }
    for (let i = centre - 1; i >= 0; i--) {
      xs[i] = (xs[i + 1] ?? 0) - ((feet[i + 1] ?? 0) + (feet[i] ?? 0)) / 2;
    }
    return xs;
  }
  const total = feet.reduce((sum, f) => sum + f, 0);
  let cursor = (width - total) / 2;
  return feet.map((f) => {
    const x = cursor + f / 2;
    cursor += f;
    return x;
  });
}

/**
 * Where the hangers wait before the rail is first seen: pushed together at the inline start, as
 * close as the simulation allows, so the first look is the rail being drawn open.
 */
export function bunchedStart(h: number, sideWidths: number[]): number[] {
  let x = 0;
  return sideWidths.map((sideW, i) => {
    const previous = sideWidths[i - 1];
    x =
      previous === undefined
        ? h * 0.06 + footprint(h, REST, sideW) / 2
        : x + minCentreGap(h, REST, previous, REST, sideW);
    return x;
  });
}

/** The label under the piece in front follows it, but never past the ends of the stage. */
export function labelCentre(x: number, width: number, labelWidth: number, inset = 16): number {
  const half = labelWidth / 2 + inset;
  return width <= half * 2 ? width / 2 : clamp(x, half, width - half);
}

/** How far the piece in front turns toward the pointer (degrees each way). */
export const LEAN_LIMIT = 18;

/** Turn of the piece in front for a pointer `dx` px from its centre: it looks at the hand. */
export const leanTurn = (dx: number, h: number): number =>
  clamp(dx / ((h * ASPECT) / 2), -1, 1) * LEAN_LIMIT;

/** The same x from the other end of the stage (a right-to-left page paints the simulation mirrored). */
export const mirrorX = (x: number, width: number): number => width - x;

/** Smallest centre distance two neighbours may have. */
export const minCentreGap = (
  h: number,
  angleA: number,
  sideA: number,
  angleB: number,
  sideB: number,
): number => (footprint(h, angleA, sideA) + footprint(h, angleB, sideB)) / 2 + h * 0.012;

/** Damping for a spring of this stiffness at a given damping ratio. */
export const dampingFor = (stiffness: number, ratio: number): number =>
  2 * Math.sqrt(stiffness) * ratio;

// ---------------------------------------------------------------------------------------------
// Keyboard and pointer
// ---------------------------------------------------------------------------------------------

export type RailKey = "next" | "previous" | "first" | "last";

/** Arrow keys follow reading direction: in RTL the left arrow is "next". */
export function railKey(key: string, rtl: boolean): RailKey | null {
  if (key === "Home") return "first";
  if (key === "End") return "last";
  if (key === "ArrowRight") return rtl ? "previous" : "next";
  if (key === "ArrowLeft") return rtl ? "next" : "previous";
  return null;
}

/** Index a key lands on, clamped to the rail. */
export function stepIndex(from: number, key: RailKey, count: number): number {
  if (key === "first") return 0;
  if (key === "last") return count - 1;
  return clamp(from + (key === "next" ? 1 : -1), 0, count - 1);
}

/** Pointer travel in the stage's logical direction (screen travel flips sign in RTL). */
export const logicalDelta = (screenDelta: number, rtl: boolean): number =>
  rtl ? -screenDelta : screenDelta;

/** A swipe or flick on the carousel moves it by one piece, or 0. */
export function swipeStep(dx: number, velocity: number): -1 | 0 | 1 {
  if (Math.abs(dx) <= 40 && Math.abs(velocity) <= 0.45) return 0;
  return dx < 0 ? 1 : -1;
}

// ---------------------------------------------------------------------------------------------
// Detail view turn
// ---------------------------------------------------------------------------------------------

/** A piece with a real back photograph turns freely: a drag may go this far from where it started. */
export const DETAIL_SPIN_LIMIT = 220;
/** A front-only photograph can be turned this far each way before it stops. */
export const DETAIL_LIMIT = 40;
/** Degrees of turn per pixel of drag. */
export const DETAIL_DEGREES_PER_PX = 0.45;

/** Rubber band: full response near the middle, a growing resistance, never beyond the limit. */
export function rubberBand(angle: number, limit = DETAIL_LIMIT): number {
  const magnitude = Math.abs(angle);
  const banded = limit * (1 - Math.exp(-magnitude / limit));
  return Math.sign(angle) * banded;
}

/** Which face a released turn settles on: the one facing you after the drag. */
export function facingAfter(angle: number): "front" | "back" {
  const facing = ((angle % 360) + 360) % 360;
  return facing > 90 && facing < 270 ? "back" : "front";
}

/** Shortest-path target angle for flipping to a face from the current angle. */
export function turnTarget(value: number, face: "front" | "back"): number {
  const base = Math.round(value / 360) * 360;
  let target = base + (face === "back" ? 180 : 0);
  if (Math.abs(target - value) > 180) target -= 360 * Math.sign(target - value);
  return target;
}
