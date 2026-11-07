"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { CartLine } from "@/types/commerce";

import { addLine, type NewCartLine, setLineQuantity } from "../lib/cart-logic";

interface CartState {
  lines: CartLine[];
  open: boolean;
  /** Text for the polite live region ("Added … to bag"). */
  announcement: string;
  add: (item: NewCartLine, quantity?: number) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  setOpen: (open: boolean) => void;
}

/**
 * Client-side bag (DECISION_LOG D-010). Persisted to localStorage with `skipHydration`;
 * <CartHydrator /> rehydrates after mount so server and first client render match.
 */
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      open: false,
      announcement: "",
      add: (item, quantity = 1) =>
        set((state) => ({
          lines: addLine(state.lines, item, quantity),
          announcement: `Added ${item.name}, ${item.colorName}, size ${item.sizeId} to bag.`,
        })),
      setQuantity: (key, quantity) =>
        set((state) => ({ lines: setLineQuantity(state.lines, key, quantity) })),
      remove: (key) =>
        set((state) => ({
          lines: setLineQuantity(state.lines, key, 0),
          announcement: "Item removed from bag.",
        })),
      setOpen: (open) => set({ open }),
    }),
    {
      name: "nova.bag.v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ lines: state.lines }),
      skipHydration: true,
    },
  ),
);
