/**
 * The folded notes of the product page's reviews (DESIGN.md "Folded Notes", D-056): what the
 * ratings add up to, and which photograph each note is folded over. Pure; `review-notes.tsx` draws it.
 */

import { galleryImages } from "@/features/catalog/lib/gallery";
import type { Product } from "@/types/catalog";

import { type DossierView, dossierViews, STEPS } from "./dossier";

export const STARS = [5, 4, 3, 2, 1] as const;

export interface RatingSummary {
  count: number;
  /** Mean rating, one decimal; 0 when there are none. */
  average: number;
  /** Five stars first. `share` is the part of all reviews (0–1). */
  spread: { stars: number; count: number; share: number }[];
}

export function summariseRatings(ratings: readonly number[]): RatingSummary {
  const count = ratings.length;
  const total = ratings.reduce((sum, rating) => sum + rating, 0);
  return {
    count,
    average: count === 0 ? 0 : Math.round((total / count) * 10) / 10,
    spread: STARS.map((stars) => {
      const given = ratings.filter((rating) => rating === stars).length;
      return { stars, count: given, share: count === 0 ? 0 : given / count };
    }),
  };
}

/** The note covers the lower half, so an enlargement looks further down and its subject moves up. */
const DROP = 0.35;
const aboveTheFold = (view: DossierView): DossierView =>
  view.crop
    ? { ...view, crop: { ...view.crop, y: view.crop.y + (100 - view.crop.y) * DROP } }
    : view;

/**
 * One view of the product for every note: the front of each colour first, then the next view of each
 * colour and so on. When the views run out they start again, as far from their first use as can be.
 */
export function noteViews(
  product: Pick<Product, "colors" | "images" | "category" | "code">,
  count: number,
): DossierView[] {
  const byColour = product.colors
    .map((color) => dossierViews(galleryImages(product, color.id), product.category, product.code))
    .filter((views) => views !== null);
  const views = Array.from({ length: STEPS }, (_, step) =>
    byColour.flatMap((own) => own[step] ?? []),
  ).flat();
  // Colours can share one photograph: each view counts once.
  const seen = new Set<string>();
  const distinct = views.map(aboveTheFold).filter(({ image, crop }) => {
    const key = `${image.url} ${crop ? [crop.x, crop.y, crop.k].join() : ""}`;
    return seen.has(key) ? false : seen.add(key);
  });
  if (distinct.length === 0) return [];
  return Array.from(
    { length: count },
    (_, index) => distinct[index % distinct.length] as DossierView,
  );
}
