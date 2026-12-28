import { describe, expect, it } from "vitest";

import type { Product, ProductImage } from "@/types/catalog";

import { noteViews, summariseRatings } from "./notes";

describe("summariseRatings", () => {
  it("averages to one decimal and counts every star", () => {
    const summary = summariseRatings([5, 5, 4, 3]);
    expect(summary.average).toBe(4.3);
    expect(summary.count).toBe(4);
    expect(summary.spread.map((row) => row.count)).toEqual([2, 1, 1, 0, 0]);
    expect(summary.spread.reduce((sum, row) => sum + row.share, 0)).toBeCloseTo(1);
  });

  it("has no average without ratings", () => {
    expect(summariseRatings([])).toMatchObject({ average: 0, count: 0 });
  });
});

describe("noteViews", () => {
  const image = (colorId: string, type: ProductImage["type"]): ProductImage => ({
    ...({} as ProductImage),
    url: `/${colorId}-${type}.jpg`,
    colorId,
    type,
    sortOrder: 0,
  });
  const product = {
    code: "N-99",
    category: "bags" as Product["category"],
    colors: [{ id: "a" }, { id: "b" }] as Product["colors"],
    images: [image("a", "front"), image("b", "front")],
  };

  it("shows every colour before it enlarges a photograph", () => {
    const views = noteViews(product, 5);
    expect(views.map((view) => view.image.colorId)).toEqual(["a", "b", "a", "b", "a"]);
    expect(views.map((view) => Boolean(view.crop))).toEqual([false, false, true, true, true]);
  });

  it("starts again when the views run out, and has none without photographs", () => {
    const one = { ...product, colors: product.colors.slice(0, 1) };
    expect(noteViews(one, 5)[4]).toEqual(noteViews(one, 5)[0]);
    expect(noteViews({ ...product, images: [] }, 3)).toEqual([]);
  });
});
