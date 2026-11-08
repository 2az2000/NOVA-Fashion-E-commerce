"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { persistStorage, storageKeys } from "@/lib/browser-store";

export interface WishlistItem {
  productId: string;
  colorId?: string;
  addedAt: string;
}

export const MAX_WISHLIST_ITEMS = 60;

interface WishlistState {
  items: WishlistItem[];
  toggle: (productId: string, colorId?: string) => boolean;
  remove: (productId: string) => void;
}

/** Device wishlist (FR-6), persisted through `browser-store`; rehydrated by <StoreHydrator />. */
export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      /** Returns `true` when the product is now saved. */
      toggle: (productId, colorId) => {
        const saved = get().items.some((item) => item.productId === productId);
        set((state) => ({
          items: saved
            ? state.items.filter((item) => item.productId !== productId)
            : [{ productId, colorId, addedAt: new Date().toISOString() }, ...state.items].slice(
                0,
                MAX_WISHLIST_ITEMS,
              ),
        }));
        return !saved;
      },
      remove: (productId) =>
        set((state) => ({ items: state.items.filter((item) => item.productId !== productId) })),
    }),
    {
      name: storageKeys.wishlist,
      version: 1,
      storage: createJSONStorage(() => persistStorage),
      skipHydration: true,
    },
  ),
);
