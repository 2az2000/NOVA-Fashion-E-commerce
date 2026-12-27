import { describe, expect, it } from "vitest";

import { createMockCatalogRepository } from "@/data/repositories/mock-catalog-repository";
import { galleryImages } from "@/features/catalog/lib/gallery";
import type { ProductImage } from "@/types/catalog";

import { dossierChapters, dossierViews, photographsOf, STEPS, stepOfChapter } from "./dossier";

const image = (type: ProductImage["type"], url = `/${type}.jpg`): ProductImage => ({
  id: url,
  url,
  alt: type,
  width: 1200,
  height: 1500,
  source: "licensed",
  type,
  sortOrder: 0,
  isPrimary: type === "front",
});

describe("dossier chapters", () => {
  it("drops a chapter with nothing to say; delivery always applies", () => {
    expect(
      dossierChapters({ description: "d", materials: ["m"], fit: "f", careInstructions: ["c"] }),
    ).toEqual(["form", "cloth", "fit", "care", "delivery"]);
    expect(dossierChapters({ description: " ", materials: [], careInstructions: [] })).toEqual([
      "delivery",
    ]);
  });

  it("reads one chapter per step and leaves the rest to the last step", () => {
    expect([0, 1, 2, 3, 4].map(stepOfChapter)).toEqual([0, 1, 2, 3, 3]);
  });
});

describe("dossier views", () => {
  it("uses the product's own photographs when it has them", () => {
    const views = dossierViews(
      [image("front"), image("detail"), image("lifestyle"), image("back")],
      "jackets",
    )!;
    expect(views.map((v) => v.image.type)).toEqual(["front", "detail", "back", "lifestyle"]);
    expect(views.every((v) => v.crop === undefined)).toBe(true);
    expect(photographsOf(views)).toHaveLength(4);
  });

  it("enlarges the front photograph, and says so, instead of inventing a view", () => {
    const views = dossierViews([image("front")], "tshirts")!;
    expect(views.map((v) => v.caption)).toEqual([undefined, "cloth", "detail", "detail"]);
    expect(photographsOf(views)).toHaveLength(1);
  });

  it("does not call a bag or shoe enlargement cloth", () => {
    const views = dossierViews([image("front")], "accessories")!;
    expect(views.slice(1).every((v) => v.caption === "detail")).toBe(true);
  });

  it("never shows an editorial photograph and handles no photograph at all", () => {
    const views = dossierViews([image("editorial"), image("front")], "pants")!;
    expect(views.every((v) => v.image.type === "front")).toBe(true);
    expect(dossierViews([image("editorial")], "pants")).toBeNull();
  });

  it("every product, in every colour, has a different view on each step", async () => {
    const products = await createMockCatalogRepository().listProducts("en");
    for (const product of products) {
      for (const color of product.colors) {
        const views = dossierViews(
          galleryImages(product, color.id),
          product.category,
          product.code,
        )!;
        const seen = new Set(views.map((v) => v.image.url + JSON.stringify(v.crop ?? "")));
        expect(seen.size, `${product.slug} ${color.id}`).toBe(STEPS);
      }
    }
  });
});
