"use client";

import { useEffect } from "react";

import { useCartStore } from "@/features/cart/store/cart-store";
import { useSizePreferenceStore } from "@/features/catalog/store/size-preference-store";
import { useWishlistStore } from "@/features/wishlist/store/wishlist-store";
import { browserStore, storageKeys } from "@/lib/browser-store";

/**
 * Rehydrates device-persisted stores after mount (SSR renders the empty state, so hydration
 * never mismatches) and keeps them in sync when another tab writes the same keys.
 */
export function StoreHydrator() {
  useEffect(() => {
    void useCartStore.persist.rehydrate();
    void useWishlistStore.persist.rehydrate();
    void useSizePreferenceStore.persist.rehydrate();
    const offCart = browserStore.subscribe(storageKeys.cart, () => {
      void useCartStore.persist.rehydrate();
    });
    const offWishlist = browserStore.subscribe(storageKeys.wishlist, () => {
      void useWishlistStore.persist.rehydrate();
    });
    const offSize = browserStore.subscribe(storageKeys.size, () => {
      void useSizePreferenceStore.persist.rehydrate();
    });
    return () => {
      offCart();
      offWishlist();
      offSize();
    };
  }, []);
  return null;
}
