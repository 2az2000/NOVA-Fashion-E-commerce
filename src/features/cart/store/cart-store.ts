"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { persistStorage, storageKeys } from "@/lib/browser-store";
import type { CartLine } from "@/types/commerce";

import { addLine, type NewCartLine, setLineQuantity } from "../lib/cart-logic";

/**
 * What the polite live region should announce. Structured (not text) so the UI localises it;
 * `id` changes on every event so repeating the same action is announced again.
 */
export type CartAnnouncement =
  | { kind: "added"; id: number; name: string; colorName: string; sizeId: string }
  | { kind: "removed"; id: number };

interface CartState {
  lines: CartLine[];
  open: boolean;
  announcement: CartAnnouncement | null;
  add: (item: NewCartLine, quantity?: number) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  setOpen: (open: boolean) => void;
}

let announcementId = 0;

/**
 * Client-side bag (DECISION_LOG D-010). Persisted through `browser-store` with `skipHydration`;
 * the bag rehydrates after mount so server and first client render match.
 */
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      open: false,
      announcement: null,
      add: (item, quantity = 1) =>
        set((state) => ({
          lines: addLine(state.lines, item, quantity),
          announcement: {
            kind: "added",
            id: ++announcementId,
            name: item.name,
            colorName: item.colorName,
            sizeId: item.sizeId,
          },
        })),
      setQuantity: (key, quantity) =>
        set((state) => ({ lines: setLineQuantity(state.lines, key, quantity) })),
      remove: (key) =>
        set((state) => ({
          lines: setLineQuantity(state.lines, key, 0),
          announcement: { kind: "removed", id: ++announcementId },
        })),
      setOpen: (open) => set({ open }),
    }),
    {
      name: storageKeys.bag,
      version: 1,
      storage: createJSONStorage(() => persistStorage),
      partialize: (state) => ({ lines: state.lines }),
      skipHydration: true,
    },
  ),
);
