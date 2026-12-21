import { describe, expect, it } from "vitest";

import { tilePlacement } from "./look-pins";

describe("tilePlacement", () => {
  it("opens the tile toward the side with more room", () => {
    expect(tilePlacement(30, 34)).toEqual({ side: "end", level: "below" });
    expect(tilePlacement(73, 72)).toEqual({ side: "start", level: "above" });
    expect(tilePlacement(16, 78)).toEqual({ side: "end", level: "above" });
  });

  it("treats the exact middle as the start of the photograph's room", () => {
    expect(tilePlacement(50, 50)).toEqual({ side: "end", level: "below" });
  });
});
