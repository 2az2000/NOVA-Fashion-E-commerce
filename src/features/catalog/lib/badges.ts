import type { Product } from "@/types/catalog";

import { discountPercent, getProductAvailability } from "./availability";

export type ProductBadge =
  { kind: "soldOut" } | { kind: "sale"; percent: number } | { kind: "new" } | { kind: "lowStock" };

/** DESIGN.md §9: at most two badges per card. */
export const MAX_BADGES = 2;

/**
 * Card badges in priority order. Sold out wins and suppresses "low stock" (contradictory);
 * sale before new; low stock last. Labels are resolved by the UI from `Badges.*` messages.
 */
export function getProductBadges(product: Product): ProductBadge[] {
  const availability = getProductAvailability(product);
  const badges: ProductBadge[] = [];
  if (availability === "sold_out") badges.push({ kind: "soldOut" });
  const percent = discountPercent(product);
  if (percent !== null) badges.push({ kind: "sale", percent });
  if (product.isNew) badges.push({ kind: "new" });
  if (availability === "low_stock") badges.push({ kind: "lowStock" });
  return badges.slice(0, MAX_BADGES);
}
