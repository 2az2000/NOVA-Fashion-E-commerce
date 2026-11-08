import { describe, expect, it } from "vitest";

import { approach, computeStageLayout } from "./stage-layout";

describe("computeStageLayout", () => {
  it("places the garment centre-right on landscape screens", () => {
    const layout = computeStageLayout(1440 / 900);
    expect(layout.portrait).toBe(false);
    // Garment centre lands between 55% and 72% of the viewport width.
    const screenX = 0.5 + layout.stageX / (2 * layout.halfWidth);
    expect(screenX).toBeGreaterThan(0.55);
    expect(screenX).toBeLessThan(0.72);
  });

  it("mirrors the garment to centre-left in RTL (portrait stays centred)", () => {
    const ltr = computeStageLayout(1440 / 900);
    const rtl = computeStageLayout(1440 / 900, { mirrored: true });
    expect(rtl.stageX).toBeCloseTo(-ltr.stageX);
    expect(rtl.distance).toBe(ltr.distance);
    expect(computeStageLayout(390 / 844, { mirrored: true }).stageX).toBe(0);
  });

  it("centres the garment high on portrait screens", () => {
    const layout = computeStageLayout(390 / 844);
    expect(layout.portrait).toBe(true);
    expect(layout.stageX).toBe(0);
    expect(layout.stageY).toBeGreaterThan(0);
  });

  it("always returns a finite camera distance", () => {
    for (const aspect of [0.3, 0.5, 1, 2.4, Number.NaN, 0]) {
      expect(Number.isFinite(computeStageLayout(aspect).distance)).toBe(true);
    }
  });
});

describe("approach", () => {
  it("snaps when frozen and converges otherwise", () => {
    expect(approach(0, 1, 3, 0.016, true)).toBe(1);
    const next = approach(0, 1, 3, 0.016, false);
    expect(next).toBeGreaterThan(0);
    expect(next).toBeLessThan(1);
  });
});
