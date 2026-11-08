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
    const parka = bySlug("n01-drape-trench-coat");
    const soldOutSize = findVariant(parka, "camel", "XL")!;
    expect(soldOutSize.stock).toBe(0);
    expect(isVariantAvailable(parka, soldOutSize)).toBe(false);
    expect(sizeOptions(parka, "camel").find((o) => o.size === "XL")?.available).toBe(false);
    expect(
      isVariantAvailable({ ...parka, status: "archived" }, findVariant(parka, "camel", "M")!),
    ).toBe(false);
  });

  it("classifies sold out, low stock and in stock", () => {
    expect(getProductAvailability(bySlug("n29-drawstring-pouch"))).toBe("sold_out");
    expect(getProductAvailability(bySlug("n04-long-down-puffer"))).toBe("low_stock");
    expect(getProductAvailability(bySlug("n07-garment-dyed-hoodie"))).toBe("in_stock");
  });

  it("defaults to an available colour", () => {
    const beanie = bySlug("n29-drawstring-pouch");
    expect(defaultColorId(beanie)).toBe("ecru"); // nothing available → first colour
    const hoodie = bySlug("n07-garment-dyed-hoodie");
    expect(defaultColorId(hoodie, "blush")).toBe("blush");
    expect(defaultColorId(hoodie, "unknown")).toBe("sage");
  });

  it("offers quick add only for an unambiguous, available variant", () => {
    expect(getQuickAddVariant(bySlug("n07-garment-dyed-hoodie"), "sage")).toBeNull(); // needs a size
    const tote = bySlug("n26-top-handle-bag");
    expect(getQuickAddVariant(tote, "black")?.sku).toBe("N26-BLK-OS");
    expect(getQuickAddVariant(tote, undefined)).toBeNull(); // two colours, none chosen
    expect(getQuickAddVariant(bySlug("n29-drawstring-pouch"), "ecru")).toBeNull(); // sold out
    expect(getQuickAddVariant(bySlug("n23-patent-lace-up-boot"), "black")).toBeNull(); // sizes
  });

  it("computes discounts", () => {
    expect(discountPercent(bySlug("n18-washed-stack-jean"))).toBe(18);
    expect(discountPercent(bySlug("n01-drape-trench-coat"))).toBeNull();
  });
});

describe("badges", () => {
  it("caps at two, sold out first, never sold out + low stock", () => {
    for (const product of products) {
      const kinds = getProductBadges(product).map((badge) => badge.kind);
      expect(kinds.length).toBeLessThanOrEqual(2);
      expect(kinds.includes("soldOut") && kinds.includes("lowStock")).toBe(false);
    }
    expect(getProductBadges(bySlug("n29-drawstring-pouch"))[0]).toEqual({ kind: "soldOut" });
    expect(getProductBadges(bySlug("n18-washed-stack-jean"))).toEqual([
      { kind: "sale", percent: 18 },
      { kind: "new" },
    ]);
  });
});

describe("gallery", () => {
  it("shows the selected colour first, then colour-agnostic images", () => {
    const hoodie = bySlug("n07-garment-dyed-hoodie");
    const gallery = galleryImages(hoodie, "blush");
    expect(gallery[0]?.colorId).toBe("blush");
    expect(gallery.every((image) => !image.colorId || image.colorId === "blush")).toBe(true);
    const tee = galleryImages(bySlug("n14-pigment-dyed-tee"), "rust");
    expect(tee[0]?.colorId).toBeUndefined();
  });

  it("card images are the front view plus the next photograph", () => {
    const { primary, secondary } = cardImages(bySlug("n07-garment-dyed-hoodie"), "sage");
    expect(primary?.type).toBe("front");
    expect(secondary?.type).toBe("detail");
    expect(primary?.colorId).toBe("sage");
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
    expect(search("garment")[0]?.slug).toBe("n07-garment-dyed-hoodie");
    expect(search("n-03")[0]?.slug).toBe("n03-denim-chore-jacket");
    expect(search("N03")[0]?.slug).toBe("n03-denim-chore-jacket");
    expect(search("هودی").every((p) => p.category === "hoodies")).toBe(true);
    expect(search("هودی")).toHaveLength(4);
    expect(search("tee").every((p) => p.category === "tshirts")).toBe(true);
  });

  it("requires every token and returns nothing for nonsense", () => {
    const results = search("sand hoodie");
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((p) => p.colors.some((c) => c.id === "sand"))).toBe(true);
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
    const result = run({ categories: ["hoodies", "pants"], colors: ["black"] });
    expect(result.items.every((p) => ["hoodies", "pants"].includes(p.category))).toBe(true);
    expect(result.items.every((p) => p.colors.some((c) => c.id === "black"))).toBe(true);
  });

  it("size means available in that size; in-stock hides sold-out products", () => {
    const xl = run({ sizes: ["XL"], categories: ["jackets"] }).items;
    expect(xl.some((p) => p.slug === "n04-long-down-puffer")).toBe(false); // XL all zero
    expect(run({ inStock: true }).items.some((p) => p.slug === "n29-drawstring-pouch")).toBe(false);
    expect(
      run({}).items.length + run({ page: 2 }).items.length + run({ page: 3 }).items.length,
    ).toBe(31);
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
    expect(run({ q: "trench" }).sort).toBe("relevance");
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
