"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { persistStorage, storageKeys } from "@/lib/browser-store";

import {
  chooseSize,
  emptySizePreference,
  parseSizePreference,
  type SizePreference,
} from "../lib/size-fit";

interface SizePreferenceState {
  pref: SizePreference;
  choose: (size: string) => void;
  clear: () => void;
}

/** The visitor's sizes, kept on this device (`browser-store`); rehydrated by <StoreHydrator />. */
export const useSizePreferenceStore = create<SizePreferenceState>()(
  persist(
    (set) => ({
      pref: emptySizePreference,
      choose: (size) => set((state) => ({ pref: chooseSize(state.pref, size) })),
      clear: () => set({ pref: emptySizePreference }),
    }),
    {
      name: storageKeys.size,
      version: 1,
      storage: createJSONStorage(() => persistStorage),
      skipHydration: true,
      merge: (persisted, current) => ({
        ...current,
        pref: parseSizePreference((persisted as { pref?: unknown } | undefined)?.pref),
      }),
    },
  ),
);
