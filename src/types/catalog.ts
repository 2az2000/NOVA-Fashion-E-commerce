import type { Money } from "@/types/commerce";
import type { MediaImageData, ProductImageType } from "@/types/media";

/**
 * Catalogue domain models (docs/DATA_MODEL.md §2, DECISION_LOG D-019). Strings are already
 * resolved to one locale by the repository; UI never sees `{ en, fa }` pairs.
 *
 * Migration note: supersedes the milestone-1 `Product` in `types/commerce.ts`, which the
 * homepage still uses until Phase 3 moves it onto this model.
 */

export type ProductCategory = "hoodies" | "tshirts" | "pants" | "jackets" | "accessories" | "shoes";

export const productCategories: readonly ProductCategory[] = [
  "jackets",
  "hoodies",
  "tshirts",
  "pants",
  "shoes",
  "accessories",
];

export type ProductStatus = "draft" | "active" | "archived";

export interface ProductColor {
  id: string;
  name: string;
  /** Swatch colour supplied by the catalogue (data, not a design token). */
  hex: string;
}

/** A colour × size combination. Stock and SKU live here, never on the product. */
export interface ProductVariant {
  id: string;
  sku: string;
  colorId: string;
  /** `null` = one size. */
  size: string | null;
  /** Overrides the product price when set. */
  price?: Money;
  stock: number;
}

export interface ProductImage extends MediaImageData {
  id: string;
  type: ProductImageType;
  /** Colour-specific image; colour-agnostic when absent. */
  colorId?: string;
  sortOrder: number;
  isPrimary: boolean;
}

/** Garment shapes the clothes rail knows how to hang (hanger width and shoulder drop depend on it). */
export const railGarments = ["tee", "knit", "hoodie", "shirt", "jacket", "coat"] as const;
export type RailGarment = (typeof railGarments)[number];

/**
 * `photographed`: the cut-out keeps the real wooden hanger it was photographed on and the rail only
 * adds a hook. `drawn`: the garment was photographed without one and the rail draws a hanger behind it.
 */
export const railHangers = ["photographed", "drawn"] as const;
export type RailHanger = (typeof railHangers)[number];

/**
 * A real photograph of the product cut out and normalised for the product-page clothes rail
 * (ASSETS.md §8). Every view is a real photograph: `back` and `side` exist only when photographed,
 * and the rail never invents them. `sourceImageId` is the product image the cut-out comes from.
 */
export interface ProductRail {
  front: string;
  back?: string;
  side?: string;
  garment: RailGarment;
  hanger: RailHanger;
  sourceImageId: string;
}

export interface ProductSEO {
  title: string;
  description: string;
  keywords: string[];
  ogImage?: string;
}

export interface Product {
  id: string;
  slug: string;
  /** Brand code, e.g. "N-01" (Latin in every locale). */
  code: string;
  /** Brand proper noun — Latin in every locale. */
  name: string;
  subtitle?: string;
  description: string;
  category: ProductCategory;
  collectionIds: string[];
  status: ProductStatus;
  featured: boolean;
  isNew: boolean;
  isBestSeller: boolean;
  /** Drives the "Popularity" sort (higher = more popular). */
  popularity: number;
  price: Money;
  compareAtPrice?: Money;
  materials: string[];
  fit?: string;
  careInstructions: string[];
  /** Ordered; derived from variants. */
  colors: ProductColor[];
  /** Ordered; `[]` = one size. */
  sizes: string[];
  images: ProductImage[];
  variants: ProductVariant[];
  sizeGuideId?: string;
  tags: string[];
  /** Present only when a clean cut-out of the product's own photograph exists. */
  rail?: ProductRail;
  seo: ProductSEO;
  createdAt: string;
  updatedAt: string;
}

export interface CollectionSpec {
  label: string;
  value: string;
}

export interface Collection {
  id: string;
  slug: string;
  name: string;
  /** Chapter index, e.g. "01"; absent for evergreen collections. */
  chapter?: string;
  season?: string;
  statement: string;
  description: string;
  heroImage: MediaImageData;
  detailImage: MediaImageData;
  specs: CollectionSpec[];
  productIds: string[];
}

export interface SizeGuide {
  id: string;
  category: ProductCategory;
  unit: "cm";
  columns: string[];
  rows: { size: string; values: string[] }[];
  notes: string[];
}

export interface Review {
  id: string;
  productId: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  body: string;
  author: string;
  createdAt: string;
  /** Prototype data — the UI must label these as sample reviews (CLAUDE.md rule 8). */
  isSample: true;
}

export interface Coupon {
  code: string;
  kind: "percent" | "fixed";
  /** Percent (0–100) or minor units for `fixed`. */
  value: number;
  minSubtotal?: Money;
  active: boolean;
}

export type ProductAvailability = "in_stock" | "low_stock" | "sold_out";
