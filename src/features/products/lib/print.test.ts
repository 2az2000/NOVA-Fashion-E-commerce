import { describe, expect, it } from "vitest";

import { bendStrips, lightOn, pull, resting, spring, stripEdges, STRIPS } from "./print";

describe("the paper of the falling photograph", () => {
  const run = (rate: number, damping: number, hz: number, seconds: number) => {
    const s = spring(rate, damping);
    let most = 0;
    for (let i = 0; i < seconds * hz; i += 1) {
      pull(s, 1, 1 / hz);
      most = Math.max(most, s.value);
    }
    return { s, most };
  };

  it("springs come to rest; only the loose ones swing past", () => {
    const firm = run(20, 1, 60, 2);
    expect(resting(firm.s, 1, 0.001)).toBe(true);
    expect(firm.most).toBeLessThan(1.001);
    expect(run(12, 0.35, 60, 1).most).toBeGreaterThan(1.1);
  });

  it("moves the same on slow and fast screens", () => {
    expect(run(12, 0.4, 60, 0.3).s.value).toBeCloseTo(run(12, 0.4, 144, 0.3).s.value, 1);
  });

  it("a flat sheet is exactly flat", () => {
    for (const pose of bendStrips(340, 0, 0)) {
      expect(pose.x).toBeCloseTo(0, 9);
      expect(pose.z).toBeCloseTo(0, 9);
      expect(pose.angle).toBeCloseTo(0, 9);
    }
  });

  it("a bent sheet keeps its strips joined and its middle in place", () => {
    const width = 340;
    const length = width / STRIPS;
    const poses = bendStrips(width, 60, 12);
    const end = (i: number, side: 1 | -1) => {
      const a = (poses[i]!.angle * Math.PI) / 180;
      return [
        (i + 0.5) * length + poses[i]!.x + (side * Math.cos(a) * length) / 2,
        poses[i]!.z - (side * Math.sin(a) * length) / 2,
      ];
    };
    for (let i = 1; i < STRIPS; i += 1) {
      expect(end(i, -1)[0]).toBeCloseTo(end(i - 1, 1)[0]!, 6);
      expect(end(i, -1)[1]).toBeCloseTo(end(i - 1, 1)[1]!, 6);
    }
    expect(poses.reduce((sum, pose) => sum + pose.z, 0)).toBeCloseTo(0, 6);
  });

  it("hands the light on from strip to strip without a step", () => {
    const poses = bendStrips(340, 60, 12);
    for (let i = 1; i < STRIPS; i += 1) expect(poses[i]!.start).toBeCloseTo(poses[i - 1]!.end, 9);
  });

  it("cuts the sheet on whole pixels", () => {
    const edges = stripEdges(347);
    expect(edges).toHaveLength(STRIPS + 1);
    expect([edges[0], edges.at(-1)]).toEqual([0, 347]);
    expect(edges.every(Number.isInteger)).toBe(true);
  });

  it("leaves a resting photograph untouched, on both of its sides", () => {
    for (const yaw of [0, 180, 360, 540]) {
      const { shade, shine } = lightOn(yaw, 0);
      expect(shade).toBeCloseTo(0, 6);
      expect(shine).toBeCloseTo(0, 6);
    }
    expect(lightOn(70, 0).shade).toBeGreaterThan(0.1);
    expect(lightOn(-15, 15).shine).toBeGreaterThan(0.05);
  });
});
