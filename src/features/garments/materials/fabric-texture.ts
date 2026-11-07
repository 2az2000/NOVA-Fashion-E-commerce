import * as THREE from "three";

import { noise3 } from "../geometry/noise";

/**
 * Procedural ripstop normal map (owned asset — see ASSETS.md register). Generated once per
 * session and shared by every fabric material; it lives for the page lifetime (64 KB).
 */
const SIZE = 128;
const GRID = 16; // ripstop reinforcement every 16 px
let cached: THREE.DataTexture | null = null;

function heightAt(x: number, y: number): number {
  const wx = ((x % SIZE) + SIZE) % SIZE;
  const wy = ((y % SIZE) + SIZE) % SIZE;
  // Fine plain weave
  const weave = 0.5 + 0.5 * Math.sin((wx / 2) * Math.PI) * Math.sin((wy / 2) * Math.PI);
  // Ripstop grid: thicker yarn every GRID px
  const gx = Math.min(wx % GRID, GRID - (wx % GRID));
  const gy = Math.min(wy % GRID, GRID - (wy % GRID));
  const rip = Math.max(Math.exp(-gx * gx * 0.6), Math.exp(-gy * gy * 0.6));
  const slub = noise3(wx * 0.11, wy * 0.11, 3.7) * 0.15;
  return weave * 0.4 + rip * 0.45 + slub;
}

export function getFabricNormalTexture(): THREE.DataTexture {
  if (cached) return cached;
  const data = new Uint8Array(SIZE * SIZE * 4);
  const strength = 2.2;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const dx = (heightAt(x + 1, y) - heightAt(x - 1, y)) * strength;
      const dy = (heightAt(x, y + 1) - heightAt(x, y - 1)) * strength;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * SIZE + x) * 4;
      data[i] = ((-dx / len) * 0.5 + 0.5) * 255;
      data[i + 1] = ((-dy / len) * 0.5 + 0.5) * 255;
      data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      data[i + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, SIZE, SIZE, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.NoColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  cached = texture;
  return texture;
}
