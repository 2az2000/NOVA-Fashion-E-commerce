import { describe, expect, it } from "vitest";

import { productRecords } from "@/data/mock/catalog/products";
import { getProductAvailability } from "@/features/catalog/lib/availability";
import { productCategories } from "@/types/catalog";

import { createMockCatalogRepository } from "./mock-catalog-repository";
import { DataSourceError } from "./types";

const repo = createMockCatalogRepository();

describe("mock catalogue dataset", () => {
  it("validates and covers every category", async () => {
    const products = await repo.listProducts("en");
    expect(products).toHaveLength(31);
    for (const category of productCategories) {
      expect(products.filter((p) => p.category === category).length).toBeGreaterThanOrEqual(4);
    }
  });

  it("exercises every availability state and a sale", async () => {
    const products = await repo.listProducts("en");
    const states = new Set(products.map(getProductAvailability));
    expect(states).toEqual(new Set(["in_stock", "low_stock", "sold_out"]));
    expect(products.some((p) => p.compareAtPrice)).toBe(true);
  });

  it("every product photo is real, licensed and has a primary", async () => {
    for (const product of await repo.listProducts("en")) {
      expect(product.images.filter((image) => image.isPrimary)).toHaveLength(1);
      for (const image of product.images) {
        expect(image.source).toBe("licensed");
        expect(image.attribution).toMatch(/^https:\/\/www\.pexels\.com\/photo\/\d+\/$/);
        expect(image.url).toMatch(/^\/assets\/images\/products\//);
      }
    }
  });

  it("only offers colours that have a photograph", async () => {
    for (const product of await repo.listProducts("en")) {
      const shared = product.images.some((image) => !image.colorId);
      if (shared) continue;
      for (const color of product.colors) {
        expect(product.images.some((image) => image.colorId === color.id)).toBe(true);
      }
    }
  });

  it("resolves every localised field per locale; names stay Latin", async () => {
    const [en, fa] = await Promise.all([repo.listProducts("en"), repo.listProducts("fa")]);
    en.forEach((product, i) => {
      const persian = fa[i]!;
      expect(persian.name).toBe(product.name);
      expect(persian.description).not.toBe(product.description);
      expect(persian.description).toMatch(/[؀-ۿ]/);
      expect(persian.colors[0]?.name).toMatch(/[؀-ۿ]/);
    });
  });

  it("derives collection membership from products", async () => {
    const collection = await repo.getCollectionBySlug("autumn-edit", "fa");
    expect(collection?.name).toBe("گزیده‌ی پاییز");
    expect(collection?.productIds).toContain("prd_n01");
  });

  it("serves size guides, sample reviews and coupons", async () => {
    expect((await repo.getSizeGuide("sg_shoes", "en"))?.rows).toHaveLength(8);
    const reviews = await repo.listReviews("prd_n01", "en");
    expect(reviews.length).toBeGreaterThan(0);
    expect(reviews.every((review) => review.isSample)).toBe(true);
    expect((await repo.getCoupon(" nova10 "))?.kind).toBe("percent");
    expect(await repo.getCoupon("NOPE")).toBeNull();
  });

  it("rejects broken records with a readable error", async () => {
    const [first] = productRecords;
    const missingVariant = { ...first, variants: first!.variants.slice(1) };
    await expect(
      createMockCatalogRepository({ products: [missingVariant] }).listProducts("en"),
    ).rejects.toThrow(/missing variant/);

    const duplicate = createMockCatalogRepository({ products: [first, first] });
    await expect(duplicate.listProducts("en")).rejects.toBeInstanceOf(DataSourceError);
  });
});
