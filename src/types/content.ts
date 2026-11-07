import type { MediaAsset, Product, ProductSpec } from "@/types/commerce";

export interface HeroContent {
  kicker: string;
  /** Headline lines, rendered as separate masked lines. */
  headline: [string, string];
  support: string;
  product: Product;
}

export interface Collection {
  slug: string;
  chapter: string;
  title: string;
  season: string;
  statement: string;
  description: string;
  keyMedia: MediaAsset;
  detailMedia: MediaAsset;
  specs: ProductSpec[];
}

export interface LookbookLook {
  id: string;
  index: number;
  title: string;
  caption: string;
  media: MediaAsset;
  products: Pick<Product, "slug" | "code" | "name">[];
}

export interface CampaignFilm {
  title: string;
  poster: MediaAsset;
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

export interface HomepageContent {
  hero: HeroContent;
  collection: Collection;
  featured: Product[];
  campaign: Campaign;
}
