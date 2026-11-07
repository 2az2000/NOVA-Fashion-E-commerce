import type { Locale } from "@/config/i18n";
import type {
  Collection as CatalogCollection,
  Coupon,
  Product as CatalogProduct,
  Review,
  SizeGuide,
} from "@/types/catalog";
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

/**
 * Catalogue repository (D-019). Every read takes the locale explicitly (Server Actions have no
 * root params). The mock returns whole lists and services filter in memory; an API
 * implementation can push `queryCatalog` filters down without changing callers.
 */
export interface CatalogRepository {
  /** All products, including sold-out and non-active ones (services decide visibility). */
  listProducts(locale: Locale): Promise<CatalogProduct[]>;
  getProductBySlug(slug: string, locale: Locale): Promise<CatalogProduct | null>;
  getProductsByIds(ids: string[], locale: Locale): Promise<CatalogProduct[]>;
  listCollections(locale: Locale): Promise<CatalogCollection[]>;
  getCollectionBySlug(slug: string, locale: Locale): Promise<CatalogCollection | null>;
  getSizeGuide(id: string, locale: Locale): Promise<SizeGuide | null>;
  listReviews(productId: string, locale: Locale): Promise<Review[]>;
  getCoupon(code: string): Promise<Coupon | null>;
}

export interface Repositories {
  /** Milestone-1 homepage products — retired when the homepage moves to `catalog` (Phase 3). */
  products: ProductRepository;
  content: ContentRepository;
  catalog: CatalogRepository;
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
