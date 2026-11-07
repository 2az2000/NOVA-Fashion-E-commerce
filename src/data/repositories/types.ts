import type { Product } from "@/types/commerce";
import type { Campaign, Collection, HeroContent, LookbookLook } from "@/types/content";

/** Hero copy as stored in the CMS — references its product by slug. */
export type HeroCopy = Omit<HeroContent, "product"> & { productSlug: string };

/** Campaign as stored — looks reference products by slug; resolved by the homepage loader. */
export type CampaignRecord = Omit<Campaign, "looks"> & {
  looks: (Omit<LookbookLook, "products"> & { productSlugs: string[] })[];
};

export interface ProductRepository {
  listFeatured(): Promise<Product[]>;
  getBySlug(slug: string): Promise<Product | null>;
  listBySlugs(slugs: string[]): Promise<Product[]>;
}

export interface ContentRepository {
  getHero(): Promise<HeroCopy>;
  getActiveCollection(): Promise<Collection>;
  getCampaign(): Promise<CampaignRecord>;
}

export interface Repositories {
  products: ProductRepository;
  content: ContentRepository;
}

/** Thrown by repositories when the data source fails or returns invalid data. */
export class DataSourceError extends Error {
  constructor(
    message: string,
    readonly source: string,
    options?: { cause?: unknown },
  ) {
    super(message, options);
    this.name = "DataSourceError";
  }
}
