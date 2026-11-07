/**
 * SSR-safe, exception-safe localStorage access. Storage can be blocked (privacy modes,
 * sandboxed iframes) — every call degrades to "no value" instead of throwing.
 */
function getStore(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export const safeStorage = {
  get(key: string): string | null {
    try {
      return getStore()?.getItem(key) ?? null;
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      getStore()?.setItem(key, value);
    } catch {
      /* quota exceeded or blocked — non-essential */
    }
  },
  remove(key: string): void {
    try {
      getStore()?.removeItem(key);
    } catch {
      /* blocked — non-essential */
    }
  },
};
