import type { Product } from "@/types/catalog";

import { isSizeAvailable } from "./availability";

/**
 * "My size" (shop page): the visitor picks a clothing size and/or a shoe size once and the shop
 * answers it. Pure rules; the choice itself lives on the device (`size-preference-store`).
 */

export interface SizePreference {
  apparel: string | null;
  shoe: string | null;
}

export const emptySizePreference: SizePreference = { apparel: null, shoe: null };

/** Shoe sizes are numeric (EU); everything else is a clothing size. */
export const isShoeSize = (size: string) => /^\d{2}$/.test(size);

const SIZE_TOKEN = /^[A-Z0-9]{1,4}$/;

/** Persisted data is never trusted: anything that is not a plausible size is dropped. */
export function parseSizePreference(raw: unknown): SizePreference {
  const value = (raw ?? {}) as Partial<Record<keyof SizePreference, unknown>>;
  const clean = (input: unknown, shoe: boolean) =>
    typeof input === "string" && SIZE_TOKEN.test(input) && isShoeSize(input) === shoe
      ? input
      : null;
  return { apparel: clean(value.apparel, false), shoe: clean(value.shoe, true) };
}

/** Choosing the size that is already chosen clears it. */
export function chooseSize(pref: SizePreference, size: string): SizePreference {
  const key = isShoeSize(size) ? "shoe" : "apparel";
  return { ...pref, [key]: pref[key] === size ? null : size };
}

/** The saved size that applies to this product's size run, if any. */
export function preferredSizeFor(product: Product, pref: SizePreference): string | null {
  for (const size of [pref.apparel, pref.shoe]) {
    if (size && product.sizes.includes(size)) return size;
  }
  return null;
}

export type Fit = "fits" | "out" | "unknown";

/**
 * `fits`: the saved size is in stock in this colour. `out`: the piece comes in that size but not now.
 * `unknown`: no saved size applies (one-size pieces, a size the piece is not cut in).
 */
export function fitFor(
  product: Product,
  colorId: string,
  pref: SizePreference,
): { fit: Fit; size: string | null } {
  const size = preferredSizeFor(product, pref);
  if (!size) return { fit: "unknown", size: null };
  return { fit: isSizeAvailable(product, colorId, size) ? "fits" : "out", size };
}
