import type { GarmentModelId } from "@/types/commerce";

/** Fabric finish drives material response (see materials/fabric-material.ts). */
export type FabricFinish = "shell" | "jersey" | "cire" | "twill";

export interface TopSpec {
  kind: "top";
  /** Hem height (object space, units ≈ metres × 1.1). Lower = longer garment. */
  hemY: number;
  shoulderY: number;
  neckY: number;
  /** Half-width of the body at chest; oversized silhouettes are ≥ 0.78. */
  halfWidth: number;
  /** Half-depth (front ↔ back). */
  halfDepth: number;
  sleeves: "long" | "none";
  /** Vertical drop from shoulder to cuff for long sleeves. */
  sleeveDrop: number;
  collar: "hood" | "funnel";
  zipper: boolean;
  drawcords: boolean;
  /** Vertical spacing of puffer baffles; 0 = none. */
  baffleSpacing: number;
  ribHem: boolean;
  kangarooPocket: boolean;
  /** Sleeveless garments: cut armholes into the torso sides. */
  armholes: boolean;
  /** Tailoring grooves: chest yoke seam, welt pockets, hem drawcord channel. */
  seams: boolean;
  /** Longer back hem (parka tail). */
  tail: number;
  finish: FabricFinish;
}

export interface TrouserSpec {
  kind: "trouser";
  waistY: number;
  hemY: number;
  legRadius: number;
  cargo: boolean;
  finish: FabricFinish;
}

export type GarmentSpec = TopSpec | TrouserSpec;

export const garmentSpecs: Record<GarmentModelId, GarmentSpec> = {
  parka: {
    kind: "top",
    hemY: -1.12,
    shoulderY: 0.48,
    neckY: 0.78,
    halfWidth: 0.68,
    halfDepth: 0.34,
    sleeves: "long",
    sleeveDrop: 1.32,
    collar: "hood",
    zipper: true,
    drawcords: true,
    baffleSpacing: 0,
    ribHem: false,
    kangarooPocket: false,
    armholes: false,
    seams: true,
    tail: 0.07,
    finish: "shell",
  },
  hoodie: {
    kind: "top",
    hemY: -0.8,
    shoulderY: 0.46,
    neckY: 0.76,
    halfWidth: 0.66,
    halfDepth: 0.33,
    sleeves: "long",
    sleeveDrop: 1.22,
    collar: "hood",
    zipper: false,
    drawcords: true,
    baffleSpacing: 0,
    ribHem: true,
    kangarooPocket: true,
    armholes: false,
    seams: false,
    tail: 0,
    finish: "jersey",
  },
  gilet: {
    kind: "top",
    hemY: -0.7,
    shoulderY: 0.44,
    neckY: 0.72,
    halfWidth: 0.6,
    halfDepth: 0.36,
    sleeves: "none",
    sleeveDrop: 0,
    collar: "funnel",
    zipper: true,
    drawcords: false,
    baffleSpacing: 0.16,
    ribHem: false,
    kangarooPocket: false,
    armholes: true,
    seams: false,
    tail: 0.03,
    finish: "cire",
  },
  trouser: {
    kind: "trouser",
    waistY: 0.72,
    hemY: -1.62,
    legRadius: 0.27,
    cargo: true,
    finish: "twill",
  },
};

export interface GarmentSegments {
  around: number;
  height: number;
}
