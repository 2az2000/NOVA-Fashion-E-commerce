import type { Product, ProductCategory, ProductImage } from "@/types/catalog";

/**
 * Pure rules for the product page's staircase (DESIGN.md "The Falling Photograph", D-052): which
 * chapters a product has, which step each one is read on, and which view of the product lies in each
 * step's mould. The motion of the photograph between the steps lives in `fall.ts`.
 */

export const CHAPTER_IDS = ["form", "cloth", "fit", "care", "delivery"] as const;
export type ChapterId = (typeof CHAPTER_IDS)[number];

/** One resting place and three falls. */
export const STEPS = 4;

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

/** The step a chapter is read on: one each, and the last step takes whatever is left. */
export const stepOfChapter = (index: number): number => Math.min(index, STEPS - 1);

// ---------------------------------------------------------------------------------------------
// Views: the product's own photographs, then honest enlargements of the leading one
// ---------------------------------------------------------------------------------------------

export interface Crop {
  /** Centre of the enlargement, as percentages of the photograph. */
  x: number;
  y: number;
  /** Enlargement factor. */
  k: number;
}

export interface DossierView {
  image: ProductImage;
  /** Set when this view is an enlarged part of a photograph rather than a photograph of its own. */
  crop?: Crop;
  /** Names the enlargement in its caption. */
  caption?: "cloth" | "detail";
}

type Crops = readonly [middle: Crop, lower: Crop, upper: Crop];

const APPAREL: readonly ProductCategory[] = ["jackets", "hoodies", "tshirts", "pants"];

const APPAREL_CROPS: Crops = [
  { x: 50, y: 46, k: 2.4 },
  { x: 50, y: 74, k: 1.7 },
  { x: 50, y: 24, k: 2 },
];
const OBJECT_CROPS: Crops = [
  { x: 40, y: 45, k: 1.6 },
  { x: 60, y: 58, k: 1.6 },
  { x: 50, y: 24, k: 2 },
];

/** Photographs whose subject is off-centre, or one flat colour in the middle: where to look instead. */
const CROPS_BY_CODE: Partial<Record<string, Crops>> = {
  "N-12": [
    { x: 50, y: 15, k: 2.4 },
    { x: 0, y: 20, k: 2.2 },
    { x: 50, y: 15, k: 2.4 },
  ],
  "N-13": [
    { x: 100, y: 60, k: 2 },
    { x: 0, y: 100, k: 1.7 },
    { x: 50, y: 0, k: 2 },
  ],
  "N-22": [
    { x: 13, y: 83, k: 2.2 },
    { x: 100, y: 80, k: 2.2 },
    { x: 50, y: 100, k: 1.5 },
  ],
  "N-24": [
    { x: 0, y: 35, k: 2.4 },
    { x: 100, y: 100, k: 2.2 },
    { x: 50, y: 0, k: 1.7 },
  ],
  "N-25": [
    { x: 96, y: 35, k: 2.2 },
    { x: 55, y: 85, k: 1.7 },
    { x: 10, y: 30, k: 2 },
  ],
  "N-31": [
    { x: 0, y: 91, k: 2.6 },
    { x: 96, y: 91, k: 2.6 },
    { x: 35, y: 100, k: 1.5 },
  ],
};

/**
 * One view per step for one colour's gallery. The front photograph lies on the first step. Then a
 * detail photograph (else the middle enlarged), a back, side or worn photograph (else the lower part
 * enlarged) and any further photograph (else the upper part enlarged). An editorial photograph is
 * never used. Returns `null` when there is no photograph at all.
 */
export function dossierViews(
  images: ProductImage[],
  category: ProductCategory,
  code = "",
): DossierView[] | null {
  const usable = images.filter((image) => image.type !== "editorial");
  const lead = usable.find((image) => image.type === "front") ?? usable[0];
  if (!lead) return null;
  const rest = usable.filter((image) => image.url !== lead.url);
  const take = (type: ProductImage["type"]) => {
    const at = rest.findIndex((image) => image.type === type);
    return at < 0 ? undefined : rest.splice(at, 1)[0];
  };
  const detail = take("detail");
  const worn = take("back") ?? take("side") ?? take("lifestyle");
  const further = rest[0];

  const apparel = APPAREL.includes(category);
  const [middle, lower, upper] = CROPS_BY_CODE[code] ?? (apparel ? APPAREL_CROPS : OBJECT_CROPS);
  const enlarged = (crop: Crop, caption: "cloth" | "detail"): DossierView => ({
    image: lead,
    crop,
    // A bag or a shoe has no cloth to show.
    caption: apparel ? caption : "detail",
  });
  return [
    { image: lead },
    detail ? { image: detail } : enlarged(middle, "cloth"),
    worn ? { image: worn } : enlarged(lower, "detail"),
    further ? { image: further } : enlarged(upper, "detail"),
  ];
}

/** The distinct photographs behind the views, in step order. */
export function photographsOf(views: readonly DossierView[]): ProductImage[] {
  const seen = new Set<string>();
  return views
    .map((view) => view.image)
    .filter((image) => (seen.has(image.url) ? false : (seen.add(image.url), true)));
}
