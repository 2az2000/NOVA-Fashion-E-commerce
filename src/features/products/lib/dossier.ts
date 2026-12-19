import { clamp } from "@/lib/math";
import type { Product, ProductCategory, ProductImage } from "@/types/catalog";

/**
 * Pure rules and maths for the product page's "Turntable Dossier" (DESIGN.md, MOTION.md, D-034):
 * the product is read as a dossier of chapters while a three-sided plate of its photographs turns on
 * a measured ring. Which chapters exist, which photograph each face carries, and how far the plate
 * has turned at any scroll position live here; the components only move these numbers into CSS.
 */

export const CHAPTER_IDS = ["form", "cloth", "fit", "care", "delivery"] as const;
export type ChapterId = (typeof CHAPTER_IDS)[number];

/** The plate is a triangular prism. */
export const FACES = 3;

/** Where the plate stands while each chapter is read (logical degrees; 360 is the front again). */
const STOPS: Record<ChapterId, number> = {
  form: 0,
  cloth: 120,
  fit: 240,
  care: 360,
  delivery: 360,
};

/** Which face each chapter looks at. */
const FACE_OF: Record<ChapterId, number> = { form: 0, cloth: 1, fit: 2, care: 0, delivery: 0 };

export const stopOf = (id: ChapterId): number => STOPS[id];
export const faceOfChapter = (id: ChapterId): number => FACE_OF[id];

/** A chapter exists only when there is something true to say in it. */
export function dossierChapters(
  product: Pick<Product, "description" | "materials" | "fit" | "careInstructions">,
): ChapterId[] {
  const has: Record<ChapterId, boolean> = {
    form: product.description.trim().length > 0,
    cloth: product.materials.length > 0,
    fit: Boolean(product.fit),
    care: product.careInstructions.length > 0,
    delivery: true,
  };
  return CHAPTER_IDS.filter((id) => has[id]);
}

// ---------------------------------------------------------------------------------------------
// Faces: the product's own photographs, or an honest enlargement of one
// ---------------------------------------------------------------------------------------------

export interface Crop {
  /** Centre of the enlargement, as percentages of the photograph. */
  x: number;
  y: number;
  /** Enlargement factor. */
  k: number;
}

export interface DossierFace {
  image: ProductImage;
  /** Set when this face is an enlarged part of a photograph rather than a photograph of its own. */
  crop?: Crop;
  /** Caption naming the enlargement; non-apparel crops stay uncaptioned. */
  caption?: "cloth" | "detail";
}

const APPAREL: readonly ProductCategory[] = ["jackets", "hoodies", "tshirts", "pants"];

const CLOTH_CROP = { apparel: { x: 50, y: 46, k: 2.4 }, other: { x: 40, y: 45, k: 1.6 } };
const DRAPE_CROP = { apparel: { x: 50, y: 74, k: 1.7 }, other: { x: 60, y: 58, k: 1.6 } };

/**
 * The three faces for one colour's gallery: the front photograph; a detail photograph (else the
 * cloth enlarged from the front); a back, side or worn photograph (else the drape enlarged). An
 * editorial photograph is never a face. Returns `null` when there is no photograph at all.
 */
export function dossierFaces(
  images: ProductImage[],
  category: ProductCategory,
): [DossierFace, DossierFace, DossierFace] | null {
  const usable = images.filter((image) => image.type !== "editorial");
  const lead = usable.find((image) => image.type === "front") ?? usable[0];
  if (!lead) return null;
  const rest = usable.filter((image) => image.url !== lead.url);
  const detail = rest.find((image) => image.type === "detail");
  const other = ["back", "side", "lifestyle"]
    .map((type) => rest.find((image) => image.type === type))
    .find((image) => image !== undefined);
  const kind = APPAREL.includes(category) ? "apparel" : "other";
  const enlarged = (crop: Crop, caption: "cloth" | "detail"): DossierFace => ({
    image: lead,
    crop,
    caption: kind === "apparel" ? caption : undefined,
  });
  return [
    { image: lead },
    detail ? { image: detail } : enlarged(CLOTH_CROP[kind], "cloth"),
    other ? { image: other } : enlarged(DRAPE_CROP[kind], "detail"),
  ];
}

/** The distinct photographs behind the faces, in face order. */
export function photographsOf(faces: readonly DossierFace[]): ProductImage[] {
  const seen = new Set<string>();
  return faces
    .map((face) => face.image)
    .filter((image) => (seen.has(image.url) ? false : (seen.add(image.url), true)));
}

// ---------------------------------------------------------------------------------------------
// Scroll
// ---------------------------------------------------------------------------------------------

/** Scroll distance of one chapter, as a share of the viewport height. */
export const CHAPTER_SCROLL = 0.62;
/** Half-width (in chapters) of the rest around each chapter, where the plate holds still. */
export const PLATEAU = 0.2;
/** Extra scroll after the last chapter before the dossier lets go. */
export const RELEASE = 0.3;

/** Height of the pinned track in viewport units. */
export const trackHeight = (chapters: number): number =>
  Math.round((1 + CHAPTER_SCROLL * Math.max(0, chapters - 1) + RELEASE) * 100);

/** Reading position in chapters (a float) from how far the track's top has passed the viewport. */
export function readingPosition(passed: number, viewportH: number, chapters: number): number {
  if (viewportH <= 0) return 0;
  return clamp(passed / (CHAPTER_SCROLL * viewportH), 0, Math.max(0, chapters - 1));
}

/** Scroll distance past the track's top at which a chapter rests. */
export const chapterOffset = (index: number, viewportH: number): number =>
  index * CHAPTER_SCROLL * viewportH;

const smoothstep = (t: number): number => t * t * (3 - 2 * t);

/** The plate's turn at reading position `u`: still near each chapter, eased between two. */
export function angleAt(u: number, stops: readonly number[]): number {
  const last = stops.length - 1;
  if (last < 0) return 0;
  const at = clamp(u, 0, last);
  const from = Math.floor(at);
  const to = Math.min(last, from + 1);
  const t = clamp((at - from - PLATEAU) / (1 - 2 * PLATEAU), 0, 1);
  return (stops[from] ?? 0) + ((stops[to] ?? 0) - (stops[from] ?? 0)) * smoothstep(t);
}

/** The chapter being read. */
export const activeChapter = (u: number, chapters: number): number =>
  clamp(Math.round(u), 0, Math.max(0, chapters - 1));
