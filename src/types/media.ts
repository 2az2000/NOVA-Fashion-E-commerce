/**
 * Image domain types shared by catalogue, cart, wishlist and editorial UI (docs/DATA_MODEL.md §2,
 * DECISION_LOG D-018). UI renders every one of these through `MediaImage`.
 */

export const productImageTypes = [
  "front",
  "back",
  "side",
  "detail",
  "lifestyle",
  "editorial",
] as const;

export type ProductImageType = (typeof productImageTypes)[number];

/** Where an image comes from. `licensed` images carry their licence (ASSETS.md §5). */
export type ImageSource = "owned" | "licensed";

export interface MediaImageData {
  /** Site-relative file URL. */
  url: string;
  alt: string;
  source: ImageSource;
  type?: ProductImageType;
  /** Required when `source === "licensed"` (ASSETS.md §7). */
  license?: string;
  attribution?: string;
  /** Intrinsic size for non-fill rendering. */
  width?: number;
  height?: number;
}
