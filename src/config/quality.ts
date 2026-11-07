/**
 * 3D quality tiers (docs/3D_PIPELINE.md §4). Pure module — no Three.js imports — so the
 * resolver can run (and be unit tested) before the 3D chunk is loaded.
 */
export type QualityTier = "high" | "medium" | "low" | "static";
export type RenderTier = Exclude<QualityTier, "static">;

export interface QualitySettings {
  dpr: [min: number, max: number];
  antialias: boolean;
  particles: number;
  monoliths: number;
  envResolution: number;
  garmentSegments: { around: number; height: number };
  parallax: boolean;
}

export const qualitySettings: Record<RenderTier, QualitySettings> = {
  high: {
    dpr: [1, 1.75],
    antialias: true,
    particles: 2400,
    monoliths: 18,
    envResolution: 256,
    garmentSegments: { around: 128, height: 112 },
    parallax: true,
  },
  medium: {
    dpr: [1, 1.5],
    antialias: true,
    particles: 1200,
    monoliths: 12,
    envResolution: 128,
    garmentSegments: { around: 96, height: 84 },
    parallax: true,
  },
  low: {
    dpr: [1, 1.25],
    antialias: false,
    particles: 500,
    monoliths: 6,
    envResolution: 64,
    garmentSegments: { around: 64, height: 56 },
    parallax: false,
  },
};

export interface DeviceProfile {
  width: number;
  coarsePointer: boolean;
  /** navigator.hardwareConcurrency — undefined when the browser hides it. */
  cores: number | undefined;
  /** navigator.deviceMemory (GB) — Chromium only. */
  memoryGb: number | undefined;
  saveData: boolean;
  webgl2: boolean;
}

export function resolveQualityTier(profile: DeviceProfile): QualityTier {
  if (!profile.webgl2 || profile.saveData) return "static";

  const lowCores = profile.cores !== undefined && profile.cores <= 4;
  const lowMemory = profile.memoryGb !== undefined && profile.memoryGb <= 4;
  if ((profile.coarsePointer && profile.width < 768) || lowCores || lowMemory) return "low";

  const strongCpu = (profile.cores ?? 8) >= 8;
  if (profile.width >= 1280 && !profile.coarsePointer && strongCpu) return "high";

  return "medium";
}

const ORDER: QualityTier[] = ["high", "medium", "low", "static"];

/** One tier lower (used by PerformanceMonitor fallback). `static` is terminal. */
export function stepDownTier(tier: QualityTier): QualityTier {
  const next = ORDER[ORDER.indexOf(tier) + 1];
  return next ?? "static";
}
