import type { ColorwayId } from "@/types/commerce";

/**
 * 3D colour palette. Mirrors src/styles/tokens.css (WebGL cannot read CSS variables at
 * shader-compile time, so values are duplicated here deliberately — keep both in sync).
 */
export const scenePalette = {
  void: "#080a0f",
  voidDeep: "#05060a",
  graphite: "#171c27",
  silver: "#bfc8d6",
  cyan: "#6be7f5",
  violet: "#8b6cff",
  text: "#f4f5f7",
} as const;

export interface FabricColorway {
  color: string;
  roughness: number;
  metalness: number;
  sheen: number;
  sheenColor: string;
  sheenRoughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  envMapIntensity: number;
}

export const fabricColorways: Record<ColorwayId, FabricColorway> = {
  void: {
    color: "#0b0d12",
    roughness: 0.74,
    metalness: 0,
    sheen: 1,
    sheenColor: "#6a7486",
    sheenRoughness: 0.42,
    clearcoat: 0.12,
    clearcoatRoughness: 0.55,
    envMapIntensity: 0.9,
  },
  graphite: {
    color: "#262c37",
    roughness: 0.8,
    metalness: 0,
    sheen: 0.8,
    sheenColor: "#8f99aa",
    sheenRoughness: 0.5,
    clearcoat: 0.05,
    clearcoatRoughness: 0.6,
    envMapIntensity: 0.85,
  },
  silver: {
    color: "#b3bcc8",
    roughness: 0.3,
    metalness: 0.88,
    sheen: 0,
    sheenColor: "#000000",
    sheenRoughness: 0.5,
    clearcoat: 0.45,
    clearcoatRoughness: 0.25,
    envMapIntensity: 1.25,
  },
};

export const chromeFinish = {
  color: "#d5dce6",
  roughness: 0.14,
  metalness: 1,
  envMapIntensity: 1.3,
} as const;
