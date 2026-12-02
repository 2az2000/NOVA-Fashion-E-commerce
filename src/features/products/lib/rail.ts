import { effectivePrice, getProductAvailability } from "@/features/catalog/lib/availability";
import { clamp } from "@/lib/math";
import type { Money } from "@/types/commerce";
import type { Product, ProductRail } from "@/types/catalog";

/**
 * Pure rules and maths for the product page's clothes rail (DESIGN.md "The Rail", MOTION.md
 * "Clothes rail", D-033). The rail is a rack you flip through: pieces hang close together and
 * overlap, each leaning a little on its hook; the piece you reach for parts the rack and turns to
 * face you. Which products hang, how the rack is laid out and which piece a pointer is over all live
 * here so they can be tested; the component only turns these numbers into transforms.
 *
 * Every piece is a real photograph cut out of its backdrop. Positions are logical (x grows from the
 * inline start); the component mirrors x and the lean when it paints a right-to-left page.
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

/** What the rail component renders for one piece. Prices are resolved here, not in the component. */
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

/**
 * Hanging order: the best match hangs in the middle of the rack, facing you, and the next best
 * alternate outwards (right, left, right…). Takes ranked items, returns them in rack order.
 */
export function hangCentreOut<T>(ranked: readonly T[]): T[] {
  const rack: T[] = [];
  ranked.forEach((item, rank) => {
    if (rank % 2 === 1) rack.push(item);
    else rack.unshift(item);
  });
  return rack;
}

/** Index of the middle piece, the one that faces you first. */
export const centreIndex = (count: number): number => Math.max(0, Math.floor((count - 1) / 2));

/** "01 / 05" counter. */
export const counterLabel = (index: number, total: number): string =>
  `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;

// ---------------------------------------------------------------------------------------------
// Piece geometry: the cut-out canvas is 800 x 1240, the component's 200 x 310 viewBox at 4x
// ---------------------------------------------------------------------------------------------

export const VB_W = 200;
export const VB_H = 310;
export const ASPECT = VB_W / VB_H;
/** Where every hook meets its hanger (the collar apex, or the top of a photographed hanger). */
export const APEX = { x: 100, y: 34 } as const;
/** Centre line of the rail bar, in viewBox units from the top of a piece. */
export const BAR_Y = 9;
/** Share of the canvas width the garment itself spans (the hit area and the visible half-width). */
export const GARMENT_SPAN = 0.84;

// ---------------------------------------------------------------------------------------------
// The rack
// ---------------------------------------------------------------------------------------------

/** How far a piece in the stack leans on its hook (degrees, about the vertical axis). */
export const LEAN = 38;
/** Extra room either side of the piece facing you, as a share of the piece width. */
export const PART = 0.34;
/** How far the stacks sit behind the facing piece, as a share of the piece width. */
export const DEPTH = 0.28;
/** Distance between neighbours in a stack, as a share of the piece width. */
export const MIN_PITCH = 0.17;
export const MAX_PITCH = 0.42;
/** Tallest a piece is drawn (px) and the share of the viewport height it may take. */
export const MAX_H = 560;
export const MIN_H = 300;
export const VIEWPORT_SHARE = 0.64;
/** Below this stage width the rack slides under a fixed centre instead of standing still. */
export const NARROW = 640;

export interface RackGeometry {
  count: number;
  /** Stage width (px). */
  width: number;
  /** Piece height and width (px). */
  h: number;
  w: number;
  pitch: number;
  part: number;
  depth: number;
  /** `true`: the whole rack fits and stands still; `false`: it slides to keep the facing piece centred. */
  still: boolean;
}

/** Sizes the rack for a stage width and viewport height. */
export function measureRack(width: number, count: number, viewportH: number): RackGeometry {
  const n = Math.max(1, count);
  const tallest = Math.max(MIN_H, Math.min(MAX_H, viewportH * VIEWPORT_SHARE));
  if (width < NARROW) {
    const w = Math.min(width * 0.62, tallest * ASPECT);
    return {
      count: n,
      width,
      h: Math.round(w / ASPECT),
      w,
      pitch: w * MIN_PITCH,
      part: w * PART,
      depth: w * DEPTH,
      still: false,
    };
  }
  const h = tallest;
  const w = h * ASPECT;
  const part = w * PART;
  // The rack's widest extent: every stack plus both partings plus the facing piece.
  const room = width * 0.96 - 2 * part - w * GARMENT_SPAN;
  const fitted = n > 1 ? room / (n - 1) : w * MAX_PITCH;
  const pitch = clamp(fitted, w * MIN_PITCH, w * MAX_PITCH);
  return {
    count: n,
    width,
    h: Math.round(h),
    w,
    pitch,
    part,
    depth: w * DEPTH,
    still: fitted >= w * MIN_PITCH,
  };
}

const smooth = (t: number) => t * t * (3 - 2 * t);

export interface PiecePose {
  /** Centre x of the piece in logical stage px (before the rack offset). */
  x: number;
  /** Lean about the hook (degrees, logical: positive leans the inline-end edge away). */
  angle: number;
  /** Depth (px, negative is further away). */
  z: number;
  /** Darkening of a piece in the stack, 0 for the facing piece. */
  shade: number;
  /** Stacking order: the piece nearest the facing one is on top. */
  layer: number;
}

/**
 * Pose of piece `i` while piece `f` (a float while the rack moves) faces you. `open` runs 0 → 1 as
 * the rack first comes into view: a closed rack has no parting and every piece in the stack.
 */
export function rackPose(i: number, f: number, g: RackGeometry, open = 1): PiecePose {
  const d = i - f;
  const a = Math.abs(d);
  const s = Math.sign(d);
  const near = smooth(Math.min(a, 1));
  const lean = 1 - open * (1 - near);
  return {
    x: i * g.pitch + s * g.part * near * open,
    angle: (s || 1) * LEAN * lean,
    z: -g.depth * lean - g.depth * 0.12 * Math.max(a - 1, 0),
    shade: Math.min(0.2, 0.09 * lean + 0.025 * Math.max(a - 1, 0)),
    layer: 1000 - Math.round(a * 100),
  };
}

/** Where the rack's first piece sits (px from the inline start) so the rack is centred. */
export function rackOffset(f: number, g: RackGeometry): number {
  if (g.still) return (g.width - (g.count - 1) * g.pitch) / 2;
  return g.width / 2 - f * g.pitch;
}

/**
 * The piece a pointer at logical x is over, given which piece faces you now. The facing piece
 * claims its own width; in the stacks each piece owns the strip that shows past its neighbour.
 */
export function pieceAt(px: number, facing: number, g: RackGeometry): number {
  const offset = rackOffset(facing, g);
  const half = (g.w * GARMENT_SPAN) / 2;
  const shown = half * Math.cos((LEAN * Math.PI) / 180);
  let best = facing;
  let bestDistance = Infinity;
  for (let j = 0; j < g.count; j++) {
    const s = Math.sign(j - facing);
    const x = offset + j * g.pitch + s * g.part;
    const centre = s === 0 ? x : x + s * (shown - g.pitch / 2);
    const distance = Math.abs(px - centre) - (s === 0 ? half * 0.6 : 0);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = j;
    }
  }
  return best;
}

/** Pixels of drag that move the sliding rack by one piece. */
export const dragUnit = (g: RackGeometry): number => Math.max(g.pitch, g.w * 0.38);

/** Where a released drag settles: the nearest piece after a short throw in the flick's direction. */
export function settleIndex(f: number, velocityPxPerMs: number, g: RackGeometry): number {
  const throwPieces = (-velocityPxPerMs * 180) / dragUnit(g);
  return clamp(Math.round(f + clamp(throwPieces, -2, 2)), 0, g.count - 1);
}

/** One semi-implicit Euler step of a damped spring: returns the new `[position, velocity]`. */
export function springStep(
  position: number,
  velocity: number,
  target: number,
  stiffness: number,
  damping: number,
  dt: number,
): [number, number] {
  const v = velocity + (-stiffness * (position - target) - damping * velocity) * dt;
  return [position + v * dt, v];
}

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

// ---------------------------------------------------------------------------------------------
// Detail view turn
// ---------------------------------------------------------------------------------------------

/** A front-only photograph can be turned this far each way before it stops. */
export const DETAIL_LIMIT = 40;
/** Degrees of turn per pixel of drag. */
export const DETAIL_DEGREES_PER_PX = 0.35;

/** Rubber band: full response near the middle, a growing resistance, never beyond the limit. */
export function rubberBand(angle: number, limit = DETAIL_LIMIT): number {
  const magnitude = Math.abs(angle);
  const banded = limit * (1 - Math.exp(-magnitude / limit));
  return Math.sign(angle) * banded;
}
