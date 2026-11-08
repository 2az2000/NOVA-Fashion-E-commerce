/** Pure maths and decisions for the hero's WebGL layer (unit-tested, no browser APIs). */

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SceneLayout {
  figure: Box;
  letters: Box[];
  silk: { cx: number; cy: number; rx: number; drop: number; width: number };
}

export interface HeroEnvironment {
  reducedMotion: boolean;
  saveData: boolean;
  /** Logical cores; 0 when the browser does not say. */
  cores: number;
  webgl2: boolean;
}

/** The enhancement only runs where it can run well; everyone else keeps the static hero. */
export function canRunHeroGL(env: HeroEnvironment): boolean {
  if (env.reducedMotion || env.saveData || !env.webgl2) return false;
  return env.cores === 0 || env.cores >= 4;
}

/** Sizes the silk orbit to the viewport: wide on desktop, kept near the figure on phones. */
export function layoutScene(
  viewport: { width: number; height: number },
  figure: Box,
  letters: Box[],
): SceneLayout {
  const { width, height } = viewport;
  return {
    figure,
    letters,
    silk: {
      cx: width / 2,
      cy: height * 0.6,
      rx: Math.min(width * 0.38, height * 0.8),
      drop: height * 0.17,
      width: Math.max(Math.min(height * 0.09, width * 0.11), 34),
    },
  };
}

/** Outer letters sit nearer the camera, and the word parts around the figure on scroll. */
export function letterOffset(
  index: number,
  tiltX: number,
  tiltY: number,
  scroll: number,
  width: number,
  height: number,
): { x: number; y: number } {
  const depth = index === 0 || index === 3 ? 1.35 : 0.8;
  const side = index < 2 ? -1 : 1;
  const outer = index === 0 || index === 3 ? 1.35 : 1;
  return {
    x: -tiltX * 26 * depth + side * scroll * width * 0.13 * outer,
    y: -tiltY * 16 * depth - scroll * height * 0.05 * depth,
  };
}

/** Frame-rate independent smoothing towards a target. */
export function damp(current: number, target: number, rate: number, dt: number): number {
  return target + (current - target) * Math.exp(-rate * dt);
}
