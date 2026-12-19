import { describe, expect, it } from "vitest";

import { createMockCatalogRepository } from "@/data/repositories/mock-catalog-repository";
import { galleryImages } from "@/features/catalog/lib/gallery";
import type { ProductImage } from "@/types/catalog";

import {
  activeChapter,
  angleAt,
  chapterOffset,
  dossierChapters,
  dossierFaces,
  faceOfChapter,
  photographsOf,
  readingPosition,
  stopOf,
  trackHeight,
} from "./dossier";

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

  it("turns one face per reading chapter and comes back to the front", () => {
    expect([stopOf("form"), stopOf("cloth"), stopOf("fit")]).toEqual([0, 120, 240]);
    expect([stopOf("care"), stopOf("delivery")]).toEqual([360, 360]);
    expect([faceOfChapter("form"), faceOfChapter("cloth"), faceOfChapter("fit")]).toEqual([
      0, 1, 2,
    ]);
    expect(faceOfChapter("care")).toBe(0);
  });
});

describe("dossier faces", () => {
  it("uses the product's own photographs when it has them", () => {
    const faces = dossierFaces(
      [image("front"), image("detail"), image("lifestyle"), image("back")],
      "jackets",
    )!;
    expect(faces.map((f) => f.image.type)).toEqual(["front", "detail", "back"]);
    expect(faces.every((f) => f.crop === undefined)).toBe(true);
    expect(photographsOf(faces)).toHaveLength(3);
  });

  it("enlarges the front photograph, and says so, instead of inventing a view", () => {
    const faces = dossierFaces([image("front")], "tshirts")!;
    expect(faces[1]).toMatchObject({ crop: { k: 2.4 }, caption: "cloth" });
    expect(faces[2]).toMatchObject({ crop: { k: 1.7 }, caption: "detail" });
    expect(photographsOf(faces)).toHaveLength(1);
  });

  it("does not call a bag or shoe enlargement cloth", () => {
    const faces = dossierFaces([image("front")], "accessories")!;
    expect(faces[1]!.caption).toBeUndefined();
    expect(faces[2]!.caption).toBeUndefined();
  });

  it("never shows an editorial photograph and handles no photograph at all", () => {
    const faces = dossierFaces([image("editorial"), image("front")], "pants")!;
    expect(faces.every((f) => f.image.type === "front")).toBe(true);
    expect(dossierFaces([image("editorial")], "pants")).toBeNull();
  });

  it("every product of the sample store has a plate for each of its colours", async () => {
    const products = await createMockCatalogRepository().listProducts("en");
    for (const product of products) {
      for (const color of product.colors) {
        const faces = dossierFaces(galleryImages(product, color.id), product.category);
        expect(faces, `${product.slug} ${color.id}`).not.toBeNull();
      }
    }
  });
});

describe("dossier scroll", () => {
  const stops = [0, 120, 240, 360, 360];

  it("holds still around a chapter and turns smoothly between two", () => {
    expect(angleAt(0, stops)).toBe(0);
    expect(angleAt(0.2, stops)).toBe(0);
    expect(angleAt(0.5, stops)).toBeCloseTo(60, 6);
    expect(angleAt(0.8, stops)).toBe(120);
    expect(angleAt(1.1, stops)).toBe(120);
    expect(angleAt(3.5, stops)).toBe(360);
    expect(angleAt(9, stops)).toBe(360);
    expect(angleAt(-1, stops)).toBe(0);
  });

  it("never turns backwards as the page scrolls on", () => {
    let last = -1;
    for (let u = 0; u <= 4; u += 0.05) {
      const angle = angleAt(u, stops);
      expect(angle).toBeGreaterThanOrEqual(last);
      last = angle;
    }
  });

  it("maps scroll to the chapter being read and back", () => {
    expect(readingPosition(-200, 900, 5)).toBe(0);
    expect(readingPosition(chapterOffset(3, 900), 900, 5)).toBeCloseTo(3, 6);
    expect(readingPosition(1e6, 900, 5)).toBe(4);
    expect(activeChapter(1.49, 5)).toBe(1);
    expect(activeChapter(1.51, 5)).toBe(2);
    expect(trackHeight(5)).toBe(378);
    expect(trackHeight(1)).toBe(130);
  });
});
