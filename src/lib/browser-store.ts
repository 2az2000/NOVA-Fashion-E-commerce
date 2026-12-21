import type { StateStorage } from "zustand/middleware";

/**
 * The ONLY module that touches Web Storage (CLAUDE.md rule; DECISION_LOG D-020; enforced by
 * ESLint `no-restricted-globals`). Every key is registered here, versioned in its name.
 *
 * SSR-safe and exception-safe: storage can be blocked (privacy modes, sandboxed iframes, quota)
 * — every call degrades to "no value" instead of throwing. Persisted data is never trusted:
 * JSON reads go through a caller-supplied parser (usually a Zod `safeParse`).
 *
 * Exception: the intro bootstrap inline script (`features/hero/lib/intro-mode.ts`) runs before
 * any module loads, so it reads `storageKeys.intro` directly — the key still comes from here.
 */
export const storageKeys = {
  /** Intro seen flag → returning visitors get the quick intro (MOTION_SYSTEM.md §1). */
  /** Legacy milestone-1 bag — read once, migrated into `cart`, then removed. */
  bag: "nova.bag.v1",
  /** Cart: variant IDs + quantities + coupon code (zustand persist envelope). */
  cart: "nova.cart.v2",
  /** Wishlist: product IDs (+ colour) (zustand persist envelope). */
  wishlist: "nova.wishlist.v1",
  /** The visitor's clothing and shoe size (zustand persist envelope). */
  size: "nova.size.v1",
  /** Recently viewed product IDs, newest first (JSON array). */
  recent: "nova.recent.v1",
} as const;

export type StorageKey = (typeof storageKeys)[keyof typeof storageKeys];

const registeredKeys = new Set<string>(Object.values(storageKeys));

export function isStorageKey(value: string): value is StorageKey {
  return registeredKeys.has(value);
}

function getStore(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export const browserStore = {
  get(key: StorageKey): string | null {
    try {
      return getStore()?.getItem(key) ?? null;
    } catch {
      return null;
    }
  },
  set(key: StorageKey, value: string): void {
    try {
      getStore()?.setItem(key, value);
    } catch {
      /* quota exceeded or blocked — persistence is an enhancement */
    }
  },
  remove(key: StorageKey): void {
    try {
      getStore()?.removeItem(key);
    } catch {
      /* blocked — non-essential */
    }
  },
  /** Reads JSON and validates it; corrupt or outdated data reads as `null`. */
  getJSON<T>(key: StorageKey, parse: (value: unknown) => T | null): T | null {
    const raw = browserStore.get(key);
    if (raw === null) return null;
    try {
      return parse(JSON.parse(raw));
    } catch {
      return null;
    }
  },
  setJSON(key: StorageKey, value: unknown): void {
    browserStore.set(key, JSON.stringify(value));
  },
  /** Cross-tab sync: fires when another tab writes `key`. Returns an unsubscribe function. */
  subscribe(key: StorageKey, listener: (value: string | null) => void): () => void {
    if (typeof window === "undefined") return () => {};
    const onStorage = (event: StorageEvent) => {
      if (event.key === key || event.key === null) listener(browserStore.get(key));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  },
};

/**
 * zustand `persist` adapter, so stores never reach for `localStorage` themselves. Unregistered
 * names are ignored (a typo can't silently create an unversioned key).
 */
export const persistStorage: StateStorage = {
  getItem: (name) => (isStorageKey(name) ? browserStore.get(name) : null),
  setItem: (name, value) => {
    if (isStorageKey(name)) browserStore.set(name, value);
  },
  removeItem: (name) => {
    if (isStorageKey(name)) browserStore.remove(name);
  },
};
