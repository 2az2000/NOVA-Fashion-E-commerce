import { describe, expect, it } from "vitest";

import { categoryLinkQuery, clampActive, isCategoryCurrent, plateState } from "./index-view";
import { emptyQuery } from "./query";

describe("plateState", () => {
  it("puts the focused line's print on show, earlier ones past and later ones next", () => {
    expect([0, 1, 2, 3].map((i) => plateState(i, 2))).toEqual(["past", "past", "on", "next"]);
  });
});

describe("clampActive", () => {
  it("keeps the focus inside the list", () => {
    expect(clampActive(-3, 12)).toBe(0);
    expect(clampActive(40, 12)).toBe(11);
    expect(clampActive(4.9, 12)).toBe(4);
    expect(clampActive(5, 0)).toBe(0);
  });
});

describe("category links", () => {
  const query = { ...emptyQuery, sizes: ["M"], sort: "price-asc" as const, page: 3 };

  it("select one category, back on page one, keeping other filters and the sort", () => {
    const next = categoryLinkQuery(query, "shoes");
    expect(next.categories).toEqual(["shoes"]);
    expect(next.page).toBe(1);
    expect(next.sizes).toEqual(["M"]);
    expect(next.sort).toBe("price-asc");
  });

  it("'all' clears the categories", () => {
    expect(categoryLinkQuery({ ...query, categories: ["shoes"] }, null).categories).toEqual([]);
  });

  it("is current only for the sole selected category", () => {
    expect(isCategoryCurrent(query, null)).toBe(true);
    expect(isCategoryCurrent({ ...query, categories: ["shoes"] }, "shoes")).toBe(true);
    expect(isCategoryCurrent({ ...query, categories: ["shoes"] }, null)).toBe(false);
    expect(isCategoryCurrent({ ...query, categories: ["shoes", "pants"] }, "shoes")).toBe(false);
  });
});
