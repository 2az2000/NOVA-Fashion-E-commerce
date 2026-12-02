import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createMockCatalogRepository } from "@/data/repositories/mock-catalog-repository";
import type { Product, ProductRail } from "@/types/catalog";

import {
  centreIndex,
  counterLabel,
  dampingFor,
  DETAIL_LIMIT,
  hangCentreOut,
  LEAN,
  logicalDelta,
  MAX_H,
  MAX_RAIL_PIECES,
  measureRack,
  pieceAt,
  rackOffset,
  rackPose,
  railKey,
  rubberBand,
  selectRailProducts,
  settleIndex,
  springStep,
  stepIndex,
  toRailCard,
} from "./rail";

const rail: ProductRail = {
  front: "/assets/images/rail/x_front.webp",
  garment: "tee",
  hanger: "drawn",
  sourceImageId: "img",
};

function product(slug: string, overrides: Partial<Product> = {}): Product {
  return {
    id: `id-${slug}`,
    slug,
    code: "N-00",
    name: slug,
    description: "",
    category: "tshirts",
    collectionIds: [],
    status: "active",
    featured: false,
    isNew: false,
    isBestSeller: false,
    popularity: 50,
    price: { amountMinor: 10000, currency: "USD" },
    materials: [],
    careInstructions: [],
    colors: [{ id: "c", name: "C", hex: "#000000" }],
    sizes: [],
    images: [],
    variants: [{ id: `v-${slug}`, sku: slug, colorId: "c", size: null, stock: 10 }],
    tags: [],
    rail,
    seo: { title: "", description: "", keywords: [] },
    createdAt: "2026-10-01T09:00:00.000Z",
    updatedAt: "2026-11-01T09:00:00.000Z",
    ...overrides,
  };
}

describe("selectRailProducts", () => {
  const current = product("current", { category: "tshirts", collectionIds: ["col_a"] });

  it("needs a cut-out, is never the current product and never sold out", () => {
    const pool = [
      current,
      product("no-cutout", { rail: undefined }),
      product("sold-out", {
        variants: [{ id: "v", sku: "s", colorId: "c", size: null, stock: 0 }],
      }),
      product("archived", { status: "archived" }),
      product("a", { category: "jackets" }),
      product("b", { category: "jackets" }),
      product("c", { category: "jackets" }),
    ];
    const slugs = selectRailProducts(current, pool).map((p) => p.slug);
    expect(slugs).toEqual(expect.arrayContaining(["a", "b", "c"]));
    expect(slugs).not.toContain("current");
    expect(slugs).not.toContain("no-cutout");
    expect(slugs).not.toContain("sold-out");
    expect(slugs).not.toContain("archived");
  });

  it("prefers another category, then a shared collection, then popularity", () => {
    const pool = [
      product("same-cat-popular", { category: "tshirts", popularity: 99 }),
      product("same-cat-collection", {
        category: "tshirts",
        collectionIds: ["col_a"],
        popularity: 10,
      }),
      product("other-cat-low", { category: "jackets", popularity: 5 }),
      product("other-cat-collection", {
        category: "jackets",
        collectionIds: ["col_a"],
        popularity: 1,
      }),
      product("other-cat-high", { category: "jackets", popularity: 80 }),
    ];
    expect(selectRailProducts(current, pool).map((p) => p.slug)).toEqual([
      "other-cat-collection",
      "other-cat-high",
      "other-cat-low",
      "same-cat-collection",
      "same-cat-popular",
    ]);
  });

  it("caps the rail at eight pieces", () => {
    const pool = Array.from({ length: 12 }, (_, i) => product(`p${i}`, { popularity: i }));
    const picked = selectRailProducts(current, pool);
    expect(picked).toHaveLength(MAX_RAIL_PIECES);
    expect(picked[0]?.slug).toBe("p11");
  });

  it("resolves the card price and the first material", () => {
    const made = product("tee", { materials: ["Cotton"], fit: "Relaxed" });
    if (made.rail === undefined) throw new Error("fixture has a cut-out");
    const card = toRailCard({ ...made, rail: made.rail });
    expect(card.price).toEqual({ amountMinor: 10000, currency: "USD" });
    expect(card.material).toBe("Cotton");
    expect(card.fit).toBe("Relaxed");
    expect(card.rail.front).toBe(rail.front);
    expect(card.colorId).toBe("c");
  });

  it("returns nothing when fewer than three qualify", () => {
    expect(selectRailProducts(current, [product("a"), product("b")])).toEqual([]);
    expect(selectRailProducts(current, [product("a"), product("b"), product("c")])).toHaveLength(3);
  });
});

describe("hanging order", () => {
  it("hangs the best match in the middle and alternates outwards", () => {
    expect(hangCentreOut(["A", "B", "C", "D", "E"])).toEqual(["E", "C", "A", "B", "D"]);
    expect(hangCentreOut(["A", "B", "C", "D"])).toEqual(["C", "A", "B", "D"]);
    expect(hangCentreOut(["A", "B", "C", "D", "E"])[centreIndex(5)]).toBe("A");
    expect(hangCentreOut(["A", "B", "C", "D"])[centreIndex(4)]).toBe("A");
    expect(hangCentreOut([])).toEqual([]);
  });
});

describe("the rack", () => {
  const wide = measureRack(1320, 7, 900);
  const phone = measureRack(358, 7, 800);

  it("stands still on a wide stage and slides on a phone", () => {
    expect(wide.still).toBe(true);
    expect(wide.h).toBeLessThanOrEqual(MAX_H);
    expect(wide.pitch).toBeGreaterThan(0);
    expect(phone.still).toBe(false);
    expect(phone.w).toBeLessThan(358);
  });

  it("the facing piece is flat and in front; its neighbours lean away and sit behind", () => {
    const facing = rackPose(3, 3, wide);
    expect(facing.angle).toBe(0);
    expect(facing.z).toBeCloseTo(0, 6);
    expect(facing.shade).toBe(0);
    const before = rackPose(2, 3, wide);
    const after = rackPose(4, 3, wide);
    expect(before.angle).toBeCloseTo(-LEAN, 6);
    expect(after.angle).toBeCloseTo(LEAN, 6);
    expect(before.z).toBeLessThan(0);
    expect(after.layer).toBeLessThan(facing.layer);
    expect(rackPose(5, 3, wide).layer).toBeLessThan(after.layer);
  });

  it("parts the rack around the facing piece", () => {
    const at = (i: number) => rackPose(i, 3, wide).x;
    expect(at(4) - at(3)).toBeCloseTo(wide.pitch + wide.part, 6);
    expect(at(5) - at(4)).toBeCloseTo(wide.pitch, 6);
    expect(at(3) - at(2)).toBeCloseTo(wide.pitch + wide.part, 6);
  });

  it("a closed rack has no parting and every piece leans", () => {
    const facing = rackPose(3, 3, wide, 0);
    expect(Math.abs(facing.angle)).toBeCloseTo(LEAN, 6);
    expect(rackPose(4, 3, wide, 0).x - facing.x).toBeCloseTo(wide.pitch, 6);
  });

  it("centres a still rack and keeps the facing piece centred on a sliding one", () => {
    const offset = rackOffset(3, wide);
    expect(offset + 3 * wide.pitch).toBeCloseTo(wide.width / 2, 6);
    expect(rackOffset(5, phone) + rackPose(5, 5, phone).x).toBeCloseTo(phone.width / 2, 6);
  });

  it("knows which piece the hand is over", () => {
    const offset = rackOffset(3, wide);
    const centre = offset + rackPose(3, 3, wide).x;
    expect(pieceAt(centre, 3, wide)).toBe(3);
    expect(pieceAt(centre + wide.w * 0.2, 3, wide)).toBe(3);
    expect(pieceAt(centre + wide.part + wide.w * 0.5, 3, wide)).toBe(4);
    expect(pieceAt(centre - wide.part - wide.w * 0.5, 3, wide)).toBe(2);
    expect(pieceAt(wide.width, 3, wide)).toBe(6);
    expect(pieceAt(0, 3, wide)).toBe(0);
  });

  it("a released drag settles on the nearest piece, thrown on by a flick", () => {
    expect(settleIndex(2.3, 0, phone)).toBe(2);
    expect(settleIndex(2.3, -1.5, phone)).toBeGreaterThan(2);
    expect(settleIndex(2.3, 1.5, phone)).toBeLessThan(2);
    expect(settleIndex(6.2, -3, phone)).toBe(6);
    expect(settleIndex(-0.3, 3, phone)).toBe(0);
  });

  it("a damped spring settles on its target without overshooting wildly", () => {
    let position = 0;
    let velocity = 0;
    let peak = 0;
    for (let i = 0; i < 600; i++) {
      [position, velocity] = springStep(
        position,
        velocity,
        100,
        150,
        dampingFor(150, 0.95),
        1 / 120,
      );
      peak = Math.max(peak, position);
    }
    expect(position).toBeCloseTo(100, 1);
    expect(peak).toBeLessThan(102);
  });
});

describe("keyboard, pointer and detail turn", () => {
  it("arrow keys swap in right-to-left", () => {
    expect(railKey("ArrowRight", false)).toBe("next");
    expect(railKey("ArrowLeft", false)).toBe("previous");
    expect(railKey("ArrowRight", true)).toBe("previous");
    expect(railKey("ArrowLeft", true)).toBe("next");
    expect(railKey("Home", true)).toBe("first");
    expect(railKey("End", true)).toBe("last");
    expect(railKey("a", false)).toBeNull();
  });

  it("steps and clamps the roving index", () => {
    expect(stepIndex(2, "next", 5)).toBe(3);
    expect(stepIndex(4, "next", 5)).toBe(4);
    expect(stepIndex(0, "previous", 5)).toBe(0);
    expect(stepIndex(2, "first", 5)).toBe(0);
    expect(stepIndex(2, "last", 5)).toBe(4);
  });

  it("flips pointer travel in right-to-left", () => {
    expect(logicalDelta(30, false)).toBe(30);
    expect(logicalDelta(30, true)).toBe(-30);
  });

  it("the detail turn rubber-bands and never passes the limit", () => {
    expect(rubberBand(0)).toBe(0);
    expect(rubberBand(5)).toBeCloseTo(5, 0);
    expect(Math.abs(rubberBand(10_000))).toBeLessThanOrEqual(DETAIL_LIMIT);
    expect(rubberBand(-60)).toBeLessThan(0);
    expect(Math.abs(rubberBand(60))).toBeGreaterThan(Math.abs(rubberBand(20)));
  });

  it("formats the counter", () => {
    expect(counterLabel(0, 5)).toBe("01 / 05");
    expect(counterLabel(9, 12)).toBe("10 / 12");
  });
});

describe("the sample catalogue's cut-outs", () => {
  const root = process.cwd();
  const landmarks = JSON.parse(readFileSync(join(root, "scripts/rail-landmarks.json"), "utf8")) as {
    pieces: Record<string, { pexels: number; garment: string; hanger?: boolean }>;
  };

  it("every rail product has a cut-out file cut from one of its own photographs", async () => {
    const products = await createMockCatalogRepository().listProducts("en");
    const withRail = products.filter((p) => p.rail);
    expect(withRail.length).toBeGreaterThanOrEqual(7);
    for (const p of withRail) {
      const piece = landmarks.pieces[p.slug];
      expect(piece, `${p.slug} needs landmarks`).toBeDefined();
      const rail = p.rail as ProductRail;
      expect(existsSync(join(root, "public", rail.front)), rail.front).toBe(true);
      const source = p.images.find((image) => image.id === rail.sourceImageId);
      expect(source, `${p.slug} source image`).toBeDefined();
      // The cut-out is made from the very photograph the product shows, so it is licensed too.
      expect(source?.attribution).toContain(`/photo/${piece?.pexels}/`);
      expect(rail.garment).toBe(piece?.garment);
      // A kept wooden hanger in the cut-out and the data agree, so the rail never draws a second one.
      expect(rail.hanger).toBe(piece?.hanger ? "photographed" : "drawn");
      // Only real views: today every cut-out is front only.
      expect(rail.back).toBeUndefined();
      expect(rail.side).toBeUndefined();
    }
  });

  it("every product image is licensed and its file exists", async () => {
    const products = await createMockCatalogRepository().listProducts("en");
    for (const p of products) {
      for (const image of p.images) {
        expect(image.source, image.id).toBe("licensed");
        expect(image.license, image.id).toMatch(/Pexels/);
        expect(image.attribution, image.id).toMatch(/^https:\/\/www\.pexels\.com\/photo\/\d+\/$/);
        expect(existsSync(join(root, "public", image.url)), image.url).toBe(true);
      }
    }
  });

  it("the rail is available on every product page of the sample store", async () => {
    const products = await createMockCatalogRepository().listProducts("en");
    for (const p of products) {
      expect(selectRailProducts(p, products).length, p.slug).toBeGreaterThanOrEqual(3);
    }
  });
});
