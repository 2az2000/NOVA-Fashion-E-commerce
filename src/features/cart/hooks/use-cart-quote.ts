"use client";

import { useLocale } from "next-intl";
import { useEffect, useState } from "react";

import { quoteCart } from "../actions";
import type { CartQuote } from "../lib/quote";
import { useCartStore } from "../store/cart-store";

/**
 * Live server quote for the current cart (D-022). Re-quotes when items, coupon or locale change;
 * reconciles the store with what the server says can be bought (drops vanished products,
 * clamps quantities to stock). `pending` is derived — no synchronous state writes in effects.
 */
export function useCartQuote(enabled = true) {
  const items = useCartStore((state) => state.items);
  const couponCode = useCartStore((state) => state.couponCode);
  const locale = useLocale();
  const key = JSON.stringify([locale, couponCode, items.map((i) => [i.variantId, i.quantity])]);
  const [result, setResult] = useState<{ key: string; quote: CartQuote } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    quoteCart(locale, items, couponCode ?? undefined)
      .then((quote) => {
        if (cancelled) return;
        setResult({ key, quote });
        setError(null);
        const store = useCartStore.getState();
        if (quote.missing.length > 0) store.removeMany(quote.missing);
        for (const line of quote.lines) {
          if (line.status === "clamped" && line.maxQuantity > 0) {
            store.setQuantity(line.variantId, line.maxQuantity);
          }
        }
      })
      .catch(() => {
        if (!cancelled) setError(key);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, key, locale, items, couponCode]);

  return {
    quote: result?.quote ?? null,
    pending: enabled && result?.key !== key && error !== key,
    failed: error === key,
  };
}
