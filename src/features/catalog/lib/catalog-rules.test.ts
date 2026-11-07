import { beforeAll, describe, expect, it } from "vitest";

import { createMockCatalogRepository } from "@/data/repositories/mock-catalog-repository";
import type { Collection, Product } from "@/types/catalog";

import {
  defaultColorId,
  discountPercent,
  findVariant,
  getProductAvailability,
  getQuickAddVariant,
  isVariantAvailable,
  sizeOptions,
} from "./availability";
import { getProductBadges } from "./badges";
import { queryProducts } from "./filter";
import { cardImages, galleryImages } from "./gallery";
import { emptyQuery, parseCatalogQuery, serializeCatalogQuery, toggleFacet } from "./query";
import { normalizeSearchText, tokenize } from "./search";

let products: Product[];
let collections: Collection[];
const bySlug = (slug: string) => products.find((p) => p.slug === slug)!;

beforeAll(async () => {
  const repo = createMockCatalogRepository();
  products = await repo.listProducts("en");
  collections = await repo.listCollections("en");
});

describe("availability", () => {
  it("is variant-level: stock > 0 and product active", () => {
    const parka = bySlug("n01-void-shell-parka");
    const soldOutSize = findVariant(parka, "silver", "XL")!;
    expect(soldOutSize.stock).toBe(0);
    expect(isVariantAvailable(parka, soldOutSize)).toBe(false);
    expect(sizeOptions(parka, "silver").find((o) => o.size === "XL")?.available).toBe(false);
    expect(
      isVariantAvailable({ ...parka, status: "archived" }, findVariant(parka, "void", "M")!),
    ).toBe(false);
  });

  it("classifies sold out, low stock and in stock", () => {
    expect(getProductAvailability(bySlug("n28-rib-beanie"))).toBe("sold_out");
    expect(getProductAvailability(bySlug("n09-null-field-jacket"))).toBe("low_stock");
    expect(getProductAvailability(bySlug("n02-monolith-hoodie"))).toBe("in_stock");
  });

  it("defaults to an available colour", () => {
    const beanie = bySlug("n28-rib-beanie");
    expect(defaultColorId(beanie)).toBe("ash"); // nothing available → first colour
    const parka = bySlug("n01-void-shell-parka");
    expect(defaultColorId(parka, "graphite")).toBe("graphite");
    expect(defaultColorId(parka, "unknown")).toBe("void");
  });

  it("offers quick add only for an unambiguous, available variant", () => {
    expect(getQuickAddVariant(bySlug("n02-monolith-hoodie"), "void")).toBeNull(); // needs a size
    const tote = bySlug("n21-field-tote");
    expect(getQuickAddVariant(tote, "bone")?.sku).toBe("N21-BON-OS");
    expect(getQuickAddVariant(tote, undefined)).toBeNull(); // two colours, none chosen
    expect(getQuickAddVariant(bySlug("n28-rib-beanie"), "ash")).toBeNull(); // sold out
    expect(getQuickAddVariant(bySlug("n23-vault-high-boot"), "void")).toBeNull(); // sizes
  });

  it("computes discounts", () => {
    expect(discountPercent(bySlug("n22-vector-rain-shell"))).toBe(18);
    expect(discountPercent(bySlug("n01-void-shell-parka"))).toBeNull();
  });
});

describe("badges", () => {
  it("caps at two, sold out first, never sold out + low stock", () => {
    for (const product of products) {
      const kinds = getProductBadges(product).map((badge) => badge.kind);
      expect(kinds.length).toBeLessThanOrEqual(2);
      expect(kinds.includes("soldOut") && kinds.includes("lowStock")).toBe(false);
    }
    expect(getProductBadges(bySlug("n28-rib-beanie"))[0]).toEqual({ kind: "soldOut" });
    expect(getProductBadges(bySlug("n22-vector-rain-shell"))).toEqual([
      { kind: "sale", percent: 18 },
      { kind: "new" },
    ]);
  });
});

describe("gallery", () => {
  it("shows the selected colour first, then colour-agnostic images", () => {
    const parka = bySlug("n01-void-shell-parka");
    const gallery = galleryImages(parka, "graphite");
    expect(gallery[0]?.colorId).toBe("graphite");
    expect(gallery.every((image) => !image.colorId || image.colorId === "graphite")).toBe(true);
    expect(gallery.some((image) => image.type === "lifestyle")).toBe(true);
  });

  it("card images are front + back, never editorial", () => {
    const { primary, secondary } = cardImages(bySlug("n02-monolith-hoodie"), "silver");
    expect(primary?.type).toBe("front");
    expect(secondary?.type).toBe("back");
    expect(primary?.colorId).toBe("silver");
  });
});

describe("URL query", () => {
  it("parses, sanitises and round-trips", () => {
    const query = parseCatalogQuery({
      category: "hoodies,kimonos",
      size: "m,l",
      color: "VOID",
      min: "500",
      max: "100",
      stock: "1",
      sort: "price-asc",
      q: "  monolith  ",
      page: "2",
      evil: "<script>",
    });
    expect(query).toMatchObject({
      categories: ["hoodies"],
      sizes: ["M", "L"],
      colors: ["void"],
      minPrice: 100,
      maxPrice: 500,
      inStock: true,
      sort: "price-asc",
      q: "monolith",
      page: 2,
    });
    expect(
      parseCatalogQuery(
        Object.fromEntries(new URLSearchParams(serializeCatalogQuery(query).slice(1))),
      ),
    ).toEqual(query);
  });

  it("falls back on garbage and omits path facets", () => {
    expect(parseCatalogQuery({ sort: "random", page: "-3", min: "abc", size: "<b>" })).toEqual(
      emptyQuery,
    );
    expect(serializeCatalogQuery({ ...emptyQuery, categories: ["shoes"] }, ["categories"])).toBe(
      "",
    );
  });

  it("toggling a facet resets to page 1", () => {
    const next = toggleFacet({ ...emptyQuery, page: 3 }, "sizes", "M");
    expect(next.sizes).toEqual(["M"]);
    expect(next.page).toBe(1);
    expect(toggleFacet(next, "sizes", "M").sizes).toEqual([]);
  });
});

describe("search", () => {
  it("normalises Persian/Arabic forms, digits, ZWNJ and hyphens", () => {
    expect(normalizeSearchText("تی‌شرت")).toBe("تیشرت");
    expect(normalizeSearchText("كيف ۰۱")).toBe("کیف 01");
    expect(normalizeSearchText("T-Shirt")).toBe("tshirt");
    expect(tokenize("  Hoodie   hoodie ")).toEqual(["hoodie"]);
  });

  const search = (q: string) =>
    queryProducts(products, { ...emptyQuery, q }, { collections }).items;

  it("finds by name prefix, code, category vocabulary in both languages", () => {
    expect(search("monol")[0]?.slug).toBe("n02-monolith-hoodie");
    expect(search("n-03")[0]?.slug).toBe("n03-orbit-cargo-trouser");
    expect(search("N03")[0]?.slug).toBe("n03-orbit-cargo-trouser");
    expect(search("هودی").every((p) => p.category === "hoodies")).toBe(true);
    expect(search("هودی")).toHaveLength(5);
    expect(search("tee").every((p) => p.category === "tshirts")).toBe(true);
  });

  it("requires every token and returns nothing for nonsense", () => {
    const results = search("graphite hoodie");
    expect(results.every((p) => p.colors.some((c) => c.id === "graphite"))).toBe(true);
    // Hoodies outrank products that only mention "hoodie" in their description.
    const firstOther = results.findIndex((p) => p.category !== "hoodies");
    const lastHoodie = results.map((p) => p.category).lastIndexOf("hoodies");
    expect(firstOther === -1 || lastHoodie < firstOther).toBe(true);
    expect(search("zzzzqx")).toEqual([]);
  });
});

describe("filters, facets, sort, pagination", () => {
  const run = (query: Partial<typeof emptyQuery>) =>
    queryProducts(products, { ...emptyQuery, ...query }, { collections });

  it("combines filters (AND across facets, OR within one)", () => {
    const result = run({ categories: ["hoodies", "pants"], colors: ["void"] });
    expect(result.items.every((p) => ["hoodies", "pants"].includes(p.category))).toBe(true);
    expect(result.items.every((p) => p.colors.some((c) => c.id === "void"))).toBe(true);
  });

  it("size means available in that size; in-stock hides sold-out products", () => {
    const xl = run({ sizes: ["XL"], categories: ["jackets"] }).items;
    expect(xl.some((p) => p.slug === "n09-null-field-jacket")).toBe(false); // XL all zero
    expect(run({ inStock: true }).items.some((p) => p.slug === "n28-rib-beanie")).toBe(false);
    expect(
      run({}).items.length + run({ page: 2 }).items.length + run({ page: 3 }).items.length,
    ).toBe(30);
  });

  it("filters by price (major units) and collection slug", () => {
    expect(run({ maxPrice: 100 }).items.every((p) => p.price.amountMinor <= 10000)).toBe(true);
    const essentials = run({ collections: ["essentials"] }).items;
    expect(essentials.length).toBeGreaterThan(0);
    expect(essentials.every((p) => p.collectionIds.includes("col_essentials"))).toBe(true);
  });

  it("sorts by price and newest; relevance while searching", () => {
    const asc = run({ sort: "price-asc", page: 1 }).items.map((p) => p.price.amountMinor);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    const newest = run({ sort: "newest" }).items.map((p) => p.createdAt);
    expect(newest).toEqual([...newest].sort().reverse());
    expect(run({ q: "parka" }).sort).toBe("relevance");
  });

  it("counts each facet against the other filters", () => {
    const { facets } = run({ categories: ["hoodies"] });
    // Category counts ignore the category filter itself…
    expect(facets.categories.find((f) => f.value === "pants")?.count).toBe(5);
    // …but colours reflect it.
    expect(facets.colors.reduce((sum, c) => sum + c.count, 0)).toBe(
      products.filter((p) => p.category === "hoodies").reduce((sum, p) => sum + p.colors.length, 0),
    );
  });

  it("clamps the page and reports page count", () => {
    const result = run({ page: 99 });
    expect(result.pageCount).toBe(3);
    expect(result.page).toBe(3);
  });
});
