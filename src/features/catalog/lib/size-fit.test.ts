import { beforeAll, describe, expect, it } from "vitest";

import { createMockCatalogRepository } from "@/data/repositories/mock-catalog-repository";
import type { Product } from "@/types/catalog";

import {
  chooseSize,
  emptySizePreference,
  fitFor,
  isShoeSize,
  parseSizePreference,
  preferredSizeFor,
} from "./size-fit";

describe("size preference", () => {
  it("sorts a size into clothing or shoes, and choosing it again clears it", () => {
    expect(isShoeSize("42")).toBe(true);
    expect(isShoeSize("M")).toBe(false);
    const m = chooseSize(emptySizePreference, "M");
    expect(m).toEqual({ apparel: "M", shoe: null });
    expect(chooseSize(m, "42")).toEqual({ apparel: "M", shoe: "42" });
    expect(chooseSize(m, "L")).toEqual({ apparel: "L", shoe: null });
    expect(chooseSize(m, "M")).toEqual(emptySizePreference);
  });

  it("never trusts stored data", () => {
    expect(parseSizePreference({ apparel: "M", shoe: "42" })).toEqual({ apparel: "M", shoe: "42" });
    expect(parseSizePreference({ apparel: "42", shoe: "M" })).toEqual(emptySizePreference);
    expect(parseSizePreference({ apparel: "<script>" })).toEqual(emptySizePreference);
    expect(parseSizePreference(null)).toEqual(emptySizePreference);
    expect(parseSizePreference("M")).toEqual(emptySizePreference);
  });
});

describe("fit", () => {
  let trench: Product;
  beforeAll(async () => {
    const products = await createMockCatalogRepository().listProducts("en");
    trench = products.find((p) => p.slug === "n01-drape-trench-coat")!;
  });

  it("answers the saved size for a piece cut in it", () => {
    expect(preferredSizeFor(trench, { apparel: "M", shoe: "42" })).toBe("M");
    expect(fitFor(trench, "camel", { apparel: "M", shoe: null })).toEqual({
      fit: "fits",
      size: "M",
    });
  });

  it("says out when the size exists but has no stock (N-01 is sold out in XL)", () => {
    expect(fitFor(trench, "camel", { apparel: "XL", shoe: null })).toEqual({
      fit: "out",
      size: "XL",
    });
  });

  it("stays quiet when no saved size applies", () => {
    expect(fitFor(trench, "camel", { apparel: null, shoe: "42" })).toEqual({
      fit: "unknown",
      size: null,
    });
    expect(fitFor(trench, "camel", emptySizePreference).fit).toBe("unknown");
  });
});
