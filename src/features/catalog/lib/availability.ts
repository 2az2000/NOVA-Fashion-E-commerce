import type { Product, ProductAvailability, ProductVariant } from "@/types/catalog";
import type { Money } from "@/types/commerce";

/**
 * Stock and availability rules (docs/DATA_MODEL.md §2). Pure, shared by server services, Server
 * Actions and client components — the UI disables what these rules reject, and the cart/quote
 * layer re-checks, so an unavailable variant can never be added.
 */

/** Total stock at or below this marks the product "low stock". */
export const LOW_STOCK_THRESHOLD = 5;

export function isVariantAvailable(product: Product, variant: ProductVariant): boolean {
  return product.status === "active" && variant.stock > 0;
}

export function totalStock(product: Product): number {
  return product.variants.reduce((sum, variant) => sum + variant.stock, 0);
}

export function getProductAvailability(product: Product): ProductAvailability {
  if (product.status !== "active") return "sold_out";
  const total = totalStock(product);
  if (total === 0) return "sold_out";
  return total <= LOW_STOCK_THRESHOLD ? "low_stock" : "in_stock";
}

export function effectivePrice(product: Product, variant?: ProductVariant): Money {
  return variant?.price ?? product.price;
}

export function findVariant(
  product: Product,
  colorId: string,
  size: string | null,
): ProductVariant | undefined {
  return product.variants.find((variant) => variant.colorId === colorId && variant.size === size);
}

export function isColorAvailable(product: Product, colorId: string): boolean {
  return product.variants.some(
    (variant) => variant.colorId === colorId && isVariantAvailable(product, variant),
  );
}

export function isSizeAvailable(product: Product, colorId: string, size: string | null): boolean {
  const variant = findVariant(product, colorId, size);
  return variant !== undefined && isVariantAvailable(product, variant);
}

/** Sizes in catalogue order with their availability for one colour (variant picker). */
export function sizeOptions(product: Product, colorId: string) {
  return product.sizes.map((size) => ({
    size,
    available: isSizeAvailable(product, colorId, size),
  }));
}

/** Initial selection: the requested colour if any of it is available, else the first one that is. */
export function defaultColorId(product: Product, preferred?: string): string | undefined {
  if (preferred && product.colors.some((color) => color.id === preferred)) {
    if (isColorAvailable(product, preferred)) return preferred;
  }
  return (product.colors.find((color) => isColorAvailable(product, color.id)) ?? product.colors[0])
    ?.id;
}

/**
 * Quick add (FR-3) is offered only when the choice is unambiguous: a one-size product whose
 * colour is decided and available. Everything else opens quick view to pick a size.
 */
export function getQuickAddVariant(
  product: Product,
  colorId: string | undefined,
): ProductVariant | null {
  if (product.sizes.length > 0) return null;
  const candidates = colorId
    ? product.variants.filter((variant) => variant.colorId === colorId)
    : product.colors.length === 1
      ? product.variants
      : [];
  const [variant] = candidates;
  return candidates.length === 1 && variant && isVariantAvailable(product, variant)
    ? variant
    : null;
}

/** Discount as a whole percentage, or `null` when not on sale. */
export function discountPercent(product: Product): number | null {
  const compare = product.compareAtPrice;
  if (!compare || compare.currency !== product.price.currency) return null;
  if (compare.amountMinor <= product.price.amountMinor) return null;
  return Math.round((1 - product.price.amountMinor / compare.amountMinor) * 100);
}
