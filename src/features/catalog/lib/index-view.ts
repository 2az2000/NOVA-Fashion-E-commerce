import type { ProductCategory } from "@/types/catalog";

import type { CatalogQuery } from "./query";

/**
 * Pure rules for the shop's "Index" layout (D-037): a typographic list of the catalogue beside a
 * sticky print that swings to whichever line is pointed at or focused.
 */

/** Where a print stands relative to the line in focus: on show, already passed, or still to come. */
export type PlateState = "on" | "past" | "next";

export function plateState(index: number, active: number): PlateState {
  if (index === active) return "on";
  return index < active ? "past" : "next";
}

/** The line in focus, kept inside the list; an empty list has none. */
export function clampActive(active: number, count: number): number {
  if (count <= 0) return 0;
  return Math.min(Math.max(Math.trunc(active), 0), count - 1);
}

/**
 * The query a category link in the shop bar leads to: that one category (or all, for `null`),
 * back on the first page, every other filter and the sort kept.
 */
export function categoryLinkQuery(
  query: CatalogQuery,
  category: ProductCategory | null,
): CatalogQuery {
  return { ...query, categories: category ? [category] : [], page: 1 };
}

/** A category link is current only when it is the sole selected category (or "all" with none). */
export function isCategoryCurrent(query: CatalogQuery, category: ProductCategory | null): boolean {
  if (category === null) return query.categories.length === 0;
  return query.categories.length === 1 && query.categories[0] === category;
}
