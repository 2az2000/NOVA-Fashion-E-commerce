import * as THREE from "three";

/**
 * Parametric surface helpers for procedural garments.
 *
 * Winding convention (verified in surface.test.ts): for a grid where `u` runs around the body
 * and `v` runs upward/along, triangles (a, c, b) produce normals = dv × du, i.e. outward.
 */

export type SurfaceFn = (u: number, v: number, out: THREE.Vector3) => void;

export interface GridOptions {
  segU: number;
  segV: number;
  /** World-unit extent of the surface along u / v so the fabric texture tiles at constant density. */
  uvScale: [number, number];
  /** When true, `u = 0` and `u = 1` coincide: seam normals are averaged to hide the seam. */
  closedU: boolean;
  /** Return true to cut the quad centred at (u, v) — e.g. armholes. */
  skip?: (u: number, v: number) => boolean;
}

export function gridSurface(fn: SurfaceFn, opts: GridOptions): THREE.BufferGeometry {
  const { segU, segV, uvScale, closedU, skip } = opts;
  const cols = segU + 1;
  const count = cols * (segV + 1);
  const positions = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);
  const p = new THREE.Vector3();

  let pi = 0;
  let ui = 0;
  for (let y = 0; y <= segV; y++) {
    const v = y / segV;
    for (let x = 0; x <= segU; x++) {
      const u = x / segU;
      fn(u, v, p);
      positions[pi++] = p.x;
      positions[pi++] = p.y;
      positions[pi++] = p.z;
      uvs[ui++] = u * uvScale[0];
      uvs[ui++] = v * uvScale[1];
    }
  }

  const indices: number[] = [];
  for (let y = 0; y < segV; y++) {
    for (let x = 0; x < segU; x++) {
      if (skip?.((x + 0.5) / segU, (y + 0.5) / segV)) continue;
      const a = y * cols + x;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();
  if (closedU) weldSeamNormals(geometry, cols, segV + 1);
  return geometry;
}

function weldSeamNormals(geometry: THREE.BufferGeometry, cols: number, rows: number) {
  const normal = geometry.getAttribute("normal") as THREE.BufferAttribute;
  const n = new THREE.Vector3();
  for (let y = 0; y < rows; y++) {
    const first = y * cols;
    const last = first + cols - 1;
    n.set(
      normal.getX(first) + normal.getX(last),
      normal.getY(first) + normal.getY(last),
      normal.getZ(first) + normal.getZ(last),
    ).normalize();
    normal.setXYZ(first, n.x, n.y, n.z);
    normal.setXYZ(last, n.x, n.y, n.z);
  }
  normal.needsUpdate = true;
}

export interface TubeOptions {
  segAround: number;
  segAlong: number;
  /** Radius at `t` (0 = start, 1 = end) and around-angle `a` (radians). */
  radius: (t: number, a: number) => number;
  /** Optional extra offset along the radial direction (folds). */
  displace?: (t: number, a: number, point: THREE.Vector3) => number;
  uvScale: [number, number];
}

/**
 * Open tube along a curve with variable radius. Uses Frenet frames (B = T × N) and
 * `dir = N·cos(a) − B·sin(a)` so that grid winding yields outward normals for any curve,
 * including mirrored ones.
 */
export function tubeAlongCurve(curve: THREE.Curve<THREE.Vector3>, opts: TubeOptions) {
  const { segAround, segAlong, radius, displace } = opts;
  const frames = curve.computeFrenetFrames(segAlong, false);
  const center = new THREE.Vector3();
  const dir = new THREE.Vector3();

  return gridSurface(
    (u, v, out) => {
      const i = Math.round(v * segAlong);
      const a = u * Math.PI * 2;
      curve.getPointAt(v, center);
      const N = frames.normals[i]!;
      const B = frames.binormals[i]!;
      dir.copy(N).multiplyScalar(Math.cos(a)).addScaledVector(B, -Math.sin(a));
      let r = radius(v, a);
      if (displace) r += displace(v, a, center);
      out.copy(center).addScaledVector(dir, r);
    },
    { segU: segAround, segV: segAlong, uvScale: opts.uvScale, closedU: true },
  );
}
