"use server";

import { z } from "zod";

import { defaultLocale, isLocale } from "@/config/i18n";
import { getProductsByIds } from "@/services/catalog";
import type { Product } from "@/types/catalog";

const idsSchema = z.array(z.string().regex(/^prd_[a-z0-9]+$/)).max(60);

/** Products for device-held ID lists (recently viewed, wishlist). Input is untrusted. */
export async function fetchProductsByIds(locale: string, ids: unknown): Promise<Product[]> {
  const parsed = idsSchema.safeParse(ids);
  if (!parsed.success) return [];
  return getProductsByIds(parsed.data, isLocale(locale) ? locale : defaultLocale);
}
