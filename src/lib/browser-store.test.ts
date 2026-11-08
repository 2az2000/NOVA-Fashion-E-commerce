import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { browserStore, persistStorage, storageKeys } from "./browser-store";

class MemoryStorage {
  private data = new Map<string, string>();
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.data.set(key, value);
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
  get size() {
    return this.data.size;
  }
}

describe("browserStore", () => {
  let storage: MemoryStorage;

  beforeEach(() => {
    storage = new MemoryStorage();
    vi.stubGlobal("window", { localStorage: storage });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("round-trips strings and JSON", () => {
    browserStore.set(storageKeys.recent, "seen");
    expect(browserStore.get(storageKeys.recent)).toBe("seen");

    browserStore.setJSON(storageKeys.bag, { lines: [1] });
    expect(
      browserStore.getJSON(storageKeys.bag, (value) =>
        typeof value === "object" && value !== null ? (value as { lines: number[] }) : null,
      ),
    ).toEqual({ lines: [1] });
  });

  it("reads corrupt JSON as null instead of throwing", () => {
    storage.setItem(storageKeys.bag, "{not json");
    expect(browserStore.getJSON(storageKeys.bag, (value) => value)).toBeNull();
  });

  it("rejects data the parser does not accept", () => {
    browserStore.setJSON(storageKeys.bag, { version: 0 });
    expect(browserStore.getJSON(storageKeys.bag, () => null)).toBeNull();
  });

  it("degrades to no value when storage throws", () => {
    vi.stubGlobal("window", {
      get localStorage(): Storage {
        throw new DOMException("blocked", "SecurityError");
      },
    });
    expect(() => browserStore.set(storageKeys.recent, "seen")).not.toThrow();
    expect(browserStore.get(storageKeys.recent)).toBeNull();
  });

  it("is a no-op on the server", () => {
    vi.unstubAllGlobals();
    expect(browserStore.get(storageKeys.recent)).toBeNull();
  });

  it("persist adapter ignores unregistered keys", () => {
    void persistStorage.setItem("nova.typo", "x");
    void persistStorage.setItem(storageKeys.bag, "{}");
    expect(storage.size).toBe(1);
    expect(persistStorage.getItem("nova.typo")).toBeNull();
  });
});
