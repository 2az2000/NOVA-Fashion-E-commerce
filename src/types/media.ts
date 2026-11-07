/**
 * Image domain types shared by catalogue, cart, wishlist and editorial UI (docs/DATA_MODEL.md §2,
 * DECISION_LOG D-018). UI renders every one of these through `MediaImage`.
 */

export type ProductImageType = "front" | "back" | "side" | "detail" | "lifestyle" | "editorial";

export const productImageTypes: readonly ProductImageType[] = [
  "front",
  "back",
  "side",
  "detail",
  "lifestyle",
  "editorial",
];

/** Where an image comes from. `placeholder` = in-code art, never a photograph. */
export type ImageSource = "placeholder" | "owned" | "licensed";

/** Silhouettes of the tech-flat placeholder system — one or more per category. */
export type PlaceholderShape =
  "hoodie" | "tshirt" | "jacket" | "pants" | "cap" | "beanie" | "bag" | "sneaker" | "boot";

export const placeholderShapes: readonly PlaceholderShape[] = [
  "hoodie",
  "tshirt",
  "jacket",
  "pants",
  "cap",
  "beanie",
  "bag",
  "sneaker",
  "boot",
];

export interface MediaImageData {
  /** File URL, or `placeholder:{shape}/{type}` for placeholder art. */
  url: string;
  alt: string;
  source: ImageSource;
  type?: ProductImageType;
  /** True for 3D concept renders — labelled "Concept render" (ASSETS.md §5). */
  isConcept?: boolean;
  /** Required when `source === "licensed"` (ASSETS.md §7). */
  license?: string;
  attribution?: string;
  /** Intrinsic size for non-fill rendering. */
  width?: number;
  height?: number;
}
