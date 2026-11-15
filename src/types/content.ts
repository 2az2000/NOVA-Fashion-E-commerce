import type { Collection, Product, ProductCategory } from "@/types/catalog";
import type { MediaImageData } from "@/types/media";

/** Editorial content models (homepage). Strings already resolved to one locale. */

export type ProductRef = Pick<Product, "slug" | "code" | "name">;

export interface HeroContent {
  kicker: string;
  /** Headline lines, rendered as separate masked lines. */
  headline: [string, string];
  support: string;
  /** Cut-out figure on a transparent background, composed in front of the wordmark. */
  image: MediaImageData;
  product: Product;
  /** Listed products in the catalogue, shown beside the hero piece. */
  pieceCount: number;
  /** Collection the primary CTA opens. */
  collectionSlug: string;
}

export interface LookbookLook {
  id: string;
  index: number;
  title: string;
  caption: string;
  media: MediaImageData;
  products: ProductRef[];
}

export interface ShopTheLook {
  kicker: string;
  title: string;
  body: string;
  image: MediaImageData;
  /** x / y are percentages of the photograph. */
  pins: { product: Product; x: number; y: number }[];
}

export interface Campaign {
  title: string;
  kicker: string;
  statement: string;
  looks: LookbookLook[];
  shopTheLook: ShopTheLook;
}

export interface BrandStory {
  kicker: string;
  title: string;
  paragraphs: string[];
  principles: { title: string; body: string }[];
  image: MediaImageData;
}

export interface CategoryTile {
  category: ProductCategory;
  count: number;
  /** Representative product whose photograph illustrates the tile. */
  product: Product;
}

/** Role of a piece in The Edit; the label above its card follows it. */
export type EditRole = "piece" | "styled" | "complete";

/** Where a card sits beside the lead photograph on desktop (the rails either side of the plate). */
export type EditPlacement =
  "start-top" | "start-bottom" | "start-both" | "end-top" | "end-bottom" | "end-both";

export interface EditPiece {
  product: Product;
  role: EditRole;
  placement: EditPlacement;
}

/** "The Edit": one lead photograph and the pieces around it, chosen by the editor (data). */
export interface TheEdit {
  statement: string;
  lead: {
    image: MediaImageData;
    /** The piece worn in the photograph; absent when the lead is only a product photograph. */
    subject?: string;
  };
  /** In reading order. */
  pieces: EditPiece[];
  /** ISO dates of the oldest and newest piece shown. */
  dateRange: { from: string; to: string };
}

export interface HomepageContent {
  hero: HeroContent;
  /** The editor's picks; `null` falls back to the plain new-arrivals rail. */
  edit: TheEdit | null;
  newArrivals: Product[];
  featuredCollection: { collection: Collection; products: Product[] };
  /** Best-seller rail, shown only when the stage has too few products. */
  bestSellers: Product[];
  /** The Turntable Stage's products in sample popularity order; `null` falls back to the rail. */
  stage: Product[] | null;
  categories: CategoryTile[];
  campaign: Campaign;
  story: BrandStory;
  /** Every product rendered on the page — feeds the single quick-view dialog. */
  quickViewProducts: Product[];
}
