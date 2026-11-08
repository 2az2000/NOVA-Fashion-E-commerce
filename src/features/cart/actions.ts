"use server";

import { z } from "zod";

import { defaultLocale, isLocale } from "@/config/i18n";
import { getRepositories } from "@/data/repositories";
import { getProductsByIds } from "@/services/catalog";

import { MAX_CART_LINES, MAX_LINE_QUANTITY } from "./lib/cart";
import { buildQuote, type CartQuote } from "./lib/quote";

/**
 * Cart Server Actions (D-022). Input comes from the browser and is never trusted: validated with
 * Zod, quantities bounded, locale explicit (Server Actions have no root params).
 */

const itemsSchema = z
  .array(
    z.object({
      variantId: z.string().regex(/^var_[a-z0-9_]+$/),
      productId: z.string().regex(/^prd_[a-z0-9]+$/),
      quantity: z.number().int().min(1).max(MAX_LINE_QUANTITY),
      addedAt: z.string().max(40).optional(),
    }),
  )
  .max(MAX_CART_LINES);

const couponSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{1,24}$/)
  .optional();

export async function quoteCart(
  locale: string,
  items: unknown,
  couponCode?: unknown,
): Promise<CartQuote> {
  const parsedItems = itemsSchema.safeParse(items);
  const safeItems = parsedItems.success
    ? parsedItems.data.map((item) => ({ ...item, addedAt: item.addedAt ?? "" }))
    : [];
  const code = couponSchema.safeParse(couponCode || undefined);
  const resolvedLocale = isLocale(locale) ? locale : defaultLocale;

  const products = await getProductsByIds(
    [...new Set(safeItems.map((item) => item.productId))],
    resolvedLocale,
  );
  const coupon =
    code.success && code.data
      ? { code: code.data, coupon: await getRepositories().catalog.getCoupon(code.data) }
      : null;

  return buildQuote(safeItems, products, coupon);
}
