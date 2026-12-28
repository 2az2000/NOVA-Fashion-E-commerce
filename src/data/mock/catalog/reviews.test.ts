import { describe, expect, it } from "vitest";

import { createMockCatalogRepository } from "@/data/repositories/mock-catalog-repository";

import { reviewRecords } from "./reviews";

/** One panel of a folded note holds this much (notes.css). */
const TITLE_MAX = 40;
const BODY_MAX = 110;

describe("sample reviews", () => {
  it("cover every product with at least three", async () => {
    const products = await createMockCatalogRepository().listProducts("en");
    for (const product of products) {
      const count = reviewRecords.filter((review) => review.product_id === product.id).length;
      expect(count, product.id).toBeGreaterThanOrEqual(3);
    }
  });

  it("have unique ids and texts, are samples and fit a note in both languages", () => {
    expect(new Set(reviewRecords.map((review) => review.id)).size).toBe(reviewRecords.length);
    expect(new Set(reviewRecords.map((review) => review.body.en)).size).toBe(reviewRecords.length);
    for (const { id, title, body, is_sample } of reviewRecords) {
      expect(is_sample).toBe(true);
      for (const text of [title.en, title.fa]) expect(text.length, id).toBeLessThan(TITLE_MAX);
      for (const text of [body.en, body.fa]) expect(text.length, id).toBeLessThan(BODY_MAX);
    }
  });
});
