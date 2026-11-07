import type { Locale } from "@/config/i18n";
import {
  mapCollection,
  mapCoupon,
  mapProduct,
  mapReview,
  mapSizeGuide,
} from "@/data/mappers/catalog-mapper";
import { collectionRecords } from "@/data/mock/catalog/collections";
import { productRecords } from "@/data/mock/catalog/products";
import { couponRecords, reviewRecords } from "@/data/mock/catalog/reviews";
import { sizeGuideRecords } from "@/data/mock/catalog/size-guides";
import {
  type CollectionDto,
  collectionDtoSchema,
  type CouponDto,
  couponDtoSchema,
  type ProductDto,
  productDtoSchema,
  type ReviewDto,
  reviewDtoSchema,
  type SizeGuideDto,
  sizeGuideDtoSchema,
} from "@/data/schemas/catalog-dto";
import type { Product } from "@/types/catalog";

import { parseRecord } from "./parse";
import { type CatalogRepository, DataSourceError } from "./types";

export interface MockCatalogSource {
  products?: unknown[];
  collections?: unknown[];
  sizeGuides?: unknown[];
  reviews?: unknown[];
  coupons?: unknown[];
}

interface Validated {
  products: ProductDto[];
  collections: CollectionDto[];
  sizeGuides: SizeGuideDto[];
  reviews: ReviewDto[];
  coupons: CouponDto[];
}

function validate(source: Required<MockCatalogSource>): Validated {
  const data: Validated = {
    products: source.products.map((r, i) => parseRecord(productDtoSchema, r, `product[${i}]`)),
    collections: source.collections.map((r, i) =>
      parseRecord(collectionDtoSchema, r, `collection[${i}]`),
    ),
    sizeGuides: source.sizeGuides.map((r, i) =>
      parseRecord(sizeGuideDtoSchema, r, `sizeGuide[${i}]`),
    ),
    reviews: source.reviews.map((r, i) => parseRecord(reviewDtoSchema, r, `review[${i}]`)),
    coupons: source.coupons.map((r, i) => parseRecord(couponDtoSchema, r, `coupon[${i}]`)),
  };

  // Cross-record integrity — what a database would enforce with foreign keys.
  const unique = (label: string, values: string[]) => {
    const seen = new Set<string>();
    for (const value of values) {
      if (seen.has(value)) throw new DataSourceError(`Duplicate ${label} "${value}"`, "mock");
      seen.add(value);
    }
  };
  unique(
    "product id",
    data.products.map((p) => p.id),
  );
  unique(
    "product handle",
    data.products.map((p) => p.handle),
  );
  unique(
    "product code",
    data.products.map((p) => p.code),
  );
  unique(
    "sku",
    data.products.flatMap((p) => p.variants.map((v) => v.sku)),
  );
  unique(
    "variant id",
    data.products.flatMap((p) => p.variants.map((v) => v.id)),
  );
  unique(
    "collection handle",
    data.collections.map((c) => c.handle),
  );

  const collectionIds = new Set(data.collections.map((c) => c.id));
  const guideIds = new Set(data.sizeGuides.map((g) => g.id));
  const productIds = new Set(data.products.map((p) => p.id));
  for (const product of data.products) {
    for (const id of product.collection_ids) {
      if (!collectionIds.has(id)) {
        throw new DataSourceError(`${product.handle}: unknown collection ${id}`, "mock");
      }
    }
    if (product.size_guide_id && !guideIds.has(product.size_guide_id)) {
      throw new DataSourceError(`${product.handle}: unknown size guide`, "mock");
    }
  }
  for (const review of data.reviews) {
    if (!productIds.has(review.product_id)) {
      throw new DataSourceError(`${review.id}: unknown product`, "mock");
    }
  }
  return data;
}

/**
 * In-memory catalogue over the mock records. Records are validated once (lazily) with the same
 * Zod schemas an API client would use; mapped results are memoised per locale.
 */
export function createMockCatalogRepository(source: MockCatalogSource = {}): CatalogRepository {
  let data: Validated | null = null;
  const productsByLocale = new Map<Locale, Product[]>();

  const load = () =>
    (data ??= validate({
      products: source.products ?? productRecords,
      collections: source.collections ?? collectionRecords,
      sizeGuides: source.sizeGuides ?? sizeGuideRecords,
      reviews: source.reviews ?? reviewRecords,
      coupons: source.coupons ?? couponRecords,
    }));

  const products = (locale: Locale) => {
    let list = productsByLocale.get(locale);
    if (!list) {
      list = load().products.map((dto) => mapProduct(dto, locale));
      productsByLocale.set(locale, list);
    }
    return list;
  };

  const collectionProductIds = (collectionId: string) =>
    load()
      .products.filter((p) => p.status === "active" && p.collection_ids.includes(collectionId))
      .sort((a, b) => b.popularity - a.popularity)
      .map((p) => p.id);

  return {
    async listProducts(locale) {
      return products(locale);
    },
    async getProductBySlug(slug, locale) {
      return products(locale).find((product) => product.slug === slug) ?? null;
    },
    async getProductsByIds(ids, locale) {
      const byId = new Map(products(locale).map((product) => [product.id, product]));
      return ids.flatMap((id) => byId.get(id) ?? []);
    },
    async listCollections(locale) {
      return [...load().collections]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((dto) => mapCollection(dto, locale, collectionProductIds(dto.id)));
    },
    async getCollectionBySlug(slug, locale) {
      const dto = load().collections.find((collection) => collection.handle === slug);
      return dto ? mapCollection(dto, locale, collectionProductIds(dto.id)) : null;
    },
    async getSizeGuide(id, locale) {
      const dto = load().sizeGuides.find((guide) => guide.id === id);
      return dto ? mapSizeGuide(dto, locale) : null;
    },
    async listReviews(productId, locale) {
      return load()
        .reviews.filter((review) => review.product_id === productId)
        .map((dto) => mapReview(dto, locale));
    },
    async getCoupon(code) {
      const dto = load().coupons.find((coupon) => coupon.code === code.trim().toUpperCase());
      return dto ? mapCoupon(dto) : null;
    },
  };
}
