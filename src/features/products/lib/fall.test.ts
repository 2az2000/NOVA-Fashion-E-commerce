import { describe, expect, it } from "vitest";

import { fallPose, follow, MANNERS, mannerOf, placeAt, settleOn } from "./fall";

describe("the falling photograph", () => {
  const steps = [400, 900, 1400, 1900];
  const scrolled = (y: number) =>
    placeAt(
      steps.map((middle) => middle - y),
      900,
    );

  it("rests on the first step until the page moves, and on the last one at the end", () => {
    expect(scrolled(0)).toBe(0);
    expect(scrolled(1450)).toBe(3);
    expect(scrolled(5000)).toBe(3);
  });

  it("moves with the scroll: down only, rests on each step, and is there when the step is read", () => {
    let last = 0;
    for (let y = 0; y < 1600; y += 10) {
      const place = scrolled(y);
      expect(place).toBeGreaterThanOrEqual(last);
      expect(place - last).toBeLessThan(0.05);
      last = place;
    }
    for (const k of [1, 2, 3]) expect(scrolled(steps[k]! - 450)).toBe(k);
  });

  it("waits for a long gap between two steps instead of leaving early", () => {
    expect(placeAt([-100, 1000, 1500, 2000], 800)).toBe(0);
    expect(placeAt([-700, 400, 900, 1400], 800)).toBe(1);
  });

  it("never moves against the hand after settling", () => {
    // Settled forward to 1 while the scroll is at 0.6: more scrolling down does not pull it back.
    expect(follow(1, 0.65, 1)).toBe(1);
    expect(follow(1, 1.2, 1)).toBe(1.2);
    expect(follow(1, 0.55, -1)).toBe(0.55);
    expect(follow(0, 0.4, -1)).toBe(0);
  });

  it("finishes the fall it was on when the scrolling stops", () => {
    expect([settleOn(1.1, 1), settleOn(1.3, 1), settleOn(1.9, 1)]).toEqual([1, 2, 2]);
    expect([settleOn(1.9, -1), settleOn(1.7, -1), settleOn(1.1, -1)]).toEqual([2, 1, 1]);
    expect([settleOn(2, 1), settleOn(2, -1)]).toEqual([2, 2]);
  });

  it("falls in a different manner on each flight", () => {
    expect([0, 1, 2].map(mannerOf)).toEqual(["flip", "somersault", "spiral"]);
    const middle = MANNERS.map((manner) => fallPose(0.4, manner));
    expect(new Set(middle.map((pose) => JSON.stringify(pose))).size).toBe(3);
  });

  it.each(MANNERS)("%s starts and ends flat, showing the other side, without jumps", (manner) => {
    const start = fallPose(0, manner);
    const end = fallPose(1, manner);
    for (const value of Object.values(start)) expect(value).toBeCloseTo(0, 9);
    expect(end.drop).toBeCloseTo(1, 9);
    expect(end.slide).toBeCloseTo(1, 9);
    for (const value of [end.sway, end.depth, end.roll, end.bend, end.wave])
      expect(value).toBeCloseTo(0, 9);
    // An odd number of half turns brings the other side to the front.
    expect(Math.abs(Math.round((end.turnX + end.turnY) / 180)) % 2).toBe(1);
    let last = start;
    for (let i = 1; i <= 100; i += 1) {
      const pose = fallPose(i / 100, manner);
      expect(Math.abs(pose.drop - last.drop)).toBeLessThan(0.04);
      expect(Math.abs(pose.turnY - last.turnY)).toBeLessThan(10.5);
      expect(Math.abs(pose.turnX - last.turnX)).toBeLessThan(10.5);
      last = pose;
    }
  });
});
