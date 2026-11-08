import { z } from "zod";

import { browserStore, storageKeys } from "@/lib/browser-store";

/** Recently viewed products (FR-3), newest first, device-persisted through `browser-store`. */

export const MAX_RECENT = 8;

const recentSchema = z.array(z.string().regex(/^prd_[a-z0-9]+$/)).max(50);

/** Pure list update: moves `productId` to the front, keeps the list bounded. */
export function pushRecent(list: string[], productId: string): string[] {
  return [productId, ...list.filter((id) => id !== productId)].slice(0, MAX_RECENT);
}

export function readRecentlyViewed(): string[] {
  return (
    browserStore.getJSON(storageKeys.recent, (value) => {
      const parsed = recentSchema.safeParse(value);
      return parsed.success ? parsed.data : null;
    }) ?? []
  );
}

export function recordRecentlyViewed(productId: string): void {
  browserStore.setJSON(storageKeys.recent, pushRecent(readRecentlyViewed(), productId));
}
