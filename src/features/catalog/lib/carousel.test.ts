import { describe, expect, it } from "vitest";

import { cardPose, inertiaTarget, nearestIndex, rubberBand, stepTarget } from "./carousel";

describe("cardPose", () => {
  it("leaves the front card flat, centred and fully visible", () => {
    const pose = cardPose(0);
    expect(pose.x).toBeCloseTo(0);
    expect(pose.z).toBeCloseTo(0);
    expect(pose.r).toBeCloseTo(0);
    expect(pose.fog).toBe(0);
    expect(pose.alpha).toBe(1);
  });

  it("mirrors either side of the front", () => {
    const before = cardPose(-1.6);
    const after = cardPose(1.6);
    expect(before.x).toBeCloseTo(-after.x);
    expect(before.r).toBeCloseTo(-after.r);
    expect(before.z).toBeCloseTo(after.z);
    expect(before.fog).toBeCloseTo(after.fog);
    expect(before.sheen).toBeCloseTo(after.sheen);
  });

  it("keeps the light streak for cards in motion, not at rest", () => {
    expect(cardPose(0).sheen).toBe(0);
    expect(cardPose(0.7).sheen).toBeGreaterThan(0);
  });

  it("turns each side towards the centre and pushes it back", () => {
    expect(cardPose(1).x).toBeGreaterThan(0);
    expect(cardPose(1).r).toBeLessThan(0);
    expect(cardPose(-1).r).toBeGreaterThan(0);
    expect(cardPose(1).z).toBeLessThan(0);
  });

  it("moves smoothly and keeps spreading outwards", () => {
    const xs = [0, 0.5, 1, 2, 3].map((rel) => cardPose(rel).x);
    expect([...xs].sort((a, b) => a - b)).toEqual(xs);
    expect(cardPose(0.5).r).toBeCloseTo(cardPose(1).r / 2);
  });

  it("fades distant cards out so a long row stays cheap", () => {
    expect(cardPose(2).alpha).toBe(1);
    expect(cardPose(3.6).alpha).toBeGreaterThan(0);
    expect(cardPose(3.6).alpha).toBeLessThan(1);
    expect(cardPose(4.2).alpha).toBe(0);
    expect(cardPose(40).alpha).toBe(0);
    expect(cardPose(2.4).fog).toBe(1);
  });
});

describe("targets", () => {
  it("never runs past either end", () => {
    expect(nearestIndex(-3, 6)).toBe(0);
    expect(nearestIndex(9, 6)).toBe(5);
    expect(nearestIndex(2.4, 6)).toBe(2);
    expect(stepTarget(0, -1, 6)).toBe(0);
    expect(stepTarget(5, 1, 6)).toBe(5);
    expect(stepTarget(2.2, 1, 6)).toBe(3);
  });

  it("settles a flick on a whole card, clamped", () => {
    expect(Number.isInteger(inertiaTarget(1.3, 2.1, 6))).toBe(true);
    expect(inertiaTarget(0.2, 0, 6)).toBe(0);
    expect(inertiaTarget(0, 500, 20)).toBe(Math.round(9 * 0.3));
    expect(inertiaTarget(4.6, 500, 6)).toBe(5);
    expect(inertiaTarget(0.4, -500, 6)).toBe(0);
  });

  it("lets a drag stretch past the ends only a little", () => {
    expect(rubberBand(-2, 6)).toBeCloseTo(-0.35);
    expect(rubberBand(9, 6)).toBeCloseTo(5.35);
    expect(rubberBand(2.5, 6)).toBe(2.5);
  });
});
