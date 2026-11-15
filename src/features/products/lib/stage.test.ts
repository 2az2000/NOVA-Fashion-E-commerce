import { describe, expect, it } from "vitest";

import type { Product, ProductImage } from "@/types/catalog";

import {
  angleOfFace,
  apothem,
  apothemCss,
  buildFaces,
  colorOfFace,
  directionOf,
  DRAG_DEGREES,
  dragAngle,
  faceOfColor,
  faceStep,
  inertiaAngle,
  MIN_STAGE_PRODUCTS,
  nearestFace,
  offeredColors,
  quickAddDecision,
  RUBBER_DEGREES,
  selectStageProducts,
  sheenOf,
  snapAngle,
  STAGE_LIMIT,
  stepAngle,
  stepFace,
  turnTo,
} from "./stage";

const photo = (
  id: string,
  colorId?: string,
  type: ProductImage["type"] = "front",
  sortOrder = 0,
): ProductImage => ({
  id,
  type,
  url: `/p/${id}.jpg`,
  alt: id,
  source: "licensed",
  license: "Pexels",
  sortOrder,
  isPrimary: false,
  colorId,
});

function product(slug: string, overrides: Partial<Product> = {}): Product {
  return {
    id: `id-${slug}`,
    slug,
    code: "N-00",
    name: slug,
    description: "",
    category: "jackets",
    collectionIds: [],
    status: "active",
    featured: false,
    isNew: false,
    isBestSeller: true,
    popularity: 50,
    price: { amountMinor: 10000, currency: "USD" },
    materials: [],
    careInstructions: [],
    colors: [{ id: "c", name: "C", hex: "#000000" }],
    sizes: [],
    images: [{ ...photo(slug, "c"), isPrimary: true }],
    variants: [{ id: `v-${slug}`, sku: slug, colorId: "c", size: null, stock: 10 }],
    tags: [],
    seo: { title: "", description: "", keywords: [] },
    createdAt: "2026-10-01T09:00:00.000Z",
    updatedAt: "2026-11-01T09:00:00.000Z",
    ...overrides,
  };
}

/** Like the sample Garment-Dyed Hoodie: two photographs of one colour, one of another. */
const hoodie = () =>
  product("hoodie", {
    colors: [
      { id: "sage", name: "Sage", hex: "#000000" },
      { id: "blush", name: "Blush", hex: "#000000" },
    ],
    sizes: ["S", "M"],
    images: [
      { ...photo("sage-front", "sage", "front", 10), isPrimary: true },
      photo("sage-detail", "sage", "detail", 40),
      photo("blush-front", "blush", "front", 20),
    ],
    variants: [
      { id: "v1", sku: "1", colorId: "sage", size: "S", stock: 4 },
      { id: "v2", sku: "2", colorId: "blush", size: "S", stock: 4 },
    ],
  });

/** Like the sample Top-Handle Bag: one photograph per colour, one size. */
const bag = () =>
  product("bag", {
    colors: [
      { id: "cognac", name: "Cognac", hex: "#000000" },
      { id: "black", name: "Black", hex: "#000000" },
      { id: "sage", name: "Sage", hex: "#000000" },
    ],
    images: [
      { ...photo("cognac", "cognac"), isPrimary: true },
      photo("black", "black"),
      photo("sage", "sage"),
    ],
    variants: [
      { id: "vc", sku: "c", colorId: "cognac", size: null, stock: 8 },
      { id: "vb", sku: "b", colorId: "black", size: null, stock: 6 },
      { id: "vs", sku: "s", colorId: "sage", size: null, stock: 0 },
    ],
  });

describe("buildFaces", () => {
  it("one photograph is a single flat face", () => {
    expect(buildFaces(product("coat")).map((face) => face.image.id)).toEqual(["coat"]);
  });

  it("puts the lead colour's photographs first, then one photograph of each other colour", () => {
    expect(buildFaces(hoodie(), "sage").map((face) => face.image.id)).toEqual([
      "sage-front",
      "sage-detail",
      "blush-front",
    ]);
    expect(buildFaces(hoodie(), "blush").map((face) => face.image.id)).toEqual([
      "blush-front",
      "sage-front",
      "sage-detail",
    ]);
  });

  it("gives each colour of the bag its own face and never more than three faces", () => {
    expect(buildFaces(bag(), "black").map((face) => face.image.id)).toEqual([
      "black",
      "cognac",
      "sage",
    ]);
    const many = bag();
    many.images = [...many.images, photo("cognac-2", "cognac", "detail", 50), photo("extra")];
    expect(buildFaces(many, "cognac")).toHaveLength(3);
  });

  it("allows colour-agnostic photographs and skips editorial ones and duplicates", () => {
    const p = product("mix", {
      images: [
        photo("shared"),
        photo("generic", undefined, "detail", 30),
        photo("editorial", "c", "editorial", 5),
        { ...photo("again", "c", "front", 9), url: "/p/shared.jpg" },
      ],
    });
    expect(buildFaces(p, "c").map((face) => face.image.id)).toEqual(["again", "generic"]);
  });

  it("falls back to the product's primary or first colour for an unknown colour", () => {
    expect(buildFaces(hoodie(), "nope")[0]?.image.id).toBe("sage-front");
  });

  it("a product without photographs has no faces", () => {
    expect(buildFaces(product("bare", { images: [] }))).toEqual([]);
  });
});

describe("colours on the object", () => {
  it("offers only colours that have a face, in catalogue order", () => {
    const p = hoodie();
    p.colors = [...p.colors, { id: "rust", name: "Rust", hex: "#000000" }];
    const faces = buildFaces(p, "sage");
    expect(offeredColors(p, faces).map((color) => color.id)).toEqual(["sage", "blush"]);
  });

  it("finds the first face of a colour and reads the colour on show", () => {
    const faces = buildFaces(hoodie(), "sage");
    expect(faceOfColor(faces, "blush")).toBe(2);
    expect(faceOfColor(faces, "rust")).toBe(-1);
    expect(colorOfFace(faces, 1, "x")).toBe("sage");
    expect(colorOfFace([{ image: photo("a") }], 0, "keep")).toBe("keep");
  });
});

describe("geometry", () => {
  it("steps by a whole share of a turn", () => {
    expect(faceStep(1)).toBe(360);
    expect(faceStep(2)).toBe(180);
    expect(faceStep(3)).toBe(120);
  });

  it("stands a prism's faces 0.289 plate widths from the axis, a slab's at 0.2rem, a print's at 0", () => {
    expect(apothem(3).plate).toBeCloseTo(0.2887, 4);
    expect(apothem(2)).toEqual({ plate: 0, rem: 0.2 });
    expect(apothem(1)).toEqual({ plate: 0, rem: 0 });
    expect(apothemCss(3)).toBe("calc(var(--plate-w) * 0.289)");
    expect(apothemCss(2)).toBe("0.2rem");
    expect(apothemCss(1)).toBe("0rem");
  });

  it("turns the next face in from the inline end in both directions", () => {
    // LTR: the next face is brought round by turning the object negatively.
    expect(angleOfFace(1, 3, 1)).toBe(-120);
    expect(angleOfFace(2, 3, 1)).toBe(-240);
    // RTL mirrors it.
    expect(angleOfFace(1, 3, -1)).toBe(120);
    expect(angleOfFace(0, 3, 1)).toBe(0);
  });

  it("finds the nearest face and snaps to it", () => {
    expect(nearestFace(-50, 3, 1)).toBe(0);
    expect(nearestFace(-70, 3, 1)).toBe(1);
    expect(nearestFace(-250, 3, 1)).toBe(2);
    expect(nearestFace(-700, 3, 1)).toBe(0);
    expect(nearestFace(70, 3, -1)).toBe(1);
    expect(nearestFace(123, 1, 1)).toBe(0);
    expect(snapAngle(-70, 3, 1)).toBe(-120);
    expect(snapAngle(130, 2, 1)).toBe(180);
    expect(snapAngle(40, 1, 1)).toBe(0);
  });

  it("turns to a face by the shortest way (at most 120 degrees on a prism)", () => {
    // From face 0 to face 2 of a prism: -240 is the long way, +120 the short one.
    expect(turnTo(0, 2, 3, 1)).toBe(120);
    expect(turnTo(0, 1, 3, 1)).toBe(-120);
    expect(turnTo(-120, 0, 3, 1)).toBe(0);
    // After spinning far round, it still takes the nearest representation.
    expect(turnTo(-700, 0, 3, 1)).toBe(-720);
    for (const angle of [-500, -200, 0, 90, 333]) {
      for (const face of [0, 1, 2]) {
        expect(Math.abs(turnTo(angle, face, 3, 1) - angle)).toBeLessThanOrEqual(180);
      }
    }
    expect(Math.abs(turnTo(0, 1, 2, 1))).toBe(180);
    expect(turnTo(0, 2, 3, -1)).toBe(-120);
  });

  it("steps one face at a time and wraps", () => {
    expect(stepAngle(0, 1, 3, 1)).toBe(-120);
    expect(stepAngle(-240, 1, 3, 1)).toBe(-360);
    expect(stepAngle(0, -1, 3, 1)).toBe(120);
    expect(stepAngle(0, 1, 3, -1)).toBe(120);
    expect(stepFace(2, 1, 3)).toBe(0);
    expect(stepFace(0, -1, 3)).toBe(2);
    expect(stepFace(0, 1, 1)).toBe(0);
  });
});

describe("drag", () => {
  it("maps a plate width of travel to 150 degrees", () => {
    expect(dragAngle(0, 448, 448, 3)).toBe(DRAG_DEGREES);
    expect(dragAngle(10, -224, 448, 2)).toBe(10 - DRAG_DEGREES / 2);
    expect(dragAngle(10, 5, 0, 2)).toBe(10);
  });

  it("is continuous on a slab, so it can spin right round", () => {
    expect(dragAngle(170, 100, 448, 2)).toBeGreaterThan(180);
  });

  it("rubber-bands a single print by six degrees and eases it back", () => {
    expect(dragAngle(0, 448, 448, 1)).toBe(RUBBER_DEGREES);
    expect(dragAngle(0, -448, 448, 1)).toBe(-RUBBER_DEGREES);
    expect(inertiaAngle(5, 3000, 448, 1, 1)).toBe(0);
  });

  it("settles a release on the nearest face, a fling carrying it on", () => {
    expect(inertiaAngle(-50, 0, 448, 3, 1)).toBe(0);
    expect(inertiaAngle(-70, 0, 448, 3, 1)).toBe(-120);
    // A quick swipe from rest turns to the next face either way; a slow, short drag falls back.
    expect(inertiaAngle(0, -800, 448, 3, 1)).toBe(-120);
    expect(inertiaAngle(0, 800, 448, 3, 1)).toBe(120);
    expect(inertiaAngle(-30, -100, 448, 3, 1)).toBe(0);
    // The glide is capped: it never flies past more than a face and a bit.
    expect(inertiaAngle(0, 1_000_000, 448, 3, 1)).toBe(120);
    // The same swipe to the right is a different face in RTL: it brings the next one round.
    expect(nearestFace(inertiaAngle(0, 800, 448, 3, -1), 3, -1)).toBe(1);
    expect(nearestFace(inertiaAngle(0, 800, 448, 3, 1), 3, 1)).toBe(2);
  });
});

describe("sheen", () => {
  it("is off at rest and strongest mid-turn", () => {
    expect(sheenOf(0, 3, 1).strength).toBeCloseTo(0);
    expect(sheenOf(-120, 3, 1).strength).toBeCloseTo(0);
    expect(sheenOf(-60, 3, 1).strength).toBeCloseTo(1);
    expect(sheenOf(90, 2, 1).strength).toBeCloseTo(1);
    expect(sheenOf(3, 1, 1).strength).toBe(0);
  });

  it("moves across the face with the turn", () => {
    expect(sheenOf(-30, 3, 1).offset).toBeLessThan(0);
    expect(sheenOf(30, 3, 1).offset).toBeGreaterThan(0);
  });
});

describe("direction", () => {
  it("follows the way the strip index moved, mirrored in RTL", () => {
    expect(directionOf(0, 3, 1)).toBe(1);
    expect(directionOf(4, 1, 1)).toBe(-1);
    expect(directionOf(0, 3, -1)).toBe(-1);
    expect(directionOf(4, 1, -1)).toBe(1);
    expect(directionOf(2, 2, 1)).toBe(1);
  });
});

describe("selectStageProducts", () => {
  it("keeps photographed best sellers in sample popularity order", () => {
    const list = [
      product("low", { popularity: 10 }),
      product("high", { popularity: 99 }),
      product("not-best", { popularity: 100, isBestSeller: false }),
      product("no-photo", { popularity: 98, images: [] }),
      product("mid", { popularity: 50 }),
    ];
    expect(selectStageProducts(list).map((p) => p.slug)).toEqual(["high", "mid", "low"]);
  });

  it("caps the list at twelve", () => {
    const list = Array.from({ length: 30 }, (_, i) => product(`p${i}`, { popularity: i }));
    const picked = selectStageProducts(list);
    expect(picked).toHaveLength(STAGE_LIMIT);
    expect(picked[0]?.slug).toBe("p29");
  });

  it("falls back to the rail with fewer than two products", () => {
    expect(selectStageProducts([product("one")]).length).toBeLessThan(MIN_STAGE_PRODUCTS);
    expect(selectStageProducts([])).toEqual([]);
  });
});

describe("quickAddDecision", () => {
  it("opens the size picker for a sized product", () => {
    expect(quickAddDecision(hoodie(), "sage")).toEqual({ kind: "chooseSize" });
  });

  it("adds a one-size product directly when its colour is decided and available", () => {
    const decision = quickAddDecision(bag(), "cognac");
    expect(decision.kind).toBe("add");
    expect(decision.kind === "add" && decision.variant.id).toBe("vc");
  });

  it("offers nothing for a sold-out colour or product", () => {
    expect(quickAddDecision(bag(), "sage")).toEqual({ kind: "soldOut" });
    const gone = product("gone", {
      variants: [{ id: "v", sku: "v", colorId: "c", size: null, stock: 0 }],
    });
    expect(quickAddDecision(gone, "c")).toEqual({ kind: "soldOut" });
    expect(quickAddDecision(product("draft", { status: "draft" }), "c")).toEqual({
      kind: "soldOut",
    });
  });
});
