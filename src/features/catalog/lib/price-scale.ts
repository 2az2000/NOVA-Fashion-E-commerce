/**
 * The price control's scale (shop filter panel, D-046): round bounds for a slider and a small
 * histogram of how many pieces sit in each slice, so the control shows where the range is.
 * Pure; the figures are major units (dollars) of the pieces the other filters leave in play.
 */

export interface PriceScale {
  /** Slider bounds, rounded out to `step`. Both 0 when nothing is in play. */
  min: number;
  max: number;
  step: number;
  /** Piece counts per equal slice of [min, max]. Empty when nothing is in play. */
  buckets: number[];
}

export const PRICE_STEP = 10;
export const PRICE_BUCKETS = 12;

/**
 * `include` widens the bounds to take in a range already chosen (from the URL), so the handles
 * can always show it even when the other filters leave only a few pieces; those values are not counted.
 */
export function priceScale(
  prices: number[],
  bucketCount = PRICE_BUCKETS,
  step = PRICE_STEP,
  include: (number | undefined)[] = [],
): PriceScale {
  const bounds = [...prices, ...include.filter((value): value is number => value !== undefined)];
  if (bounds.length === 0) return { min: 0, max: 0, step, buckets: [] };
  let min = Math.floor(Math.min(...bounds) / step) * step;
  let max = Math.ceil(Math.max(...bounds) / step) * step;
  if (max === min) max = min + step;
  const width = (max - min) / bucketCount;
  const buckets = Array.from({ length: bucketCount }, () => 0);
  for (const price of prices) {
    const index = Math.min(bucketCount - 1, Math.floor((price - min) / width));
    buckets[index] = (buckets[index] ?? 0) + 1;
  }
  min = Math.max(0, min);
  return { min, max, step, buckets };
}

/** Which slices a selected range touches (a slice counts when the range overlaps it). */
export function bucketsInRange(scale: PriceScale, lo: number, hi: number): boolean[] {
  const width = (scale.max - scale.min) / Math.max(1, scale.buckets.length);
  return scale.buckets.map((_, i) => {
    const from = scale.min + i * width;
    const to = from + width;
    return to > lo && from <= hi;
  });
}
