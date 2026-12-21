import type { Collection, Product, ProductCategory } from "@/types/catalog";
import { productCategories } from "@/types/catalog";

import { getProductAvailability, isVariantAvailable } from "./availability";
import { type CatalogQuery, effectiveSort, type EffectiveSort, PAGE_SIZE } from "./query";
import { type PriceScale, priceScale } from "./price-scale";
import { scoreProduct, tokenize } from "./search";

/**
 * Catalogue filtering, facets, sorting and pagination (FR-3). Pure: the service passes the
 * locale-resolved product list and collections in; the same functions would run server-side
 * behind an API.
 */

export interface CatalogContext {
  collections: Pick<Collection, "id" | "slug" | "name">[];
}

type Facet = "categories" | "sizes" | "colors" | "collections" | "price" | "stock" | "q";

const major = (product: Product) => product.price.amountMinor / 100;

/** Only active products are ever listed; sold-out ones stay visible unless `inStock`. */
export function isListed(product: Product): boolean {
  return product.status === "active";
}

function matches(
  product: Product,
  query: CatalogQuery,
  context: CatalogContext,
  skip: Facet | null,
  scores: Map<string, number>,
): boolean {
  if (!isListed(product)) return false;
  if (
    skip !== "categories" &&
    query.categories.length > 0 &&
    !query.categories.includes(product.category)
  ) {
    return false;
  }
  if (skip !== "sizes" && query.sizes.length > 0) {
    // A size filter means "available in that size".
    const ok = product.variants.some(
      (variant) =>
        variant.size !== null &&
        query.sizes.includes(variant.size) &&
        isVariantAvailable(product, variant),
    );
    if (!ok) return false;
  }
  if (skip !== "colors" && query.colors.length > 0) {
    if (!product.colors.some((color) => query.colors.includes(color.id))) return false;
  }
  if (skip !== "collections" && query.collections.length > 0) {
    const ids = context.collections
      .filter((collection) => query.collections.includes(collection.slug))
      .map((collection) => collection.id);
    if (!product.collectionIds.some((id) => ids.includes(id))) return false;
  }
  if (skip !== "price") {
    if (query.minPrice !== undefined && major(product) < query.minPrice) return false;
    if (query.maxPrice !== undefined && major(product) > query.maxPrice) return false;
  }
  if (skip !== "stock" && query.inStock && getProductAvailability(product) === "sold_out") {
    return false;
  }
  if (skip !== "q" && query.q && (scores.get(product.id) ?? 0) === 0) return false;
  return true;
}

function searchScores(products: Product[], query: CatalogQuery, context: CatalogContext) {
  const scores = new Map<string, number>();
  const tokens = tokenize(query.q);
  if (tokens.length === 0) return scores;
  const names = new Map(context.collections.map((collection) => [collection.id, collection.name]));
  for (const product of products) {
    const collectionNames = product.collectionIds.flatMap((id) => names.get(id) ?? []);
    scores.set(product.id, scoreProduct(product, tokens, collectionNames));
  }
  return scores;
}

export function sortProducts(
  products: Product[],
  sort: EffectiveSort,
  scores: Map<string, number> = new Map(),
): Product[] {
  const byPopularity = (a: Product, b: Product) =>
    b.popularity - a.popularity || a.name.localeCompare(b.name);
  const compare: Record<EffectiveSort, (a: Product, b: Product) => number> = {
    popularity: byPopularity,
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt) || byPopularity(a, b),
    "price-asc": (a, b) => a.price.amountMinor - b.price.amountMinor || byPopularity(a, b),
    "price-desc": (a, b) => b.price.amountMinor - a.price.amountMinor || byPopularity(a, b),
    relevance: (a, b) => (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0) || byPopularity(a, b),
  };
  return [...products].sort(compare[sort]);
}

export interface FacetValue<T extends string = string> {
  value: T;
  count: number;
}

export interface CatalogFacets {
  categories: FacetValue<ProductCategory>[];
  sizes: FacetValue[];
  colors: (FacetValue & { name: string; hex: string })[];
  collections: (FacetValue & { name: string })[];
  /** Slider bounds and a histogram of the pieces the other filters leave in play. */
  price: PriceScale;
  inStock: number;
}

/** Facet counts: each facet is counted against every *other* active filter (standard UX). */
export function computeFacets(
  products: Product[],
  query: CatalogQuery,
  context: CatalogContext,
  scores = searchScores(products, query, context),
): CatalogFacets {
  const pool = (skip: Facet) => products.filter((p) => matches(p, query, context, skip, scores));
  const count = <T extends string>(values: T[]) => {
    const map = new Map<T, number>();
    for (const value of values) map.set(value, (map.get(value) ?? 0) + 1);
    return map;
  };

  const categoryCounts = count(pool("categories").map((p) => p.category));

  const sizeOrder: string[] = [];
  const sizeCounts = count(
    pool("sizes").flatMap((p) => {
      p.sizes.forEach((size) => !sizeOrder.includes(size) && sizeOrder.push(size));
      return p.sizes.filter((size) =>
        p.variants.some((v) => v.size === size && isVariantAvailable(p, v)),
      );
    }),
  );

  const colorMeta = new Map<string, { name: string; hex: string }>();
  const colorCounts = count(
    pool("colors").flatMap((p) =>
      p.colors.map((color) => {
        if (!colorMeta.has(color.id)) colorMeta.set(color.id, { name: color.name, hex: color.hex });
        return color.id;
      }),
    ),
  );

  const collectionPool = pool("collections");
  const priced = pool("price").map(major);

  return {
    // Every category that exists stays listed (at 0 when the other filters leave none), in catalogue order.
    categories: productCategories
      .filter((value) => products.some((p) => isListed(p) && p.category === value))
      .map((value) => ({ value, count: categoryCounts.get(value) ?? 0 })),
    sizes: sizeOrder.map((value) => ({ value, count: sizeCounts.get(value) ?? 0 })),
    colors: [...colorCounts].map(([value, n]) => ({ value, count: n, ...colorMeta.get(value)! })),
    collections: context.collections.map((collection) => ({
      value: collection.slug,
      name: collection.name,
      count: collectionPool.filter((p) => p.collectionIds.includes(collection.id)).length,
    })),
    price: priceScale(priced, undefined, undefined, [query.minPrice, query.maxPrice]),
    inStock: pool("stock").filter((p) => getProductAvailability(p) !== "sold_out").length,
  };
}

export interface CatalogResult {
  items: Product[];
  total: number;
  page: number;
  pageCount: number;
  sort: EffectiveSort;
  facets: CatalogFacets;
  /** Listed pieces in the page's scope before any filter: the whole catalogue, or the category / collection. */
  universe: number;
}

export function queryProducts(
  products: Product[],
  query: CatalogQuery,
  context: CatalogContext,
  pageSize = PAGE_SIZE,
): CatalogResult {
  const scores = searchScores(products, query, context);
  const sort = effectiveSort(query);
  const filtered = sortProducts(
    products.filter((p) => matches(p, query, context, null, scores)),
    sort,
    scores,
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(query.page, pageCount);
  return {
    items: filtered.slice((page - 1) * pageSize, page * pageSize),
    total: filtered.length,
    page,
    pageCount,
    sort,
    facets: computeFacets(products, query, context, scores),
    universe: products.filter(isListed).length,
  };
}
