"use client";

import { create } from "zustand";

import type { ColorwayId } from "@/types/commerce";

interface PreviewState {
  slug: string | null;
  colorId: ColorwayId | null;
  /**
   * Element that opened the quick view. The dialog has no Radix <Trigger> (it opens from the hero,
   * cards and lookbook), so focus must be returned manually on close (WCAG 2.4.3, audit D2).
   */
  opener: HTMLElement | null;
  open: (slug: string, colorId?: ColorwayId) => void;
  close: () => void;
}

export const usePreviewStore = create<PreviewState>()((set) => ({
  slug: null,
  colorId: null,
  opener: null,
  open: (slug, colorId) =>
    set({
      slug,
      colorId: colorId ?? null,
      opener: document.activeElement instanceof HTMLElement ? document.activeElement : null,
    }),
  close: () => set({ slug: null, colorId: null }),
}));
