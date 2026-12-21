import { describe, expect, it } from "vitest";

import { toneCss, toneFor } from "./tone";

describe("toneFor", () => {
  it("gives near-black colours a cool, light blue-grey ground", () => {
    const tone = toneFor("#16140f");
    expect(tone.hue).toBe(222);
    expect(tone.lightness).toBeGreaterThan(70);
  });

  it("keeps the hue of a coloured swatch and lifts it to a pastel", () => {
    const sage = toneFor("#3f6450"); // forest green
    expect(sage.hue).toBeGreaterThan(130);
    expect(sage.hue).toBeLessThan(160);
    expect(sage.lightness).toBe(72);
    const cognac = toneFor("#8f4f28");
    expect(cognac.hue).toBeGreaterThan(15);
    expect(cognac.hue).toBeLessThan(35);
    expect(cognac.saturation).toBeGreaterThan(sage.saturation);
  });

  it("uses a warm neutral for greys and whites", () => {
    expect(toneFor("#f4f2ee")).toEqual(toneFor("#8d8f8a"));
    expect(toneFor("#f4f2ee").hue).toBe(38);
  });

  it("falls back to the warm neutral for a malformed value", () => {
    expect(toneFor("nope")).toEqual(toneFor("#f4f2ee"));
  });

  it("formats a CSS colour", () => {
    expect(toneCss("#16140f")).toBe("hsl(222 32% 78%)");
  });
});
