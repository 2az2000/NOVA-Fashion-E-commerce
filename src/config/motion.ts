/** GSAP motion tokens — the only source of durations, eases and staggers (MOTION.md §3–4). */
export const motion = {
  duration: {
    instant: 0.15,
    fast: 0.3,
    base: 0.6,
    slow: 1.0,
    cinematic: 1.6,
  },
  ease: {
    out: "expo.out",
    outSoft: "power3.out",
    inOut: "power3.inOut",
    scan: "power2.inOut",
    linear: "none",
  },
  stagger: {
    char: 0.04,
    line: 0.08,
    card: 0.12,
  },
  intro: {
    storageKey: "nova.intro.v1",
    quickTimeScale: 4,
    /** Max seconds the full intro waits for the first rendered 3D frame. */
    sceneWaitFull: 2.5,
    sceneWaitQuick: 0.6,
  },
} as const;

export type IntroMode = "full" | "quick" | "static";
