"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { isVariantAvailable } from "@/features/catalog/lib/availability";
import { browserStore, persistStorage, storageKeys } from "@/lib/browser-store";
import type { Product, ProductVariant } from "@/types/catalog";

import {
  addItem,
  type CartItem,
  MAX_LINE_QUANTITY,
  migrateLegacyBag,
  removeItem,
  setItemQuantity,
} from "../lib/cart";

/**
 * What the polite live region should announce. Structured (not text) so the UI localises it;
 * `id` changes on every event so repeating the same action is announced again.
 */
export type CartAnnouncement =
  | { kind: "added"; id: number; name: string; colorName: string; size: string | null }
  | { kind: "removed"; id: number }
  | { kind: "unavailable"; id: number; name: string };

interface CartState {
  items: CartItem[];
  couponCode: string | null;
  open: boolean;
  announcement: CartAnnouncement | null;
  /**
   * Adds a variant if — and only if — it is available (rule enforced here too, not just by the
   * disabled button). Clamps to stock. Returns whether anything was added.
   */
  add: (product: Product, variant: ProductVariant, quantity?: number) => boolean;
  setQuantity: (variantId: string, quantity: number) => void;
  remove: (variantId: string) => void;
  removeMany: (variantIds: string[]) => void;
  setCoupon: (code: string | null) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
}

let announcementId = 0;

/**
 * Client cart (D-010, D-022): IDs + quantities only, persisted through `browser-store` with
 * `skipHydration` (rehydrated by <StoreHydrator /> after mount, so SSR and first render match).
 */
export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: null,
      open: false,
      announcement: null,
      add: (product, variant, quantity = 1) => {
        const color = product.colors.find((c) => c.id === variant.colorId);
        if (!isVariantAvailable(product, variant)) {
          set({ announcement: { kind: "unavailable", id: ++announcementId, name: product.name } });
          return false;
        }
        const current = get().items.find((item) => item.variantId === variant.id)?.quantity ?? 0;
        const allowed = Math.min(quantity, variant.stock - current, MAX_LINE_QUANTITY - current);
        if (allowed <= 0) return false;
        set((state) => ({
          items: addItem(state.items, { variantId: variant.id, productId: product.id }, allowed),
          announcement: {
            kind: "added",
            id: ++announcementId,
            name: product.name,
            colorName: color?.name ?? variant.colorId,
            size: variant.size,
          },
        }));
        return true;
      },
      setQuantity: (variantId, quantity) =>
        set((state) => ({ items: setItemQuantity(state.items, variantId, quantity) })),
      remove: (variantId) =>
        set((state) => ({
          items: removeItem(state.items, variantId),
          announcement: { kind: "removed", id: ++announcementId },
        })),
      removeMany: (variantIds) =>
        set((state) => ({
          items: state.items.filter((item) => !variantIds.includes(item.variantId)),
        })),
      setCoupon: (code) => set({ couponCode: code }),
      clear: () => set({ items: [], couponCode: null }),
      setOpen: (open) => set({ open }),
    }),
    {
      name: storageKeys.cart,
      version: 2,
      storage: createJSONStorage(() => persistStorage),
      partialize: (state) => ({ items: state.items, couponCode: state.couponCode }),
      skipHydration: true,
      // One-time migration of the milestone-1 bag (`nova.bag.v1`).
      onRehydrateStorage: () => (state) => {
        const legacy = browserStore.getJSON(storageKeys.bag, (value) => value);
        if (legacy === null) return;
        browserStore.remove(storageKeys.bag);
        const migrated = migrateLegacyBag(legacy);
        if (state && state.items.length === 0 && migrated.length > 0) {
          useCartStore.setState({ items: migrated });
        }
      },
    },
  ),
);
