import { clamp } from "@/lib/math";

/**
 * The falling photograph as a piece of paper (MOTION.md "The Falling Photograph", D-054): springs that
 * give it weight, a bend that runs through a row of narrow strips, and the light on a glossy surface.
 * Pure maths; the hook `use-falling-photo.ts` moves the numbers into styles.
 */

// --- springs -------------------------------------------------------------------------------------

export interface Spring {
  value: number;
  speed: number;
  /** Stiffness as an angular frequency (1/s): higher answers sooner. */
  rate: number;
  /** 1 comes to rest without passing its goal; below 1 it swings past and dies away. */
  damping: number;
}

export const spring = (rate: number, damping: number, value = 0): Spring => ({
  value,
  speed: 0,
  rate,
  damping,
});

/** Fixed step of the simulation, so the motion is the same at 60, 90 and 144 Hz. */
const STEP = 1 / 240;

export function pull(s: Spring, goal: number, dt: number): void {
  let left = dt;
  while (left > 1e-9) {
    const h = Math.min(STEP, left);
    s.speed += (s.rate * s.rate * (goal - s.value) - 2 * s.damping * s.rate * s.speed) * h;
    s.value += s.speed * h;
    left -= h;
  }
}

export const resting = (s: Spring, goal: number, near: number): boolean =>
  Math.abs(s.value - goal) < near && Math.abs(s.speed) < near * 12;

// --- the bend ------------------------------------------------------------------------------------

/** Narrow vertical strips the paper is made of. */
export const STRIPS = 12;

export interface StripPose {
  /** px from the flat position. */
  x: number;
  z: number;
  /** Degrees round the vertical axis, in the middle of the strip and at its two edges. */
  angle: number;
  start: number;
  end: number;
}

/** Whole-pixel edges of the strips, so neighbouring strips meet without a seam. */
export const stripEdges = (width: number): number[] =>
  Array.from({ length: STRIPS + 1 }, (_, i) => Math.round((width * i) / STRIPS));

/**
 * The strips of a sheet bent by `bend` degrees from edge to edge (an even curl) and `wave` degrees of
 * S-shape. The sheet keeps its length and its middle stays where it was.
 */
export function bendStrips(width: number, bend: number, wave: number): StripPose[] {
  const length = width / STRIPS;
  const angleAt = (i: number) => {
    const u = i / STRIPS - 0.5;
    return bend * u + wave * (6 * u * u - 0.5);
  };
  const poses: StripPose[] = [];
  let x = 0;
  let z = 0;
  for (let i = 0; i < STRIPS; i += 1) {
    const angle = angleAt(i + 0.5);
    const a = (angle * Math.PI) / 180;
    const dx = Math.cos(a) * length;
    const dz = -Math.sin(a) * length;
    poses.push({ x: x + dx / 2, z: z + dz / 2, angle, start: angleAt(i), end: angleAt(i + 1) });
    x += dx;
    z += dz;
  }
  const middleX = x / 2;
  const middleZ = poses.reduce((sum, pose) => sum + pose.z, 0) / STRIPS;
  return poses.map((pose, i) => ({
    x: pose.x - middleX - ((i + 0.5) * length - width / 2),
    z: pose.z - middleZ,
    angle: pose.angle,
    start: pose.start,
    end: pose.end,
  }));
}

// --- the light -----------------------------------------------------------------------------------

/** One soft window light, up and to the left in front of the page. */
const LIGHT = normal([-0.42, -0.5, 0.76]);
/** Halfway between the light and the viewer: where a glossy sheet shines. */
const SHINE = normal([LIGHT[0], LIGHT[1], LIGHT[2] + 1]);
const GLOSS = 26;

type Vector = readonly [number, number, number];

function normal([x, y, z]: Vector): Vector {
  const size = Math.hypot(x, y, z);
  return [x / size, y / size, z / size];
}

const flatShine = SHINE[2] ** GLOSS;

/**
 * Shade and shine (0..1) of a surface turned `yaw` and tipped `pitch` degrees. Both are zero when it
 * lies flat, so a resting photograph shows its true colours.
 */
export function lightOn(yaw: number, pitch: number): { shade: number; shine: number } {
  const a = (yaw * Math.PI) / 180;
  const b = (pitch * Math.PI) / 180;
  const depth = Math.cos(a);
  let n: Vector = [Math.sin(a), -Math.sin(b) * depth, Math.cos(b) * depth];
  // The side that is seen is the one facing the viewer.
  if (n[2] < 0) n = [-n[0], -n[1], -n[2]];
  const lit = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
  const mirror = Math.max(0, n[0] * SHINE[0] + n[1] * SHINE[1] + n[2] * SHINE[2]) ** GLOSS;
  return {
    shade: clamp((LIGHT[2] - lit) * 0.34, 0, 0.32),
    shine: clamp((mirror - flatShine) * 0.55, 0, 0.42),
  };
}
