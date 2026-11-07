import { describe, expect, it } from "vitest";

import {
  addLine,
  cartCount,
  cartSubtotal,
  MAX_LINE_QUANTITY,
  type NewCartLine,
  setLineQuantity,
} from "./cart-logic";

const parka: NewCartLine = {
  productId: "prd_n01",
  slug: "n01-void-shell-parka",
  code: "N-01",
  name: "Void Shell Parka",
  colorId: "void",
  colorName: "Void",
  sizeId: "M",
  unitPrice: { amountMinor: 64000, currency: "USD" },
  image: null,
};

describe("cart logic", () => {
  it("adds a new line with a stable key", () => {
    const lines = addLine([], parka);
    expect(lines).toHaveLength(1);
    expect(lines[0]?.key).toBe("prd_n01:void:M");
    expect(lines[0]?.quantity).toBe(1);
  });

  it("merges the same variant and caps quantity", () => {
    const lines = addLine(addLine([], parka, 5), parka, 10);
    expect(lines).toHaveLength(1);
    expect(lines[0]?.quantity).toBe(MAX_LINE_QUANTITY);
  });

  it("keeps different variants separate", () => {
    const lines = addLine(addLine([], parka), { ...parka, sizeId: "L" });
    expect(lines).toHaveLength(2);
    expect(cartCount(lines)).toBe(2);
  });

  it("removes a line when quantity drops to zero", () => {
    expect(setLineQuantity(addLine([], parka), "prd_n01:void:M", 0)).toEqual([]);
  });

  it("computes the subtotal in minor units", () => {
    const hoodie = {
      ...parka,
      sizeId: "S" as const,
      unitPrice: { amountMinor: 26000, currency: "USD" as const },
    };
    const lines = addLine(addLine([], parka, 2), hoodie);
    expect(cartSubtotal(lines)).toEqual({ amountMinor: 154000, currency: "USD" });
    expect(cartSubtotal([])).toEqual({ amountMinor: 0, currency: "USD" });
  });
});
