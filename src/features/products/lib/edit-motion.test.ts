import { describe, expect, it } from "vitest";

import { restingTilt, tiltSettled, tiltTarget, visibleFraction } from "./edit-motion";

const box = { left: 100, top: 200, width: 400, height: 500 };

describe("tiltTarget", () => {
  it("is neutral in the middle and +/-1 at the edges", () => {
    expect(tiltTarget(box, 300, 450)).toMatchObject({ x: 0, y: 0, lx: 50, ly: 50, lit: 1 });
    expect(tiltTarget(box, 100, 200)).toMatchObject({ x: -1, y: -1, lx: 0, ly: 0 });
    expect(tiltTarget(box, 500, 700)).toMatchObject({ x: 1, y: 1, lx: 100, ly: 100 });
  });

  it("clamps a pointer outside the box to its edge", () => {
    expect(tiltTarget(box, 9999, -9999)).toMatchObject({ x: 1, y: -1 });
  });

  it("rests when the box has no size", () => {
    expect(tiltTarget({ left: 0, top: 0, width: 0, height: 0 }, 5, 5)).toEqual(restingTilt);
  });
});

describe("tiltSettled", () => {
  it("is settled only when every eased value is at its target", () => {
    expect(tiltSettled(restingTilt, restingTilt)).toBe(true);
    expect(tiltSettled({ ...restingTilt, x: 0.5 }, restingTilt)).toBe(false);
    expect(tiltSettled({ ...restingTilt, lit: 0.2 }, restingTilt)).toBe(false);
    expect(tiltSettled({ ...restingTilt, x: 0.0005, lit: 0.0005 }, restingTilt)).toBe(true);
  });
});

describe("visibleFraction", () => {
  it("measures how much of a box is on screen", () => {
    expect(visibleFraction({ left: 0, top: 100, width: 10, height: 400 }, 900)).toBe(1);
    expect(visibleFraction({ left: 0, top: 800, width: 10, height: 400 }, 900)).toBe(0.25);
    expect(visibleFraction({ left: 0, top: -300, width: 10, height: 400 }, 900)).toBe(0.25);
    expect(visibleFraction({ left: 0, top: 1000, width: 10, height: 400 }, 900)).toBe(0);
    expect(visibleFraction({ left: 0, top: 0, width: 10, height: 0 }, 900)).toBe(0);
  });
});
