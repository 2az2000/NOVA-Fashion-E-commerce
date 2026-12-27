import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createMockCatalogRepository } from "@/data/repositories/mock-catalog-repository";
import type { Product, ProductRail } from "@/types/catalog";

import {
  ASPECT,
  CAROUSEL_H,
  bunchedStart,
  counterLabel,
  labelCentre,
  LEAN_LIMIT,
  leanTurn,
  DETAIL_LIMIT,
  facingAfter,
  footprint,
  FRONT_SPAN,
  lambert,
  logicalDelta,
  MAX_H,
  MAX_RAIL_PIECES,
  measureRail,
  minCentreGap,
  mirrorX,
  railKey,
  railTargets,
  REST,
  rubberBand,
  selectRailProducts,
  SIDE_FRONT_ONLY,
  SIDE_WITH_PHOTO,
  sideWidthOf,
  stepIndex,
  swipeStep,
  toRailCard,
  turnTarget,
} from "./rail";
import { emptySim, type RailSim, stepSim } from "./rail-sim";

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

describe("rail geometry", () => {
  it("a piece takes more room facing the front than at rest", () => {
    const rest = footprint(300, REST, SIDE_FRONT_ONLY);
    const front = footprint(300, 0, SIDE_FRONT_ONLY);
    expect(front).toBeGreaterThan(rest);
    expect(rest).toBeCloseTo(300 * ASPECT * SIDE_FRONT_ONLY, 5);
    expect(front).toBeCloseTo(300 * ASPECT * FRONT_SPAN, 5);
    expect(footprint(300, REST, SIDE_WITH_PHOTO)).toBeLessThan(rest);
  });

  it("a front-only piece uses the wider resting width, a side photograph the thin one", () => {
    expect(sideWidthOf({})).toBe(SIDE_FRONT_ONLY);
    expect(sideWidthOf({ side: "/s.webp" })).toBe(SIDE_WITH_PHOTO);
    expect(sideWidthOf({ back: "/b.webp" })).toBe(SIDE_FRONT_ONLY);
  });

  it("is brighter facing the light than turned away", () => {
    expect(lambert(0)).toBeGreaterThan(lambert(REST));
    expect(lambert(0)).toBeLessThanOrEqual(1);
  });

  it("fits the row on a wide stage and switches to a carousel on a phone", () => {
    const sides = Array.from({ length: 7 }, () => SIDE_FRONT_ONLY);
    const wide = measureRail(1320, sides);
    expect(wide.carousel).toBe(false);
    expect(wide.h).toBeLessThanOrEqual(MAX_H);
    const phone = measureRail(390, sides);
    expect(phone.carousel).toBe(true);
    expect(phone.h).toBeLessThanOrEqual(CAROUSEL_H);
  });

  it("centres the resting row and keeps the order", () => {
    const sides = [0.4, 0.4, 0.4, 0.4];
    const xs = railTargets(300, 1000, false, null, sides);
    expect([...xs].sort((a, b) => a - b)).toEqual(xs);
    expect((xs[0] ?? 0) + (xs[3] ?? 0)).toBeCloseTo(1000, 3);
  });

  it("the piece facing you takes more room and the row stays inside the stage", () => {
    const sides = [0.4, 0.4, 0.4, 0.4];
    const spread = (xs: number[]) => (xs[3] ?? 0) - (xs[0] ?? 0);
    expect(spread(railTargets(300, 1000, false, 1, sides))).toBeGreaterThan(
      spread(railTargets(300, 1000, false, null, sides)),
    );
  });

  it("carousel mode puts the front piece in the middle", () => {
    const xs = railTargets(300, 400, true, 3, [0.4, 0.4, 0.4, 0.4, 0.4]);
    expect(xs[3]).toBe(200);
    expect(xs[2]).toBeLessThan(200);
    expect(xs[4]).toBeGreaterThan(200);
  });

  it("mirrors x for right-to-left", () => {
    expect(mirrorX(120, 1000)).toBe(880);
    expect(mirrorX(mirrorX(120, 1000), 1000)).toBe(120);
  });

  it("the minimum gap grows with the pieces' footprints", () => {
    expect(minCentreGap(300, 0, 0.4, 0, 0.4)).toBeGreaterThan(
      minCentreGap(300, REST, 0.4, REST, 0.4),
    );
  });
});

describe("the spring simulation", () => {
  const sides = Array.from({ length: 5 }, () => SIDE_FRONT_ONLY);
  const world = { count: 5, h: 300, width: 900, carousel: false, sideWidths: sides };

  function settle(sim: RailSim, frames = 900) {
    let now = 10_000;
    for (let i = 0; i < frames; i++) {
      now += 16;
      if (!stepSim(sim, world, now, 0.016)) return i;
    }
    return frames;
  }

  function resting(front: number | null) {
    const sim = emptySim();
    const xs = railTargets(world.h, world.width, false, front, sides);
    xs.forEach((x, i) => {
      sim.tx[i] = x;
      sim.x[i] = x;
      sim.tturn[i] = i === front ? 0 : REST;
      sim.turn[i] = REST;
    });
    return sim;
  }

  it("slides to the new layout, turns the front piece and never overlaps", () => {
    const sim = resting(null);
    const xs = railTargets(world.h, world.width, false, 2, sides);
    xs.forEach((x, i) => {
      sim.tx[i] = x;
      sim.tturn[i] = i === 2 ? 0 : REST;
    });
    const frames = settle(sim);
    expect(frames).toBeLessThan(900);
    xs.forEach((x, i) => expect(sim.x[i]).toBeCloseTo(x, 0));
    expect(sim.turn[2]).toBe(0);
    for (let i = 0; i < 4; i++) {
      const gap =
        footprint(world.h, sim.turn[i] ?? REST, SIDE_FRONT_ONLY) / 2 +
        footprint(world.h, sim.turn[i + 1] ?? REST, SIDE_FRONT_ONLY) / 2;
      expect((sim.x[i + 1] ?? 0) - (sim.x[i] ?? 0)).toBeGreaterThanOrEqual(gap - 0.5);
    }
  });

  it("a hanger kicked sideways swings and then comes to rest", () => {
    const sim = resting(null);
    sim.vswing[1] = 40;
    let now = 10_000;
    let peak = 0;
    let busy = true;
    for (let i = 0; i < 900 && busy; i++) {
      now += 16;
      busy = stepSim(sim, world, now, 0.016);
      peak = Math.max(peak, Math.abs(sim.swing[1] ?? 0));
    }
    expect(peak).toBeGreaterThan(1);
    expect(peak).toBeLessThanOrEqual(12);
    expect(busy).toBe(false);
    expect(sim.swing[1]).toBe(0);
  });

  it("a dragged hanger pushes its neighbour along and is not pulled home", () => {
    const sim = resting(null);
    sim.drag = 1;
    sim.free = 10_000 + 5_000;
    sim.x[1] = (sim.x[2] ?? 0) - 20;
    let now = 10_000;
    for (let i = 0; i < 30; i++) {
      now += 16;
      stepSim(sim, world, now, 0.016);
    }
    expect(sim.x[1]).toBeCloseTo((sim.tx[2] ?? 0) - 20, 0);
    const minGap = footprint(world.h, REST, SIDE_FRONT_ONLY) + world.h * 0.012;
    expect((sim.x[2] ?? 0) - (sim.x[1] ?? 0)).toBeGreaterThanOrEqual(minGap - 0.5);
  });

  it("the ends of the rail stop a hanger", () => {
    const sim = resting(null);
    sim.x[4] = world.width + 400;
    settle(sim);
    const edge = world.h * 0.06 + footprint(world.h, REST, SIDE_FRONT_ONLY) / 2;
    expect(sim.x[4]).toBeLessThanOrEqual(world.width - edge + 0.5);
  });
});

describe("the detail view's turn", () => {
  it("rubber-bands a front-only piece and never passes the limit", () => {
    expect(rubberBand(0)).toBe(0);
    expect(rubberBand(5)).toBeCloseTo(5, 0);
    expect(Math.abs(rubberBand(10_000))).toBeLessThanOrEqual(DETAIL_LIMIT);
    expect(rubberBand(-60)).toBeLessThan(0);
    expect(Math.abs(rubberBand(60))).toBeGreaterThan(Math.abs(rubberBand(20)));
  });

  it("settles on the face that is toward you, by the shortest turn", () => {
    expect(facingAfter(10)).toBe("front");
    expect(facingAfter(120)).toBe("back");
    expect(facingAfter(-100)).toBe("back");
    expect(facingAfter(350)).toBe("front");
    expect(turnTarget(0, "back")).toBe(180);
    expect(turnTarget(200, "front")).toBe(360);
    expect(turnTarget(-170, "back")).toBe(-180);
    expect(turnTarget(170, "front")).toBe(0);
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

  it("flips pointer travel in right-to-left and reads swipes", () => {
    expect(logicalDelta(30, false)).toBe(30);
    expect(logicalDelta(30, true)).toBe(-30);
    expect(swipeStep(-80, 0)).toBe(1);
    expect(swipeStep(80, 0)).toBe(-1);
    expect(swipeStep(10, 0.1)).toBe(0);
    expect(swipeStep(-10, -0.9)).toBe(1);
    expect(swipeStep(10, 0.9)).toBe(-1);
  });

  it("formats the counter", () => {
    expect(counterLabel(0, 5)).toBe("01 / 05");
    expect(counterLabel(9, 12)).toBe("10 / 12");
    expect(counterLabel(0, 5, "fa")).toBe("۰۱ / ۰۵");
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

describe("the stage around the rail (D-049)", () => {
  it("starts with the hangers pushed together, in order and not overlapping", () => {
    const sides = [0.4, 0.3, 0.4];
    const xs = bunchedStart(400, sides);
    for (let i = 1; i < xs.length; i++) {
      const gap = minCentreGap(400, REST, sides[i - 1]!, REST, sides[i]!);
      expect(xs[i]! - xs[i - 1]!).toBeCloseTo(gap);
    }
    expect(xs[0]).toBeGreaterThan(0);
  });

  it("keeps the label under its piece and inside the stage", () => {
    expect(labelCentre(600, 1200, 400)).toBe(600);
    expect(labelCentre(50, 1200, 400)).toBe(216);
    expect(labelCentre(1190, 1200, 400)).toBe(984);
    expect(labelCentre(10, 380, 400)).toBe(190);
  });

  it("turns the piece in front toward the pointer, within a limit", () => {
    expect(leanTurn(0, 400)).toBe(0);
    expect(leanTurn(60, 400)).toBeGreaterThan(0);
    expect(leanTurn(-60, 400)).toBe(-leanTurn(60, 400));
    expect(leanTurn(9999, 400)).toBe(LEAN_LIMIT);
  });
});
