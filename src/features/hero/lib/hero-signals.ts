/**
 * The GSAP ↔ R3F bridge (DECISION_LOG D-007).
 *
 * GSAP tweens these plain numbers; scene components read them every frame inside `useFrame`
 * and damp toward them. Nothing here triggers React renders. All values are 0 → 1 unless noted.
 */
export interface HeroSignals {
  /** First frame rendered — the intro may start. */
  ready: boolean;
  light: number;
  architecture: number;
  particles: number;
  portal: number;
  /** Intro camera dolly progress. */
  camera: number;
  garment: number;
  rim: number;
  /** Scan sweep progress (0 = above garment, 1 = below). */
  scan: number;
  wire: number;
  /** Enables idle drift, periodic re-scan and pointer parallax. */
  idle: number;
  /** Hero scroll progress (ScrollTrigger). */
  scroll: number;
  /** Garment hover target (0 / 1). */
  hover: number;
  /** Normalised pointer, −1 → 1. */
  pointer: { x: number; y: number };
  /** Freeze time-based motion (reduced motion / studio renders). */
  frozen: boolean;
}

export const FINAL_STATE = {
  light: 1,
  architecture: 1,
  particles: 1,
  portal: 1,
  camera: 1,
  garment: 1,
  rim: 1,
  scan: 1,
  wire: 0,
  idle: 1,
} as const satisfies Partial<HeroSignals>;

const INITIAL_STATE = {
  light: 0,
  architecture: 0,
  particles: 0,
  portal: 0,
  camera: 0,
  garment: 0,
  rim: 0,
  scan: 0,
  wire: 0,
  idle: 0,
} as const satisfies Partial<HeroSignals>;

export const heroSignals: HeroSignals = {
  ready: false,
  ...INITIAL_STATE,
  scroll: 0,
  hover: 0,
  pointer: { x: 0, y: 0 },
  frozen: false,
};

/** Reset on hero mount (Strict Mode / HMR safe). `final` = composed end state. */
export function resetHeroSignals(final: boolean): void {
  Object.assign(heroSignals, final ? FINAL_STATE : INITIAL_STATE, {
    ready: false,
    scroll: 0,
    hover: 0,
    frozen: false,
  });
  heroSignals.pointer.x = 0;
  heroSignals.pointer.y = 0;
}

export const HERO_READY_EVENT = "nova:hero-ready";
