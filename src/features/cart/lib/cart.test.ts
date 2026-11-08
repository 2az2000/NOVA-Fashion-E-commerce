import { beforeAll, describe, expect, it } from "vitest";

import { createMockCatalogRepository } from "@/data/repositories/mock-catalog-repository";
import type { Coupon, Product } from "@/types/catalog";

import { addItem, itemCount, MAX_LINE_QUANTITY, migrateLegacyBag, setItemQuantity } from "./cart";
import { buildQuote, couponDiscount, FREE_SHIPPING_THRESHOLD } from "./quote";

let products: Product[];
const product = (slug: string) => products.find((p) => p.slug === slug)!;
const item = (slug: string, color: string, size: string | null, quantity = 1) => {
  const p = product(slug);
  const v = p.variants.find((x) => x.colorId === color && x.size === size)!;
  return { productId: p.id, variantId: v.id, quantity, addedAt: "" };
};

beforeAll(async () => {
  products = await createMockCatalogRepository().listProducts("en");
});

describe("cart items", () => {
  it("merges the same variant and caps quantities", () => {
    const one = addItem([], { variantId: "var_a", productId: "prd_a" }, 2, "t");
    const two = addItem(one, { variantId: "var_a", productId: "prd_a" }, 20, "t");
    expect(two).toHaveLength(1);
    expect(two[0]?.quantity).toBe(MAX_LINE_QUANTITY);
    expect(setItemQuantity(two, "var_a", 0)).toEqual([]);
    expect(itemCount(addItem(two, { variantId: "var_b", productId: "prd_b" }, 1, "t"))).toBe(10);
  });

  it("migrates milestone-1 bag lines to variant ids", () => {
    const legacy = {
      state: {
        lines: [
          { productId: "prd_n02", colorId: "graphite", sizeId: "M", quantity: 2 },
          { junk: 1 },
        ],
      },
    };
    expect(migrateLegacyBag(legacy)).toEqual([
      expect.objectContaining({
        variantId: "var_n02_graphite_m",
        productId: "prd_n02",
        quantity: 2,
      }),
    ]);
    expect(migrateLegacyBag("nonsense")).toEqual([]);
    // Migrated ids resolve against the catalogue.
    expect(product("n02-monolith-hoodie").variants.some((v) => v.id === "var_n02_graphite_m")).toBe(
      true,
    );
  });
});

describe("quote", () => {
  it("prices from the catalogue and totals lines", () => {
    const quote = buildQuote([item("n02-monolith-hoodie", "void", "M", 2)], products, null);
    expect(quote.lines[0]?.unitPrice.amountMinor).toBe(26000);
    expect(quote.subtotal.amountMinor).toBe(52000);
    expect(quote.itemCount).toBe(2);
    expect(quote.freeShipping.qualifies).toBe(true);
  });

  it("clamps to stock and flags unavailable lines (excluded from totals)", () => {
    const fieldJacket = item("n09-null-field-jacket", "graphite", "M", 5); // stock 2
    const soldOut = item("n28-rib-beanie", "ash", null, 1);
    const quote = buildQuote([fieldJacket, soldOut], products, null);
    expect(quote.lines[0]).toMatchObject({ status: "clamped", quantity: 2, maxQuantity: 2 });
    expect(quote.lines[1]).toMatchObject({ status: "unavailable", quantity: 0 });
    expect(quote.subtotal.amountMinor).toBe(2 * 52000);
  });

  it("reports vanished products as missing", () => {
    const quote = buildQuote(
      [{ productId: "prd_x", variantId: "var_x", quantity: 1, addedAt: "" }],
      products,
      null,
    );
    expect(quote.missing).toEqual(["var_x"]);
    expect(quote.lines).toEqual([]);
  });

  it("applies coupons with thresholds and inactive codes", () => {
    const tee = [item("n05-axis-boxy-tee", "void", "M", 1)]; // $95
    const percent: Coupon = { code: "NOVA10", kind: "percent", value: 10, active: true };
    const fixed: Coupon = {
      code: "SIGNAL25",
      kind: "fixed",
      value: 2500,
      active: true,
      minSubtotal: { amountMinor: 25000, currency: "USD" },
    };
    expect(
      buildQuote(tee, products, { code: "NOVA10", coupon: percent }).discount.amountMinor,
    ).toBe(950);
    const below = buildQuote(tee, products, { code: "SIGNAL25", coupon: fixed });
    expect(below.coupon?.status).toBe("below_minimum");
    expect(below.discount.amountMinor).toBe(0);
    expect(buildQuote(tee, products, { code: "NOPE", coupon: null }).coupon?.status).toBe(
      "invalid",
    );
    expect(
      couponDiscount({ ...percent, active: false }, { amountMinor: 1000, currency: "USD" }).result,
    ).toBe("inactive");
    // A fixed coupon never exceeds the subtotal.
    expect(
      couponDiscount(
        { ...fixed, minSubtotal: undefined, value: 99999 },
        { amountMinor: 500, currency: "USD" },
      ).amount.amountMinor,
    ).toBe(500);
  });

  it("tracks the free-shipping threshold", () => {
    const quote = buildQuote([item("n05-axis-boxy-tee", "void", "M", 1)], products, null);
    expect(quote.freeShipping.remaining.amountMinor).toBe(
      FREE_SHIPPING_THRESHOLD.amountMinor - 9500,
    );
    expect(quote.freeShipping.qualifies).toBe(false);
  });
});
