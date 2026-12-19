import { beforeAll, describe, expect, it } from "vitest";

import { createMockCatalogRepository } from "@/data/repositories/mock-catalog-repository";
import type { Product } from "@/types/catalog";

import { shopHeaderImages } from "./header-images";

let products: Product[];

beforeAll(async () => {
  products = await createMockCatalogRepository().listProducts("en");
});

describe("shopHeaderImages", () => {
  it("gives the shop one photograph per category, no repeats, capped at the limit", () => {
    const images = shopHeaderImages(products);
    expect(images).toHaveLength(5);
    expect(new Set(images.map((image) => image.url)).size).toBe(5);
    expect(shopHeaderImages(products, undefined, 3)).toHaveLength(3);
  });

  it("never uses an editorial photograph", () => {
    for (const category of [undefined, "jackets", "shoes"] as const) {
      expect(shopHeaderImages(products, category).every((i) => i.type !== "editorial")).toBe(true);
    }
  });

  it("draws a category's header from that category only", () => {
    const shoes = new Set(
      products.filter((p) => p.category === "shoes").flatMap((p) => p.images.map((i) => i.url)),
    );
    const images = shopHeaderImages(products, "shoes");
    expect(images.length).toBeGreaterThan(0);
    expect(images.every((image) => shoes.has(image.url))).toBe(true);
  });

  it("returns fewer than the limit rather than repeating when a category is small", () => {
    const only = products.filter((p) => p.category === "shoes").slice(0, 2);
    expect(shopHeaderImages(only, "shoes").length).toBeLessThanOrEqual(2);
  });

  it("returns nothing for an empty range", () => {
    expect(shopHeaderImages([])).toEqual([]);
  });
});
