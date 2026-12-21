import { beforeAll, describe, expect, it } from "vitest";

import { createMockCatalogRepository } from "@/data/repositories/mock-catalog-repository";
import type { Collection, Product } from "@/types/catalog";
import { productCategories } from "@/types/catalog";

import { categoryDoors } from "./category-doors";
import { queryProducts } from "./filter";
import { bucketsInRange, priceScale } from "./price-scale";
import { emptyQuery } from "./query";

let products: Product[];
let collections: Collection[];

beforeAll(async () => {
  const repo = createMockCatalogRepository();
  products = await repo.listProducts("en");
  collections = await repo.listCollections("en");
});

describe("priceScale", () => {
  it("rounds the bounds out to the step and counts every piece once", () => {
    const scale = priceScale([24, 60, 61, 118, 305], 6, 10);
    expect(scale.min).toBe(20);
    expect(scale.max).toBe(310);
    expect(scale.buckets).toHaveLength(6);
    expect(scale.buckets.reduce((a, b) => a + b, 0)).toBe(5);
    expect(scale.buckets[scale.buckets.length - 1]).toBeGreaterThan(0);
  });

  it("is empty when nothing is in play and never collapses to a zero-width range", () => {
    expect(priceScale([])).toEqual({ min: 0, max: 0, step: 10, buckets: [] });
    const one = priceScale([50, 50]);
    expect(one.max).toBeGreaterThan(one.min);
    expect(one.buckets.reduce((a, b) => a + b, 0)).toBe(2);
  });

  it("widens the bounds to a selection outside the pieces in play", () => {
    const scale = priceScale([130, 140], 4, 10, [50, 300]);
    expect(scale.min).toBe(50);
    expect(scale.max).toBe(300);
    expect(scale.buckets.reduce((a, b) => a + b, 0)).toBe(2);
  });

  it("marks the slices a selection touches", () => {
    const scale = priceScale([20, 100, 200, 300], 4, 10);
    expect(bucketsInRange(scale, scale.min, scale.max)).toEqual([true, true, true, true]);
    const low = bucketsInRange(scale, scale.min, scale.min + 5);
    expect(low[0]).toBe(true);
    expect(low[3]).toBe(false);
  });
});

describe("facets and the scope universe", () => {
  it("builds the price scale from the pieces the other filters leave in play", () => {
    const all = queryProducts(products, emptyQuery, { collections });
    const { price } = all.facets;
    expect(price.max).toBeGreaterThan(price.min);
    expect(price.buckets.reduce((a, b) => a + b, 0)).toBe(all.total);
    // A price filter must not narrow its own scale (the slider keeps its bounds).
    const narrowed = queryProducts(products, { ...emptyQuery, maxPrice: 80 }, { collections });
    expect(narrowed.facets.price.max).toBe(price.max);
    expect(narrowed.universe).toBe(all.total);
    // A selected range outside the narrowed pieces still fits on the slider.
    const odd = queryProducts(
      products,
      { ...emptyQuery, sizes: ["XXL"], minPrice: 10, maxPrice: 900 },
      { collections },
    );
    expect(odd.facets.price.min).toBeLessThanOrEqual(10);
    expect(odd.facets.price.max).toBeGreaterThanOrEqual(900);
  });

  it("keeps every category listed, with 0 when the other filters leave none", () => {
    const result = queryProducts(products, { ...emptyQuery, sizes: ["XXL"] }, { collections });
    expect(result.facets.categories.map((facet) => facet.value)).toEqual(
      productCategories.filter((c) => products.some((p) => p.category === c)),
    );
    expect(result.facets.categories.some((facet) => facet.count === 0)).toBe(true);
  });
});

describe("categoryDoors", () => {
  it("gives every category with listed pieces one door with a real, non-editorial photograph", () => {
    const doors = categoryDoors(products);
    const present = productCategories.filter((c) => products.some((p) => p.category === c));
    expect(doors.map((door) => door.category)).toEqual(present);
    for (const door of doors) {
      expect(door.image).not.toBeNull();
      expect(door.image?.type).not.toBe("editorial");
    }
    const urls = doors.flatMap((door) => (door.image ? [door.image.url] : []));
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("takes each door's photograph from its own category's most popular piece", () => {
    const door = categoryDoors(products).find((d) => d.category === "shoes")!;
    const shoes = products.filter((p) => p.category === "shoes");
    expect(shoes.some((p) => p.images.some((image) => image.url === door.image?.url))).toBe(true);
  });

  it("skips categories with nothing listed", () => {
    expect(
      categoryDoors(products.filter((p) => p.category === "shoes")).map((d) => d.category),
    ).toEqual(["shoes"]);
  });
});
