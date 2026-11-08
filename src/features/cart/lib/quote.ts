import { effectivePrice, isVariantAvailable } from "@/features/catalog/lib/availability";
import { galleryImages } from "@/features/catalog/lib/gallery";
import { multiplyMoney, sumMoney } from "@/lib/format";
import type { Coupon, Product } from "@/types/catalog";
import type { Money } from "@/types/commerce";
import type { MediaImageData } from "@/types/media";

import { type CartItem, MAX_LINE_QUANTITY } from "./cart";

/**
 * Cart quote — the pricing authority (D-022). Re-reads products, clamps quantities to stock,
 * flags lines that can no longer be bought, applies the coupon. Pure: the Server Action feeds it
 * repository data; checkout places orders from a fresh quote so snapshots are trustworthy.
 */

/** Standard shipping is free from this subtotal (docs/DATA_MODEL.md §3). */
export const FREE_SHIPPING_THRESHOLD: Money = { amountMinor: 30000, currency: "USD" };

export type QuoteLineStatus = "ok" | "clamped" | "unavailable";

export interface QuoteLine {
  variantId: string;
  productId: string;
  slug: string;
  code: string;
  name: string;
  sku: string;
  colorId: string;
  colorName: string;
  colorHex: string;
  size: string | null;
  unitPrice: Money;
  /** Quantity that will be bought (clamped to stock); 0 when unavailable. */
  quantity: number;
  requestedQuantity: number;
  /** Max selectable quantity right now. */
  maxQuantity: number;
  lineTotal: Money;
  image?: MediaImageData;
  status: QuoteLineStatus;
}

export type CouponStatus = "applied" | "invalid" | "inactive" | "below_minimum";

export interface CouponResult {
  code: string;
  status: CouponStatus;
  minSubtotal?: Money;
}

export interface CartQuote {
  lines: QuoteLine[];
  /** Variant IDs whose product no longer exists — the client drops them. */
  missing: string[];
  itemCount: number;
  subtotal: Money;
  discount: Money;
  /** Subtotal − discount (shipping is chosen at checkout). */
  total: Money;
  coupon: CouponResult | null;
  freeShipping: { threshold: Money; remaining: Money; qualifies: boolean };
}

const zero = (currency: Money["currency"] = "USD"): Money => ({ amountMinor: 0, currency });

export function couponDiscount(
  coupon: Coupon,
  subtotal: Money,
): { result: CouponStatus; amount: Money } {
  if (!coupon.active) return { result: "inactive", amount: zero(subtotal.currency) };
  if (coupon.minSubtotal && subtotal.amountMinor < coupon.minSubtotal.amountMinor) {
    return { result: "below_minimum", amount: zero(subtotal.currency) };
  }
  const raw =
    coupon.kind === "percent"
      ? Math.floor((subtotal.amountMinor * coupon.value) / 100)
      : coupon.value;
  return {
    result: "applied",
    amount: { amountMinor: Math.min(raw, subtotal.amountMinor), currency: subtotal.currency },
  };
}

export function buildQuote(
  items: CartItem[],
  products: Product[],
  coupon: { code: string; coupon: Coupon | null } | null,
): CartQuote {
  const byId = new Map(products.map((product) => [product.id, product]));
  const lines: QuoteLine[] = [];
  const missing: string[] = [];

  for (const item of items) {
    const product = byId.get(item.productId);
    const variant = product?.variants.find((v) => v.id === item.variantId);
    if (!product || !variant) {
      missing.push(item.variantId);
      continue;
    }
    const color = product.colors.find((c) => c.id === variant.colorId);
    const available = isVariantAvailable(product, variant);
    const maxQuantity = available ? Math.min(variant.stock, MAX_LINE_QUANTITY) : 0;
    const quantity = Math.min(item.quantity, maxQuantity);
    const unitPrice = effectivePrice(product, variant);
    const image = galleryImages(product, variant.colorId).find((img) => img.type === "front");
    lines.push({
      variantId: variant.id,
      productId: product.id,
      slug: product.slug,
      code: product.code,
      name: product.name,
      sku: variant.sku,
      colorId: variant.colorId,
      colorName: color?.name ?? variant.colorId,
      colorHex: color?.hex ?? "#000000",
      size: variant.size,
      unitPrice,
      quantity,
      requestedQuantity: item.quantity,
      maxQuantity,
      lineTotal: multiplyMoney(unitPrice, quantity),
      image,
      status: !available ? "unavailable" : quantity < item.quantity ? "clamped" : "ok",
    });
  }

  const currency = lines[0]?.unitPrice.currency ?? "USD";
  const subtotal = sumMoney(
    lines.map((line) => line.lineTotal),
    currency,
  );

  let discount = zero(currency);
  let couponResult: CouponResult | null = null;
  if (coupon) {
    if (!coupon.coupon) {
      couponResult = { code: coupon.code, status: "invalid" };
    } else {
      const { result, amount } = couponDiscount(coupon.coupon, subtotal);
      discount = amount;
      couponResult = {
        code: coupon.coupon.code,
        status: result,
        minSubtotal: coupon.coupon.minSubtotal,
      };
    }
  }

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD.amountMinor - subtotal.amountMinor);
  return {
    lines,
    missing,
    itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
    subtotal,
    discount,
    total: { amountMinor: subtotal.amountMinor - discount.amountMinor, currency },
    coupon: couponResult,
    freeShipping: {
      threshold: FREE_SHIPPING_THRESHOLD,
      remaining: { amountMinor: remaining, currency },
      qualifies: lines.length > 0 && remaining === 0,
    },
  };
}
