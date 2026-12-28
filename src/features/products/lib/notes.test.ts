import { describe, expect, it } from "vitest";

import { levelInPile, stepNote, summariseRatings } from "./notes";

describe("summariseRatings", () => {
  it("averages to one decimal and counts every star", () => {
    const summary = summariseRatings([5, 5, 4, 3]);
    expect(summary.average).toBe(4.3);
    expect(summary.count).toBe(4);
    expect(summary.spread.map((row) => row.count)).toEqual([2, 1, 1, 0, 0]);
    expect(summary.spread.reduce((sum, row) => sum + row.share, 0)).toBeCloseTo(1);
  });

  it("has no average without ratings", () => {
    expect(summariseRatings([])).toMatchObject({ average: 0, count: 0 });
  });
});

describe("the pile", () => {
  it("keeps the open note on top, the next beneath it and the last read at the bottom", () => {
    expect([0, 1, 2, 3].map((index) => levelInPile(index, 1, 4))).toEqual([0, 3, 2, 1]);
  });

  it("gives every note a level of its own whichever is open", () => {
    for (let open = 0; open < 5; open += 1) {
      const levels = [0, 1, 2, 3, 4].map((index) => levelInPile(index, open, 5));
      expect(new Set(levels).size).toBe(5);
    }
  });

  it("goes round in both directions", () => {
    expect(stepNote(3, 1, 4)).toBe(0);
    expect(stepNote(0, -1, 4)).toBe(3);
  });
});
