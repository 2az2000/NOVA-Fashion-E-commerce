import { describe, expect, it } from "vitest";

import { type DeviceProfile, resolveQualityTier, stepDownTier } from "./quality";

const desktop: DeviceProfile = {
  width: 1440,
  coarsePointer: false,
  cores: 8,
  memoryGb: 8,
  saveData: false,
  webgl2: true,
};

describe("resolveQualityTier", () => {
  it("gives capable wide desktops the high tier", () => {
    expect(resolveQualityTier(desktop)).toBe("high");
  });
  it("falls back to the static poster without WebGL 2 or with Save-Data", () => {
    expect(resolveQualityTier({ ...desktop, webgl2: false })).toBe("static");
    expect(resolveQualityTier({ ...desktop, saveData: true })).toBe("static");
  });
  it("uses the low tier for phones and weak devices", () => {
    expect(resolveQualityTier({ ...desktop, width: 390, coarsePointer: true })).toBe("low");
    expect(resolveQualityTier({ ...desktop, cores: 4 })).toBe("low");
    expect(resolveQualityTier({ ...desktop, memoryGb: 4 })).toBe("low");
  });
  it("uses the medium tier for tablets and narrower desktops", () => {
    expect(resolveQualityTier({ ...desktop, width: 1024, coarsePointer: true })).toBe("medium");
    expect(resolveQualityTier({ ...desktop, width: 1180 })).toBe("medium");
  });
  it("treats unknown hardware hints optimistically", () => {
    expect(resolveQualityTier({ ...desktop, cores: undefined, memoryGb: undefined })).toBe("high");
  });
});

describe("stepDownTier", () => {
  it("degrades one step and stops at static", () => {
    expect(stepDownTier("high")).toBe("medium");
    expect(stepDownTier("low")).toBe("static");
    expect(stepDownTier("static")).toBe("static");
  });
});
