import { describe, expect, it } from "vitest";

import { advance, CATCH_LINE, FALL_SECONDS, fallPose, LAND, stepAt } from "./fall";

describe("the falling photograph", () => {
  it("belongs to the lowest step that has risen above the catch line", () => {
    const line = 1000 * CATCH_LINE;
    expect(stepAt([400, 960, 1520, 2080], 1000)).toBe(0);
    expect(stepAt([200, line - 1, 1300, 1900], 1000)).toBe(1);
    expect(stepAt([-1500, -900, -300, 300], 1000)).toBe(3);
    // Before the first mould is even in view it still waits there.
    expect(stepAt([1200, 1800, 2400, 3000], 1000)).toBe(0);
  });

  it("starts and ends every fall flat and still", () => {
    expect(fallPose(0)).toMatchObject({ drop: 0, slide: 0, turn: 0, depth: 0 });
    const end = fallPose(1);
    expect(end.drop).toBeCloseTo(1, 9);
    expect(end.slide).toBe(1);
    expect(end.turn).toBe(1);
    for (const value of [fallPose(0).pitch, fallPose(0).roll, end.pitch, end.roll, end.depth])
      expect(value).toBeCloseTo(0, 9);
  });

  it("speeds up on the way down, meets the step, and hops only a little", () => {
    const early = fallPose(0.3).drop - fallPose(0.2).drop;
    const late = fallPose(0.7).drop - fallPose(0.6).drop;
    expect(late).toBeGreaterThan(early * 2);
    expect(fallPose(LAND).drop).toBeCloseTo(1, 9);
    for (let f = LAND; f <= 1; f += 0.01) {
      expect(fallPose(f).drop).toBeGreaterThan(0.94);
      expect(fallPose(f).drop).toBeLessThanOrEqual(1);
    }
  });

  it("moves without jumps", () => {
    let last = fallPose(0);
    for (let f = 0.01; f <= 1.0001; f += 0.01) {
      const pose = fallPose(Math.min(1, f));
      expect(Math.abs(pose.drop - last.drop)).toBeLessThan(0.04);
      expect(Math.abs(pose.turn - last.turn)).toBeLessThan(0.03);
      expect(Math.abs(pose.pitch - last.pitch)).toBeLessThan(1.5);
      expect(Math.abs(pose.roll - last.roll)).toBeLessThan(1.5);
      last = pose;
    }
  });

  it("takes its time for one step, tumbles faster for several, and can turn back", () => {
    const run = (from: number, to: number) => {
      let place = from;
      let seconds = 0;
      while (place !== to && seconds < 20) {
        place = advance(place, to, 1 / 60);
        seconds += 1 / 60;
      }
      return seconds;
    };
    expect(run(0, 1)).toBeCloseTo(FALL_SECONDS, 1);
    expect(run(0, 3)).toBeLessThan(FALL_SECONDS * 2);
    expect(advance(0.5, 0, 0.1)).toBeLessThan(0.5);
    expect(advance(0.01, 0, 1)).toBe(0);
    expect(advance(2, 2, 0.1)).toBe(2);
  });
});
