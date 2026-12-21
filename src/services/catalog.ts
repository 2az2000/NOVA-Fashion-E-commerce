import { cacheLife, cacheTag } from "next/cache";

import type { Locale } from "@/config/i18n";
import { getRepositories } from "@/data/repositories";
import { getProductAvailability } from "@/features/catalog/lib/availability";
import { type CategoryDoor, categoryDoors } from "@/features/catalog/lib/category-doors";
import {
  type CatalogResult,
  isListed,
  queryProducts,
  sortProducts,
} from "@/features/catalog/lib/filter";
import { shopHeaderImages } from "@/features/catalog/lib/header-images";
import type { CatalogQuery } from "@/features/catalog/lib/query";
import { type RailProduct, selectRailProducts } from "@/features/products/lib/rail";
import type {
  Collection,
  Product,
  ProductCategory,
  ProductImage,
  Review,
  SizeGuide,
} from "@/types/catalog";

/**
 * Catalogue service (docs/ARCHITECTURE.md §2): composes the repository with the pure rules in
 * `features/catalog/lib`. Server-only. Reads are cached per locale with Cache Components; the
 * `catalog` tag is the single invalidation point once real data arrives.
 */

const catalog = () => getRepositories().catalog;

export async function getAllProducts(locale: Locale): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return catalog().listProducts(locale);
}

export async function getCollections(locale: Locale): Promise<Collection[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return catalog().listCollections(locale);
}

export async function getProduct(slug: string, locale: Locale): Promise<Product | null> {
  const products = await getAllProducts(locale);
  const product = products.find((candidate) => candidate.slug === slug);
  return product && isListed(product) ? product : null;
}

export async function getCollection(slug: string, locale: Locale): Promise<Collection | null> {
  return (await getCollections(locale)).find((collection) => collection.slug === slug) ?? null;
}

/** Filter + sort + search + paginate; `scope` pins a category or collection from the path. */
export async function queryCatalog(
  locale: Locale,
  query: CatalogQuery,
  scope: { category?: ProductCategory; collection?: string } = {},
): Promise<CatalogResult> {
  const [products, collections] = await Promise.all([
    getAllProducts(locale),
    getCollections(locale),
  ]);
  const scoped: CatalogQuery = {
    ...query,
    categories: scope.category ? [scope.category] : query.categories,
    collections: scope.collection ? [scope.collection] : query.collections,
  };
  const result = queryProducts(products, scoped, { collections });
  const collectionId = collections.find((collection) => collection.slug === scope.collection)?.id;
  const universe = products.filter(
    (product) =>
      isListed(product) &&
      (!scope.category || product.category === scope.category) &&
      (!scope.collection ||
        (collectionId !== undefined && product.collectionIds.includes(collectionId))),
  ).length;
  return { ...result, universe };
}

/** The shop header's category doors: a real photograph per category (D-046). */
export async function getCategoryDoors(locale: Locale): Promise<CategoryDoor[]> {
  return categoryDoors(await getAllProducts(locale));
}

/** Listed pieces in the whole catalogue, for the shop header's count. */
export async function getCatalogSize(locale: Locale): Promise<number> {
  return (await getAllProducts(locale)).filter(isListed).length;
}

/** Photographs for the shop header's parallax layers (D-036). */
export async function getShopHeaderImages(
  locale: Locale,
  category?: ProductCategory,
): Promise<ProductImage[]> {
  return shopHeaderImages(await getAllProducts(locale), category);
}

export async function getProductsByIds(ids: string[], locale: Locale): Promise<Product[]> {
  const byId = new Map((await getAllProducts(locale)).map((product) => [product.id, product]));
  return ids.flatMap((id) => {
    const product = byId.get(id);
    return product && isListed(product) ? [product] : [];
  });
}

/**
 * Related products (PDP): same category first, then shared collections; available before sold
 * out; never the product itself.
 */
export async function getRelatedProducts(
  product: Product,
  locale: Locale,
  limit = 4,
): Promise<Product[]> {
  const products = (await getAllProducts(locale)).filter((p) => isListed(p) && p.id !== product.id);
  const score = (p: Product) =>
    (p.category === product.category ? 2 : 0) +
    (p.collectionIds.some((id) => product.collectionIds.includes(id)) ? 1 : 0) +
    (getProductAvailability(p) === "sold_out" ? -3 : 0);
  return products
    .filter((p) => score(p) > 0)
    .sort((a, b) => score(b) - score(a) || b.popularity - a.popularity)
    .slice(0, limit);
}

/**
 * The clothes rail under a product page: real cut-out photographs of other pieces, a different
 * category first, never the product itself or a sold-out one (`features/products/lib/rail.ts`).
 * Empty when fewer than three qualify, so the page keeps its plain related cards.
 */
export async function getRailProducts(product: Product, locale: Locale): Promise<RailProduct[]> {
  const products = (await getAllProducts(locale)).filter(isListed);
  return selectRailProducts(product, products);
}

/** Homepage rails (Phase 3): new arrivals by date, best sellers and featured by popularity. */
export async function getHomeRails(locale: Locale, limit = 8) {
  const listed = (await getAllProducts(locale)).filter(isListed);
  return {
    newArrivals: sortProducts(
      listed.filter((p) => p.isNew),
      "newest",
    ).slice(0, limit),
    bestSellers: sortProducts(
      listed.filter((p) => p.isBestSeller),
      "popularity",
    ).slice(0, limit),
    featured: sortProducts(
      listed.filter((p) => p.featured),
      "popularity",
    ).slice(0, limit),
  };
}

export async function getSizeGuide(id: string, locale: Locale): Promise<SizeGuide | null> {
  return catalog().getSizeGuide(id, locale);
}

export async function getReviews(productId: string, locale: Locale): Promise<Review[]> {
  return catalog().listReviews(productId, locale);
}

/** Static params for `/[locale]/product/[slug]`. */
export async function getProductSlugs(): Promise<string[]> {
  return (await getAllProducts("en")).filter(isListed).map((product) => product.slug);
}
