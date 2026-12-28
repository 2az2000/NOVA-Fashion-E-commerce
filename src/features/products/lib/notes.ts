/**
 * The folded notes of the product page's reviews (DESIGN.md "Folded Notes", D-055): what the
 * ratings add up to, and where each note lies in the pile. Pure; `review-notes.tsx` draws it.
 */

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

/**
 * How many notes lie under this one. The open note counts as the top of the pile it came from; the
 * next one is just beneath it, and the note read last goes to the bottom.
 */
export function levelInPile(index: number, open: number, total: number): number {
  const behind = (((index - open) % total) + total) % total;
  return total - 1 - behind;
}

/** The note `by` places further on, round and round. */
export function stepNote(open: number, by: number, total: number): number {
  return (((open + by) % total) + total) % total;
}
