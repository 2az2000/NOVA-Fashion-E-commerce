import { describe, expect, it } from "vitest";

import type { Product, ProductImage } from "@/types/catalog";
import type { MediaImageData } from "@/types/media";

import {
  buildEdit,
  EDIT_LIMIT,
  type EditSpec,
  editDateRange,
  formatEditRange,
  labelRoles,
  placeEditCards,
  selectEditPieces,
} from "./edit";

const image = (id: string, type: ProductImage["type"] = "front"): ProductImage => ({
  id,
  type,
  url: `/p/${id}.jpg`,
  alt: id,
  source: "licensed",
  license: "Pexels",
  sortOrder: 0,
  isPrimary: type === "front",
});

function product(slug: string, overrides: Partial<Product> = {}): Product {
  return {
    id: `id-${slug}`,
    slug,
    code: "N-00",
    name: slug.toUpperCase(),
    description: "",
    category: "jackets",
    collectionIds: ["autumn"],
    status: "active",
    featured: false,
    isNew: true,
    isBestSeller: false,
    popularity: 1,
    price: { amountMinor: 10000, currency: "USD" },
    materials: [],
    careInstructions: [],
    colors: [{ id: "c", name: "C", hex: "#000000" }],
    sizes: [],
    images: [image(slug)],
    variants: [{ id: `v-${slug}`, sku: slug, colorId: "c", size: null, stock: 10 }],
    tags: [],
    seo: { title: "", description: "", keywords: [] },
    createdAt: "2026-10-01T09:00:00.000Z",
    updatedAt: "2026-11-01T09:00:00.000Z",
    ...overrides,
  };
}

const soldOut = (slug: string, overrides: Partial<Product> = {}) =>
  product(slug, {
    variants: [{ id: `v-${slug}`, sku: slug, colorId: "c", size: null, stock: 0 }],
    ...overrides,
  });

const specs: EditSpec[] = [
  { productSlug: "trouser", role: "piece" },
  { productSlug: "coat", role: "styled" },
  { productSlug: "loafer", role: "styled" },
  { productSlug: "clutch", role: "complete" },
];

const base = (): Product[] => [
  product("trouser", { createdAt: "2026-10-18T09:00:00.000Z" }),
  product("coat", { createdAt: "2026-10-20T09:00:00.000Z" }),
  product("loafer", { createdAt: "2026-10-22T09:00:00.000Z" }),
  product("clutch", { createdAt: "2026-10-15T09:00:00.000Z", collectionIds: ["leather"] }),
];

const slugs = (picks: { product: Product }[]) => picks.map((pick) => pick.product.slug);

describe("selectEditPieces", () => {
  it("uses the editor's pieces in order when they all qualify", () => {
    const picks = selectEditPieces(specs, base());
    expect(slugs(picks)).toEqual(["trouser", "coat", "loafer", "clutch"]);
    expect(picks.map((pick) => pick.role)).toEqual(["piece", "styled", "styled", "complete"]);
  });

  it("keeps a sold-out lead: the photograph depends on it", () => {
    const products = base().map((p) => (p.slug === "trouser" ? soldOut("trouser") : p));
    expect(slugs(selectEditPieces(specs, products))[0]).toBe("trouser");
  });

  it("replaces a sold-out partner with the newest in-stock piece of the same collection", () => {
    const products = [
      ...base().map((p) => (p.slug === "coat" ? soldOut("coat") : p)),
      product("older", { createdAt: "2026-09-01T09:00:00.000Z" }),
      product("newer", { createdAt: "2026-10-30T09:00:00.000Z" }),
      product("other-collection", { createdAt: "2026-11-02T09:00:00.000Z", collectionIds: ["x"] }),
    ];
    const picks = selectEditPieces(specs, products);
    expect(slugs(picks)).toEqual(["trouser", "newer", "loafer", "clutch"]);
    expect(picks[1]?.role).toBe("styled");
  });

  it("replaces an unphotographed partner too", () => {
    const products = [
      ...base().map((p) => (p.slug === "loafer" ? product("loafer", { images: [] }) : p)),
      product("extra", { createdAt: "2026-10-25T09:00:00.000Z" }),
    ];
    expect(slugs(selectEditPieces(specs, products))).toContain("extra");
    expect(slugs(selectEditPieces(specs, products))).not.toContain("loafer");
  });

  it("never uses a piece twice and never takes another slot's editor pick as a stand-in", () => {
    const products = [
      ...base().map((p) => (p.slug === "coat" ? soldOut("coat") : p)),
      // Only candidate in the coat's collection is the loafer, which is already the editor's pick.
    ];
    const picks = selectEditPieces(specs, products);
    expect(slugs(picks)).toEqual(["trouser", "loafer", "clutch"]);
    expect(new Set(slugs(picks)).size).toBe(picks.length);
  });

  it("drops a lead that is not photographed instead of replacing it", () => {
    const products = base().map((p) =>
      p.slug === "trouser" ? product("trouser", { images: [] }) : p,
    );
    expect(slugs(selectEditPieces(specs, products))).toEqual(["coat", "loafer", "clutch"]);
  });

  it("ignores editor pieces missing from the catalogue", () => {
    const products = base().filter((p) => p.slug !== "coat");
    expect(slugs(selectEditPieces(specs, products))).toEqual(["trouser", "loafer", "clutch"]);
  });

  it("never exceeds four, however many new products exist", () => {
    const many = Array.from({ length: 30 }, (_, i) => product(`n${i}`));
    const picks = selectEditPieces(
      [...specs, { productSlug: "n1", role: "styled" }, { productSlug: "n2", role: "styled" }],
      [...base(), ...many],
    );
    expect(picks).toHaveLength(EDIT_LIMIT);
  });
});

describe("placement and labels", () => {
  it("places four cards in pairs, three with the lead centred on its rail, two as a pair", () => {
    expect(placeEditCards(4)).toEqual(["start-top", "start-bottom", "end-top", "end-bottom"]);
    expect(placeEditCards(3)).toEqual(["start-both", "end-top", "end-bottom"]);
    expect(placeEditCards(2)).toEqual(["start-both", "end-both"]);
  });

  it("labels the lead, then 'styled with', and the last partner 'complete the look'", () => {
    expect(labelRoles(4, true)).toEqual(["piece", "styled", "styled", "complete"]);
    expect(labelRoles(3, true)).toEqual(["piece", "styled", "complete"]);
    expect(labelRoles(2, true)).toEqual(["piece", "styled"]);
    expect(labelRoles(3, false)).toEqual(["styled", "styled", "complete"]);
  });
});

describe("dates", () => {
  const products = base();

  it("spans the oldest and newest piece shown", () => {
    expect(editDateRange(products)).toEqual({
      from: "2026-10-15T09:00:00.000Z",
      to: "2026-10-22T09:00:00.000Z",
    });
    expect(editDateRange([])).toBeNull();
  });

  it("formats a range in the reader's locale, a single day as one date", () => {
    const range = formatEditRange(
      { from: "2026-10-15T09:00:00.000Z", to: "2026-10-22T09:00:00.000Z" },
      "en-US",
    );
    expect(range.replace(/\s/g, " ")).toBe("October 15 – 22, 2026");
    expect(
      formatEditRange(
        { from: "2026-10-15T09:00:00.000Z", to: "2026-10-15T20:00:00.000Z" },
        "en-US",
      ),
    ).toBe("October 15, 2026");
  });

  it("uses the Persian calendar and digits for fa-IR", () => {
    const range = formatEditRange(
      { from: "2026-10-15T09:00:00.000Z", to: "2026-10-22T09:00:00.000Z" },
      "fa-IR",
    );
    expect(range).toMatch(/[۰-۹]/);
    expect(range).toContain("۱۴۰۵");
  });
});

describe("buildEdit", () => {
  const look: MediaImageData = {
    url: "/look-04.jpg",
    alt: "A black shirt and ivory trousers",
    source: "licensed",
    license: "Pexels",
  };
  const input = (products: Product[], lookImage: MediaImageData | null = look) => ({
    specs,
    statement: "Start with the ivory trouser.",
    products,
    look: lookImage ?? undefined,
  });

  it("leads with the look photograph and keeps all four cards", () => {
    const edit = buildEdit(input(base()));
    expect(edit?.lead).toEqual({ image: look, subject: "TROUSER" });
    expect(edit?.pieces.map((p) => [p.product.slug, p.role, p.placement])).toEqual([
      ["trouser", "piece", "start-top"],
      ["coat", "styled", "start-bottom"],
      ["loafer", "styled", "end-top"],
      ["clutch", "complete", "end-bottom"],
    ]);
    expect(edit?.dateRange.from).toBe("2026-10-15T09:00:00.000Z");
  });

  it("falls back to the lead piece's own photograph when there is no look", () => {
    const edit = buildEdit(input(base(), null));
    expect(edit?.lead.image.url).toBe("/p/trouser.jpg");
    expect(edit?.lead.subject).toBeUndefined();
    expect(edit?.pieces.map((p) => p.product.slug)).toEqual(["coat", "loafer", "clutch"]);
    expect(edit?.pieces.map((p) => p.role)).toEqual(["styled", "styled", "complete"]);
    // The trouser is still shown, so its date still counts.
    expect(edit?.dateRange.from).toBe("2026-10-15T09:00:00.000Z");
  });

  it("returns null with fewer than two resolvable pieces", () => {
    expect(buildEdit(input([product("trouser")]))).toBeNull();
    expect(buildEdit(input([]))).toBeNull();
  });

  it("works with two pieces", () => {
    const edit = buildEdit(input(base().filter((p) => ["trouser", "loafer"].includes(p.slug))));
    expect(edit?.pieces.map((p) => p.placement)).toEqual(["start-both", "end-both"]);
    expect(edit?.pieces.map((p) => p.role)).toEqual(["piece", "styled"]);
  });

  it("collapses a single date when every piece arrived the same day", () => {
    const same = base().map((p) => ({ ...p, createdAt: "2026-10-20T09:00:00.000Z" }));
    const edit = buildEdit(input(same));
    expect(edit?.dateRange.from).toBe(edit?.dateRange.to);
  });
});
