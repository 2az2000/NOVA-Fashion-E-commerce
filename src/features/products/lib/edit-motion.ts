import { clamp } from "@/lib/math";

/**
 * Pure maths for The Edit's two quiet effects (MOTION.md "The Edit"): the lead photograph's depth
 * tilt and its staged arrival. The component only moves these numbers into CSS variables.
 */

/** How long the arrival takes in full: photograph, then the cards (see `edit-plate` / `edit-rise`). */
export const ARRIVAL_MS = 1900;

/** The longest the arrival waits for a still-loading photograph before starting anyway. */
export const PHOTO_WAIT_MS = 1200;

/** Share of the photograph that must be on screen to start the arrival. */
export const ARRIVAL_THRESHOLD = 0.25;

export interface TiltTarget {
  /** Pointer position over the photograph, -1 (start/top edge) to 1 (end/bottom edge). */
  x: number;
  y: number;
  /** Pointer position as a percentage of the photograph; places the soft sheen. */
  lx: number;
  ly: number;
  /** 1 while the pointer is over the photograph, 0 at rest; scales the sheen. */
  lit: number;
}

export const restingTilt: TiltTarget = { x: 0, y: 0, lx: 50, ly: 50, lit: 0 };

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Where the pointer is on the photograph. Out-of-box pointers clamp to the edge. */
export function tiltTarget(box: Box, clientX: number, clientY: number): TiltTarget {
  if (box.width <= 0 || box.height <= 0) return restingTilt;
  const fx = clamp((clientX - box.left) / box.width, 0, 1);
  const fy = clamp((clientY - box.top) / box.height, 0, 1);
  return { x: fx * 2 - 1, y: fy * 2 - 1, lx: fx * 100, ly: fy * 100, lit: 1 };
}

/** Whether every eased value is within a hair of its target (the loop can sleep). */
export function tiltSettled(current: TiltTarget, target: TiltTarget): boolean {
  return (
    Math.abs(current.x - target.x) < 0.002 &&
    Math.abs(current.y - target.y) < 0.002 &&
    Math.abs(current.lx - target.lx) < 0.1 &&
    Math.abs(current.ly - target.ly) < 0.1 &&
    Math.abs(current.lit - target.lit) < 0.002
  );
}

/** How much of the box is inside the viewport (0 to 1). */
export function visibleFraction(box: Box, viewportHeight: number): number {
  if (box.height <= 0) return 0;
  const visible = Math.min(box.top + box.height, viewportHeight) - Math.max(box.top, 0);
  return clamp(visible / box.height, 0, 1);
}
