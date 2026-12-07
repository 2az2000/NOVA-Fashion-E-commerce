import { clamp } from "@/lib/math";

import { footprint, REST } from "./rail";

/**
 * The rail's spring simulation, a direct port of the reference component's physics (one entry per
 * hanger): x slides on a spring towards its resting place, the turn springs between REST and 0,
 * the swing is a pendulum kicked by x's acceleration, and the hang tag is a second, looser pendulum
 * hung from the swing. Neighbours push each other apart, the ends of the rail stop a hanger, and a
 * hanger being dragged (or just let go, for `free` milliseconds) is not pulled home.
 */
export interface RailSim {
  x: number[];
  vx: number[];
  /** Where each hanger wants to be. */
  tx: number[];
  turn: number[];
  vturn: number[];
  /** Where each turn wants to be: 0 for the piece facing you, REST for the others. */
  tturn: number[];
  swing: number[];
  vswing: number[];
  tag: number[];
  vtag: number[];
  /** Index of the hanger under a pointer drag, or -1. */
  drag: number;
  /** Pointer offset inside the dragged hanger. */
  grab: number;
  /** Time until which hangers are left to slide freely after a drag (performance.now() ms). */
  free: number;
  last: number;
  raf: number;
}

export function emptySim(): RailSim {
  return {
    x: [],
    vx: [],
    tx: [],
    turn: [],
    vturn: [],
    tturn: [],
    swing: [],
    vswing: [],
    tag: [],
    vtag: [],
    drag: -1,
    grab: 0,
    free: 0,
    last: 0,
    raf: 0,
  };
}

export interface SimWorld {
  count: number;
  /** Piece height and stage width (px). */
  h: number;
  width: number;
  carousel: boolean;
  sideWidths: number[];
}

const at = (list: number[], i: number, fallback = 0) => list[i] ?? fallback;

/**
 * Advances the simulation by `dt` seconds (two sub-steps). Returns `true` while anything is still
 * moving; when it returns `false` everything has been settled exactly on its target.
 */
export function stepSim(s: RailSim, world: SimWorld, now: number, dt: number): boolean {
  const { count: n, h, width, carousel, sideWidths } = world;
  const sub = 2;
  const sdt = dt / sub;
  for (let k = 0; k < sub; k++) {
    for (let i = 0; i < n; i++) {
      const before = at(s.vx, i);
      if (i !== s.drag) {
        const restoring = now > s.free;
        const stiff = restoring ? 130 : 0;
        const damp = restoring ? 2 * Math.sqrt(130) * 0.86 : 3.2;
        const ax = -stiff * (at(s.x, i) - at(s.tx, i)) - damp * before;
        s.vx[i] = before + ax * sdt;
        s.x[i] = at(s.x, i) + at(s.vx, i) * sdt;
      }
      const accel = (at(s.vx, i) - before) / sdt;
      const ta =
        -150 * (at(s.turn, i, REST) - at(s.tturn, i, REST)) -
        2 * Math.sqrt(150) * 0.78 * at(s.vturn, i);
      s.vturn[i] = at(s.vturn, i) + ta * sdt;
      s.turn[i] = at(s.turn, i, REST) + at(s.vturn, i) * sdt;
      const sa = -24 * at(s.swing, i) - 2.1 * at(s.vswing, i) - clamp(accel, -6000, 6000) * 0.0045;
      s.vswing[i] = at(s.vswing, i) + sa * sdt;
      s.swing[i] = clamp(at(s.swing, i) + at(s.vswing, i) * sdt, -12, 12);
      const tagA =
        -46 * (at(s.tag, i) - at(s.swing, i) * 0.6) - 3.4 * at(s.vtag, i) - at(s.vswing, i) * 0.9;
      s.vtag[i] = at(s.vtag, i) + tagA * sdt;
      s.tag[i] = clamp(at(s.tag, i) + at(s.vtag, i) * sdt, -30, 30);
    }
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < n - 1; i++) {
        const a = at(s.x, i);
        const b = at(s.x, i + 1);
        const minGap =
          (footprint(h, at(s.turn, i, REST), at(sideWidths, i, 0.4)) +
            footprint(h, at(s.turn, i + 1, REST), at(sideWidths, i + 1, 0.4))) /
            2 +
          h * 0.012;
        const overlap = minGap - (b - a);
        if (overlap <= 0) continue;
        if (i === s.drag) s.x[i + 1] = b + overlap;
        else if (i + 1 === s.drag) s.x[i] = a - overlap;
        else {
          s.x[i] = a - overlap / 2;
          s.x[i + 1] = b + overlap / 2;
        }
        const va = at(s.vx, i);
        const vb = at(s.vx, i + 1);
        if (va > vb) {
          const shared = (va + vb) / 2;
          if (i !== s.drag) s.vx[i] = shared;
          if (i + 1 !== s.drag) s.vx[i + 1] = shared;
        }
      }
    }
    if (!carousel && n > 0) {
      const edge = h * 0.06;
      const first = edge + footprint(h, at(s.turn, 0, REST), at(sideWidths, 0, 0.4)) / 2;
      const last =
        width - edge - footprint(h, at(s.turn, n - 1, REST), at(sideWidths, n - 1, 0.4)) / 2;
      if (at(s.x, 0) < first) {
        s.x[0] = first;
        s.vx[0] = Math.abs(at(s.vx, 0)) * 0.3;
      }
      if (at(s.x, n - 1) > last) {
        s.x[n - 1] = last;
        s.vx[n - 1] = -Math.abs(at(s.vx, n - 1)) * 0.3;
      }
    }
  }
  let busy = false;
  for (let i = 0; i < n; i++) {
    if (
      Math.abs(at(s.vx, i)) > 0.4 ||
      (now > s.free && Math.abs(at(s.x, i) - at(s.tx, i)) > 0.25) ||
      Math.abs(at(s.turn, i, REST) - at(s.tturn, i, REST)) > 0.05 ||
      Math.abs(at(s.vturn, i)) > 0.05 ||
      Math.abs(at(s.swing, i)) > 0.02 ||
      Math.abs(at(s.vswing, i)) > 0.05 ||
      Math.abs(at(s.tag, i)) > 0.05 ||
      Math.abs(at(s.vtag, i)) > 0.08
    ) {
      busy = true;
    }
  }
  if (s.drag >= 0 || now < s.free) busy = true;
  if (!busy) {
    for (let i = 0; i < n; i++) {
      if (now > s.free) s.x[i] = at(s.tx, i);
      s.turn[i] = at(s.tturn, i, REST);
      s.vturn[i] = 0;
      s.vx[i] = 0;
      s.swing[i] = 0;
      s.vswing[i] = 0;
      s.tag[i] = 0;
      s.vtag[i] = 0;
    }
  }
  return busy;
}
