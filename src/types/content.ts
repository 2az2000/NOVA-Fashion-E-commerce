import type { Collection, Product, ProductCategory } from "@/types/catalog";
import type { MediaImageData } from "@/types/media";

/** Editorial content models (homepage). Strings already resolved to one locale. */

export type ProductRef = Pick<Product, "slug" | "code" | "name">;

export interface HeroContent {
  kicker: string;
  /** Headline lines, rendered as separate masked lines. */
  headline: [string, string];
  support: string;
  product: Product;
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

export interface CampaignFilm {
  title: string;
  poster: MediaImageData;
  /** `null` until the film exists — UI shows the poster with an honest "in production" label. */
  src: string | null;
  durationLabel: string;
}

export interface Campaign {
  title: string;
  kicker: string;
  statement: string;
  looks: LookbookLook[];
  film: CampaignFilm;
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
  /** Representative product for the tile art (its placeholder silhouette / colour). */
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
