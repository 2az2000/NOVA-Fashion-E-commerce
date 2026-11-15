import { getProductAvailability, getQuickAddVariant } from "@/features/catalog/lib/availability";
import { cardImages } from "@/features/catalog/lib/gallery";
import { clamp } from "@/lib/math";
import type { Product, ProductColor, ProductImage, ProductVariant } from "@/types/catalog";

/**
 * Pure rules and maths for the homepage "Turntable Stage" (DESIGN.md, MOTION.md). A product's own
 * photographs are the faces of one real 3D object: one photograph is a flat print, two make a slab,
 * three a triangular prism. Nothing here invents a view; the component only moves these numbers
 * into CSS variables. Angles are screen-true degrees of `rotateY` on the turn group (positive turns
 * the right edge away); `sign` is 1 in LTR and -1 in RTL, so "next" always arrives from the inline end.
 */

/** Most faces one object can have (a triangular prism). */
export const MAX_FACES = 3;
/** The server hands the stage at most this many products. */
export const STAGE_LIMIT = 12;
/** Fewer than this many qualifying best sellers: the homepage shows the plain product rail. */
export const MIN_STAGE_PRODUCTS = 2;

/** Product switch timing (ms): the outgoing print leaves, the faces swap, the new print arrives. */
export const SWITCH_OUT_MS = 360;
export const SWITCH_IN_MS = 700;
/** The incoming print waits at most this long for its lead photograph. */
export const DECODE_WAIT_MS = 600;
/** The entrance waits at most this long for the lead photograph. */
export const LEAD_WAIT_MS = 1200;
/** Total length of the entrance (the label card and strip are the last to settle). */
export const ENTRANCE_MS = 2000;
/** The landing ripple and light pulse start this long into a switch. */
export const RIPPLE_AT_MS = 700;
export const LIVE_DEBOUNCE_MS = 300;
/** Share of the stage that must be on screen to start the entrance. */
export const ENTRANCE_THRESHOLD = 0.25;

/** Drag: one plate width of pointer travel turns the object this many degrees. */
export const DRAG_DEGREES = 150;
/** A single flat print only rubber-bands this far each way. */
export const RUBBER_DEGREES = 6;
/** A fling may carry at most this many faces past the release point. */
const MAX_GLIDE_FACES = 1.4;

export interface StageFace {
  image: ProductImage;
  /** Colour of this photograph; absent for a colour-agnostic one. */
  colorId?: string;
}

const bySort = (a: ProductImage, b: ProductImage) => a.sortOrder - b.sortOrder;

/**
 * The faces of one product: up to three of its photographs, never an editorial one. The photographs
 * of the lead colour come first, then the first photograph of every other colour (so each colour can
 * be turned to), then colour-agnostic ones, then whatever is left. A colour without a photograph
 * has no face, so it is never offered. The same file is never used twice.
 */
export function buildFaces(product: Product, colorId?: string): StageFace[] {
  const usable = product.images.filter((image) => image.type !== "editorial").sort(bySort);
  const lead =
    colorId && product.colors.some((color) => color.id === colorId)
      ? colorId
      : (product.images.find((image) => image.isPrimary)?.colorId ?? product.colors[0]?.id);
  const others = product.colors.filter((color) => color.id !== lead).map((color) => color.id);

  const ordered: ProductImage[] = [
    ...usable.filter((image) => image.colorId === lead),
    ...others.flatMap((id) => usable.find((image) => image.colorId === id) ?? []),
    ...usable.filter((image) => !image.colorId),
    ...usable,
  ];
  const seen = new Set<string>();
  const faces: StageFace[] = [];
  for (const image of ordered) {
    if (faces.length >= MAX_FACES) break;
    if (seen.has(image.url)) continue;
    seen.add(image.url);
    faces.push({ image, colorId: image.colorId });
  }
  return faces;
}

/** Colours the object can be turned to, in catalogue order: only those that have a face. */
export function offeredColors(product: Product, faces: StageFace[]): ProductColor[] {
  const photographed = new Set(faces.flatMap((face) => (face.colorId ? [face.colorId] : [])));
  return product.colors.filter((color) => photographed.has(color.id));
}

/** The first face that shows this colour, or -1. */
export const faceOfColor = (faces: StageFace[], colorId: string): number =>
  faces.findIndex((face) => face.colorId === colorId);

/** The colour on show: the front face's own, else the one before it (a colour-agnostic face keeps it). */
export const colorOfFace = (faces: StageFace[], face: number, fallback: string): string =>
  faces[face]?.colorId ?? fallback;

// ---------------------------------------------------------------------------------------------
// Geometry
// ---------------------------------------------------------------------------------------------

/** Angle between two neighbouring faces. */
export const faceStep = (faces: number): number => 360 / Math.max(faces, 1);

/**
 * How far each face stands from the axis: a prism's silhouette equals the plate width (apothem of
 * an equilateral triangle, 0.289 plate widths); a slab is two plates back to back; a print is flat.
 */
export function apothem(faces: number): { plate: number; rem: number } {
  if (faces >= 3) return { plate: 1 / (2 * Math.tan(Math.PI / 3)), rem: 0 };
  if (faces === 2) return { plate: 0, rem: 0.2 };
  return { plate: 0, rem: 0 };
}

/** CSS length for the apothem, in terms of the `--plate-w` custom property. */
export function apothemCss(faces: number): string {
  const { plate, rem } = apothem(faces);
  if (plate === 0 && rem === 0) return "0rem";
  return plate > 0 ? `calc(var(--plate-w) * ${plate.toFixed(3)})` : `${rem}rem`;
}

const mod = (value: number, size: number): number => ((value % size) + size) % size;

/** Turn-group angle that brings `face` to the front (the continuous angle, not wrapped). */
export const angleOfFace = (face: number, faces: number, sign: number): number =>
  -sign * face * faceStep(faces) + 0;

/** Which face an angle is nearest to. */
export function nearestFace(angle: number, faces: number, sign: number): number {
  if (faces <= 1) return 0;
  return mod(Math.round((-sign * angle) / faceStep(faces)), faces);
}

/** The angle of the nearest face, staying on the same turn (a continuous value). */
export function snapAngle(angle: number, faces: number, sign: number): number {
  if (faces <= 1) return 0;
  const step = faceStep(faces);
  return -sign * Math.round((-sign * angle) / step) * step + 0;
}

/**
 * The angle that brings `face` to the front by the shortest way round from `angle`: never more than
 * 180 degrees (120 for a prism).
 */
export function turnTo(angle: number, face: number, faces: number, sign: number): number {
  const base = angleOfFace(face, faces, sign);
  return base + Math.round((angle - base) / 360) * 360 + 0;
}

/** One photograph on: a plain step is one face further round, so it can go on turning for ever. */
export const stepAngle = (angle: number, delta: number, faces: number, sign: number): number =>
  snapAngle(angle, faces, sign) - sign * delta * faceStep(faces) + 0;

/** Face index after a step, wrapping at both ends. */
export const stepFace = (face: number, delta: number, faces: number): number =>
  mod(face + delta, Math.max(faces, 1));

/** Dragging: `dx` pixels over a plate `plateWidth` pixels wide. A single print only rubber-bands. */
export function dragAngle(angle: number, dx: number, plateWidth: number, faces: number): number {
  if (plateWidth <= 0) return angle;
  const next = angle + (dx / plateWidth) * DRAG_DEGREES;
  return faces <= 1 ? clamp(next, -RUBBER_DEGREES, RUBBER_DEGREES) : next;
}

/**
 * Where a released drag settles: a short glide with the release velocity (pixels per second), then
 * the nearest face. A single print always eases back to flat.
 */
export function inertiaAngle(
  angle: number,
  velocity: number,
  plateWidth: number,
  faces: number,
  sign: number,
): number {
  if (faces <= 1 || plateWidth <= 0) return 0;
  const step = faceStep(faces);
  const glide = clamp(
    (velocity / plateWidth) * DRAG_DEGREES * 0.3,
    -step * MAX_GLIDE_FACES,
    step * MAX_GLIDE_FACES,
  );
  return snapAngle(angle + glide, faces, sign);
}

/**
 * Light streak across the faces: strongest while a face is mid-turn, none at rest.
 * `offset` is -1 to 1, how far the nearest face has turned either side of the front.
 */
export function sheenOf(
  angle: number,
  faces: number,
  sign: number,
): { strength: number; offset: number } {
  if (faces <= 1) return { strength: 0, offset: clamp(angle / RUBBER_DEGREES, -1, 1) };
  const step = faceStep(faces);
  const off = angle - snapAngle(angle, faces, sign);
  const fraction = clamp(Math.abs(off) / step, 0, 0.5);
  return { strength: Math.sin(Math.PI * fraction), offset: clamp((off / step) * 2, -1, 1) };
}

/** Direction the old print leaves and the new one arrives from: the way the strip index moved. */
export const directionOf = (from: number, to: number, sign: number): 1 | -1 =>
  (Math.sign(to - from) || 1) * sign > 0 ? 1 : -1;

// ---------------------------------------------------------------------------------------------
// Which products, and what the card offers
// ---------------------------------------------------------------------------------------------

/**
 * The products the stage shows: best sellers that have a photograph, in sample popularity order
 * (the mock `popularity` score; this is an invented order, never real sales), at most twelve.
 */
export function selectStageProducts(products: Product[], limit = STAGE_LIMIT): Product[] {
  return products
    .filter(
      (product) => product.isBestSeller && cardImages(product, undefined).primary !== undefined,
    )
    .sort((a, b) => b.popularity - a.popularity || a.slug.localeCompare(b.slug))
    .slice(0, limit);
}

export type QuickAdd =
  { kind: "soldOut" } | { kind: "chooseSize" } | { kind: "add"; variant: ProductVariant };

/**
 * What the label card's one primary action does. A sized product opens quick view (the colour on
 * the stage carried over); a one-size product with a decided, available colour is added directly;
 * a sold-out product (or colour) offers nothing but the note.
 */
export function quickAddDecision(product: Product, colorId: string | undefined): QuickAdd {
  if (getProductAvailability(product) === "sold_out") return { kind: "soldOut" };
  if (product.sizes.length > 0) return { kind: "chooseSize" };
  const variant = getQuickAddVariant(product, colorId);
  return variant ? { kind: "add", variant } : { kind: "soldOut" };
}
