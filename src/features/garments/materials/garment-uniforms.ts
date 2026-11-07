import * as THREE from "three";

import { scenePalette } from "./palette";

/**
 * Uniforms shared between the fabric material and the wire overlay. Objects are created once
 * and mutated (`.value`) from `useFrame`; materials hold references, so React never needs to
 * recreate a material to animate it.
 */
export interface GarmentUniforms {
  uTime: { value: number };
  /** Drape sway amount (0 = still). */
  uSway: { value: number };
  /** Scan line height in object space; outside the garment bounds = invisible. */
  uScanY: { value: number };
  uScanStrength: { value: number };
  uScanColor: { value: THREE.Color };
  /** Wireframe overlay opacity multiplier. */
  uWire: { value: number };
  /** Inner (back-face) brightness multiplier — keeps hood/cuff interiors a deep void. */
  uInnerShade: { value: number };
}

export function createGarmentUniforms(): GarmentUniforms {
  return {
    uTime: { value: 0 },
    uSway: { value: 1 },
    uScanY: { value: 99 },
    uScanStrength: { value: 0 },
    uScanColor: { value: new THREE.Color(scenePalette.cyan) },
    uWire: { value: 0 },
    uInnerShade: { value: 0.28 },
  };
}

/** GLSL shared by fabric + wire so the overlay matches the deformed surface exactly. */
export const swayChunk = /* glsl */ `
  float nvHem = 1.0 - smoothstep(-1.2, 0.6, position.y);
  float nvPhase = uTime * 1.25 + position.y * 3.1 + position.x * 1.7;
  transformed += objectNormal * sin(nvPhase) * 0.011 * nvHem * uSway;
  transformed.x += sin(uTime * 0.8 + position.y * 2.2) * 0.008 * nvHem * uSway;
  transformed.z += cos(uTime * 0.7 + position.x * 2.0) * 0.006 * nvHem * uSway;
`;
