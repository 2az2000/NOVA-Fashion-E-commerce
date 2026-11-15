import type { Locale } from "@/config/i18n";
import type { Collection, Coupon, Product, Review, SizeGuide } from "@/types/catalog";
import type {
  BrandStory,
  Campaign,
  EditRole,
  HeroContent,
  LookbookLook,
  ShopTheLook,
} from "@/types/content";

/** Hero copy as stored in the CMS — references its product by slug. */
export type HeroCopy = Omit<HeroContent, "product" | "pieceCount"> & { productSlug: string };

/** Campaign as stored — looks reference products by slug; resolved by the homepage loader. */
export type CampaignRecord = Omit<Campaign, "looks" | "shopTheLook"> & {
  looks: (Omit<LookbookLook, "products"> & { productSlugs: string[] })[];
  shopTheLook: Omit<ShopTheLook, "pins"> & {
    pins: { productSlug: string; x: number; y: number }[];
  };
};

/** The Edit as stored: a look (by id) and its pieces by slug; resolved by the homepage loader. */
export interface EditRecord {
  lookId: string;
  statement: string;
  pieces: { productSlug: string; role: EditRole }[];
}

/** Editorial content (CMS). Every read takes the locale explicitly. */
export interface ContentRepository {
  getHero(locale: Locale): Promise<HeroCopy>;
  getCampaign(locale: Locale): Promise<CampaignRecord>;
  getEdit(locale: Locale): Promise<EditRecord>;
  getBrandStory(locale: Locale): Promise<BrandStory>;
}

/**
 * Catalogue repository (D-019). Every read takes the locale explicitly (Server Actions have no
 * root params). The mock returns whole lists and services filter in memory; an API
 * implementation can push `queryCatalog` filters down without changing callers.
 */
export interface CatalogRepository {
  /** All products, including sold-out and non-active ones (services decide visibility). */
  listProducts(locale: Locale): Promise<Product[]>;
  getProductBySlug(slug: string, locale: Locale): Promise<Product | null>;
  getProductsByIds(ids: string[], locale: Locale): Promise<Product[]>;
  listCollections(locale: Locale): Promise<Collection[]>;
  getCollectionBySlug(slug: string, locale: Locale): Promise<Collection | null>;
  getSizeGuide(id: string, locale: Locale): Promise<SizeGuide | null>;
  listReviews(productId: string, locale: Locale): Promise<Review[]>;
  getCoupon(code: string): Promise<Coupon | null>;
}

export interface Repositories {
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
