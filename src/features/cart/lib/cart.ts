/**
 * Client cart state rules (docs/DATA_MODEL.md §3). The cart holds IDs and quantities only —
 * prices, names and stock always come from a fresh server quote (D-022).
 */

export const MAX_LINE_QUANTITY = 9;
export const MAX_CART_LINES = 30;

export interface CartItem {
  variantId: string;
  productId: string;
  quantity: number;
  addedAt: string;
}

const clamp = (quantity: number, max = MAX_LINE_QUANTITY) =>
  Math.max(0, Math.min(max, Math.floor(quantity)));

export function addItem(
  items: CartItem[],
  item: Pick<CartItem, "variantId" | "productId">,
  quantity = 1,
  now = new Date().toISOString(),
): CartItem[] {
  const existing = items.find((line) => line.variantId === item.variantId);
  if (existing) {
    return items.map((line) =>
      line.variantId === item.variantId
        ? { ...line, quantity: clamp(line.quantity + quantity) }
        : line,
    );
  }
  if (items.length >= MAX_CART_LINES) return items;
  const qty = clamp(quantity);
  return qty > 0 ? [...items, { ...item, quantity: qty, addedAt: now }] : items;
}

export function setItemQuantity(
  items: CartItem[],
  variantId: string,
  quantity: number,
): CartItem[] {
  const qty = clamp(quantity);
  if (qty === 0) return removeItem(items, variantId);
  return items.map((line) => (line.variantId === variantId ? { ...line, quantity: qty } : line));
}

export function removeItem(items: CartItem[], variantId: string): CartItem[] {
  return items.filter((line) => line.variantId !== variantId);
}

export function itemCount(items: CartItem[]): number {
  return items.reduce((total, line) => total + line.quantity, 0);
}

/**
 * Milestone-1 bag lines (`nova.bag.v1`, key `${productId}:${colorId}:${sizeId}`) → cart items.
 * Variant IDs follow the catalogue convention `var_{n01}_{color}_{size}`.
 */
export function migrateLegacyBag(value: unknown): CartItem[] {
  const lines = (value as { state?: { lines?: unknown } } | null)?.state?.lines;
  if (!Array.isArray(lines)) return [];
  return lines.flatMap((line) => {
    const { productId, colorId, sizeId, quantity } = (line ?? {}) as Record<string, unknown>;
    if (
      typeof productId !== "string" ||
      typeof colorId !== "string" ||
      typeof sizeId !== "string" ||
      typeof quantity !== "number" ||
      !productId.startsWith("prd_")
    ) {
      return [];
    }
    return [
      {
        productId,
        variantId: `var_${productId.slice(4)}_${colorId}_${sizeId.toLowerCase()}`,
        quantity: clamp(quantity),
        addedAt: new Date(0).toISOString(),
      },
    ];
  });
}
