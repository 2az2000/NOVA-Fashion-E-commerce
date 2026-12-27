import { describe, expect, it } from "vitest";

import { currentNavKey } from "./current";

describe("currentNavKey", () => {
  it("marks New in on the newest-sorted shop, Shop on every other shop URL", () => {
    expect(currentNavKey("/shop", "newest")).toBe("newIn");
    expect(currentNavKey("/shop", null)).toBe("shop");
    expect(currentNavKey("/shop", "price-asc")).toBe("shop");
    expect(currentNavKey("/shop/jackets", "newest")).toBe("shop");
  });

  it("marks collections (and one collection) and the lookbook", () => {
    expect(currentNavKey("/collections", null)).toBe("collections");
    expect(currentNavKey("/collections/autumn", null)).toBe("collections");
    expect(currentNavKey("/lookbook", null)).toBe("lookbook");
  });

  it("marks nothing elsewhere", () => {
    expect(currentNavKey("/", null)).toBeNull();
    expect(currentNavKey("/product/drape-trench-coat", null)).toBeNull();
    expect(currentNavKey("/shopping", null)).toBeNull();
  });
});
