import { describe, expect, it } from "vitest";

import { formatMoney, padIndex, sumMoney } from "./format";

describe("formatMoney", () => {
  it("drops cents for whole amounts", () => {
    expect(formatMoney({ amountMinor: 64000, currency: "USD" })).toBe("$640");
  });
  it("keeps cents for fractional amounts", () => {
    expect(formatMoney({ amountMinor: 12345, currency: "USD" })).toBe("$123.45");
  });
});

describe("sumMoney", () => {
  it("sums one currency", () => {
    expect(
      sumMoney(
        [
          { amountMinor: 100, currency: "EUR" },
          { amountMinor: 250, currency: "EUR" },
        ],
        "EUR",
      ),
    ).toEqual({ amountMinor: 350, currency: "EUR" });
  });
  it("throws on mixed currencies", () => {
    expect(() => sumMoney([{ amountMinor: 1, currency: "EUR" }], "USD")).toThrow(/Cannot sum/);
  });
});

describe("padIndex", () => {
  it("zero-pads brand indices", () => {
    expect(padIndex(3)).toBe("03");
    expect(padIndex(12)).toBe("12");
    expect(padIndex(3, "fa")).toBe("۰۳");
  });
});
