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

export interface HomepageContent {
  hero: HeroContent;
  newArrivals: Product[];
  featuredCollection: { collection: Collection; products: Product[] };
  bestSellers: Product[];
  categories: CategoryTile[];
  campaign: Campaign;
  story: BrandStory;
  /** Every product rendered on the page — feeds the single quick-view dialog. */
  quickViewProducts: Product[];
}
