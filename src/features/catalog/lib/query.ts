import { z } from "zod";

import { type ProductCategory, productCategories } from "@/types/catalog";

/**
 * Catalogue URL state (FR-3, commerce-domain skill: "URL is state"). Lists are comma-separated
 * (`?size=M,L&color=void`). Parsing never trusts raw params: unknown values are dropped, numbers
 * are clamped, and anything malformed falls back to the default.
 */

export const sortOptions = ["popularity", "newest", "price-asc", "price-desc"] as const;
export type CatalogSort = (typeof sortOptions)[number];
/** `relevance` is implicit when searching without an explicit sort. */
export type EffectiveSort = CatalogSort | "relevance";

export const PAGE_SIZE = 12;
const MAX_LIST = 20;
const MAX_QUERY_LENGTH = 80;
const MAX_PRICE = 100_000;

export interface CatalogQuery {
  categories: ProductCategory[];
  sizes: string[];
  colors: string[];
  /** Collection slugs. */
  collections: string[];
  /** Major units, inclusive. */
  minPrice?: number;
  maxPrice?: number;
  inStock: boolean;
  /** `null` = default (popularity, or relevance while searching). */
  sort: CatalogSort | null;
  q: string;
  page: number;
}

export type SearchParamsInput = Record<string, string | string[] | undefined>;

export const emptyQuery: CatalogQuery = {
  categories: [],
  sizes: [],
  colors: [],
  collections: [],
  inStock: false,
  sort: null,
  q: "",
  page: 1,
};

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

const tokenSchema = z.string().regex(/^[\w-]{1,24}$/);

function list(value: string | string[] | undefined): string[] {
  const raw = first(value);
  if (!raw) return [];
  const items = raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => tokenSchema.safeParse(item).success);
  return [...new Set(items)].slice(0, MAX_LIST);
}

const priceSchema = z.coerce.number().int().min(0).max(MAX_PRICE);
const pageSchema = z.coerce.number().int().min(1).max(999);
const sortSchema = z.enum(sortOptions);

const isCategory = (value: string): value is ProductCategory =>
  (productCategories as readonly string[]).includes(value);

export function parseCatalogQuery(params: SearchParamsInput): CatalogQuery {
  const min = priceSchema.safeParse(first(params.min));
  const max = priceSchema.safeParse(first(params.max));
  const sort = sortSchema.safeParse(first(params.sort));
  const page = pageSchema.safeParse(first(params.page));
  let minPrice = min.success ? min.data : undefined;
  let maxPrice = max.success ? max.data : undefined;
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  return {
    categories: list(params.category).filter(isCategory),
    sizes: list(params.size).map((size) => size.toUpperCase()),
    colors: list(params.color).map((color) => color.toLowerCase()),
    collections: list(params.collection).map((slug) => slug.toLowerCase()),
    minPrice,
    maxPrice,
    inStock: ["1", "true"].includes(first(params.stock) ?? ""),
    sort: sort.success ? sort.data : null,
    q: (first(params.q) ?? "").trim().slice(0, MAX_QUERY_LENGTH),
    page: page.success ? page.data : 1,
  };
}

/**
 * Stable, minimal query string for links (defaults omitted). `omit` drops facets already encoded
 * in the path, e.g. the category on `/shop/[category]`.
 */
export function serializeCatalogQuery(
  query: Partial<CatalogQuery>,
  omit: (keyof CatalogQuery)[] = [],
): string {
  const params = new URLSearchParams();
  const set = (key: string, field: keyof CatalogQuery, value: string | undefined) => {
    if (value && !omit.includes(field)) params.set(key, value);
  };
  set("q", "q", query.q || undefined);
  set("category", "categories", query.categories?.join(",") || undefined);
  set("size", "sizes", query.sizes?.join(",") || undefined);
  set("color", "colors", query.colors?.join(",") || undefined);
  set("collection", "collections", query.collections?.join(",") || undefined);
  set("min", "minPrice", query.minPrice?.toString());
  set("max", "maxPrice", query.maxPrice?.toString());
  set("stock", "inStock", query.inStock ? "1" : undefined);
  set("sort", "sort", query.sort ?? undefined);
  set("page", "page", query.page && query.page > 1 ? String(query.page) : undefined);
  const value = params.toString();
  return value ? `?${value}` : "";
}

/** Toggles one value in a list facet and resets pagination (any filter change → page 1). */
export function toggleFacet(
  query: CatalogQuery,
  facet: "categories" | "sizes" | "colors" | "collections",
  value: string,
): CatalogQuery {
  const current = query[facet] as string[];
  const next = current.includes(value)
    ? current.filter((item) => item !== value)
    : [...current, value];
  return { ...query, [facet]: next, page: 1 };
}

export function activeFilterCount(query: CatalogQuery): number {
  return (
    query.categories.length +
    query.sizes.length +
    query.colors.length +
    query.collections.length +
    (query.minPrice !== undefined || query.maxPrice !== undefined ? 1 : 0) +
    (query.inStock ? 1 : 0)
  );
}

export function effectiveSort(query: CatalogQuery): EffectiveSort {
  return query.sort ?? (query.q ? "relevance" : "popularity");
}
