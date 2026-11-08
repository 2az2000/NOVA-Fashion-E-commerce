import { describe, expect, it } from "vitest";

import { canRunHeroGL, damp, layoutScene, letterOffset } from "./hero-scene";

const capable = { reducedMotion: false, saveData: false, cores: 8, webgl2: true };

describe("canRunHeroGL", () => {
  it("runs on capable devices", () => {
    expect(canRunHeroGL(capable)).toBe(true);
    expect(canRunHeroGL({ ...capable, cores: 0 })).toBe(true);
  });

  it("keeps the static hero when motion, data, GPU or cores say so", () => {
    expect(canRunHeroGL({ ...capable, reducedMotion: true })).toBe(false);
    expect(canRunHeroGL({ ...capable, saveData: true })).toBe(false);
    expect(canRunHeroGL({ ...capable, webgl2: false })).toBe(false);
    expect(canRunHeroGL({ ...capable, cores: 2 })).toBe(false);
  });
});

describe("letterOffset", () => {
  it("parts the word around the figure on scroll", () => {
    const left = letterOffset(0, 0, 0, 1, 1000, 800);
    const right = letterOffset(3, 0, 0, 1, 1000, 800);
    expect(left.x).toBeLessThan(0);
    expect(right.x).toBeGreaterThan(0);
    expect(letterOffset(1, 0, 0, 0, 1000, 800)).toEqual({ x: -0, y: -0 });
  });

  it("moves outer letters more than inner ones", () => {
    const outer = letterOffset(0, 1, 0, 0, 1000, 800);
    const inner = letterOffset(1, 1, 0, 0, 1000, 800);
    expect(Math.abs(outer.x)).toBeGreaterThan(Math.abs(inner.x));
  });
});

describe("layoutScene", () => {
  it("keeps the orbit inside the viewport proportions", () => {
    const box = { x: 0, y: 0, width: 10, height: 10 };
    const phone = layoutScene({ width: 390, height: 844 }, box, []);
    const desktop = layoutScene({ width: 1440, height: 900 }, box, []);
    expect(phone.silk.rx).toBeCloseTo(390 * 0.38);
    expect(desktop.silk.rx).toBeCloseTo(Math.min(1440 * 0.38, 900 * 0.8));
    expect(desktop.silk.cx).toBe(720);
  });
});

describe("damp", () => {
  it("approaches the target without overshooting", () => {
    const next = damp(0, 1, 4, 0.1);
    expect(next).toBeGreaterThan(0);
    expect(next).toBeLessThan(1);
    expect(damp(1, 1, 4, 0.1)).toBe(1);
  });
});
