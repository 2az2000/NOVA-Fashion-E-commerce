import { describe, expect, it } from "vitest";

import { productRecords } from "@/data/mock/catalog/products";
import { getProductAvailability } from "@/features/catalog/lib/availability";
import { productCategories } from "@/types/catalog";

import { createMockCatalogRepository } from "./mock-catalog-repository";
import { DataSourceError } from "./types";

const repo = createMockCatalogRepository();

describe("mock catalogue dataset", () => {
  it("validates and has 30 products, five per category", async () => {
    const products = await repo.listProducts("en");
    expect(products).toHaveLength(30);
    for (const category of productCategories) {
      expect(products.filter((p) => p.category === category)).toHaveLength(5);
    }
  });

  it("exercises every availability state and a sale", async () => {
    const products = await repo.listProducts("en");
    const states = new Set(products.map(getProductAvailability));
    expect(states).toEqual(new Set(["in_stock", "low_stock", "sold_out"]));
    expect(products.some((p) => p.compareAtPrice)).toBe(true);
  });

  it("keeps the milestone-1 pieces (codes, slugs, 3D garments)", async () => {
    for (const [slug, code, garment] of [
      ["n01-void-shell-parka", "N-01", "parka"],
      ["n02-monolith-hoodie", "N-02", "hoodie"],
      ["n03-orbit-cargo-trouser", "N-03", "trouser"],
      ["n04-signal-baffle-gilet", "N-04", "gilet"],
    ] as const) {
      const product = await repo.getProductBySlug(slug, "en");
      expect(product?.code).toBe(code);
      expect(product?.garmentModel).toBe(garment);
    }
  });

  it("never presents renders as product photography (D-018)", async () => {
    for (const product of await repo.listProducts("en")) {
      for (const image of product.images) {
        if (image.source !== "placeholder") expect(image.type).toBe("editorial");
        if (image.isConcept) expect(image.alt).toMatch(/^Concept render/);
        if (image.source === "placeholder") expect(image.alt).toMatch(/placeholder/i);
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
    const collection = await repo.getCollectionBySlug("null-space", "fa");
    expect(collection?.name).toBe("فضای تهی");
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
