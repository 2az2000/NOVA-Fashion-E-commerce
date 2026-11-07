import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import type { GarmentSegments, TopSpec } from "../specs";

import { fbm3, smoothstep } from "./noise";
import { gridSurface, tubeAlongCurve } from "./surface";

/*
 * Procedural oversized top: torso + drop-shoulder sleeves + hood/funnel collar (+ baffles,
 * rib band, pocket panel, drawcords). Fabric parts merge into ONE geometry; hardware (zip,
 * pull, aglets) into a second one for the chrome material. Object space: Y up, faces +Z.
 */

// Art-direction constants (named so tuning is explicit — CODING_STANDARDS §8).
const SUPERELLIPSE_N = 2.6; // >2 = boxier cross-section
const A_LINE_FLARE = 0.08; // extra half-width at the hem
const HEM_FOLD_DEPTH = 0.05;
const CHEST_FOLD_DEPTH = 0.006;
const NOISE_FOLD_DEPTH = 0.018;
const NECK_RX = 0.18;
const NECK_RZ = 0.16;
const YOKE_SHARE = 0.2; // portion of torso rows used by the shoulder yoke
const SHOULDER_CORNER = 0.07; // rounded shoulder rise before the slope takes over
const SLEEVE_TOP_RADIUS = 0.19;
const SLEEVE_CUFF_RADIUS = 0.14;
const SEAM_DEPTH = 0.007;
const SEAM_WIDTH = 0.011;

export interface TopGeometry {
  fabric: THREE.BufferGeometry;
  hardware: THREE.BufferGeometry | null;
  bounds: THREE.Box3;
}

type Surface = (u: number, v: number, out: THREE.Vector3) => void;

const signedPow = (value: number, exp: number) => Math.sign(value) * Math.abs(value) ** exp;

/** Torso cross-section point at angle θ (θ = π/2 is the front, +Z). */
function superellipse(theta: number, halfW: number, halfD: number, out: THREE.Vector3) {
  const e = 2 / SUPERELLIPSE_N;
  out.x = halfW * signedPow(Math.cos(theta), e);
  out.z = halfD * signedPow(Math.sin(theta), e);
  return out;
}

/** Shoulder width where the yoke begins (also where drop-shoulder sleeves attach). */
const shoulderHalfWidth = (spec: TopSpec) => spec.halfWidth + 0.02;

/** Gaussian groove profile across a line at signed distance d. */
const groove = (d: number) => Math.exp(-((d / SEAM_WIDTH) ** 2));

/** Distance from (px, py) to segment a→b in a 2D (arc-length, height) space. */
function segmentDistance(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}

/** Tailoring grooves for the shell parka: chest yoke seam, welt pockets, hem channel. */
function seamDepth(spec: TopSpec, theta: number, y: number) {
  const front = Math.sin(theta); // 1 at front centre, −1 at back
  const arc = (theta - Math.PI / 2) * spec.halfWidth; // ≈ arc length from the front centre
  let depth = groove(y - (spec.shoulderY - 0.24)) * (Math.abs(front) > 0.35 ? 1 : 0);
  depth += groove(y - (spec.hemY + 0.07));
  if (front > 0.2) {
    for (const side of [-1, 1]) {
      const cx = side * 0.42;
      depth += groove(segmentDistance(arc, y, cx - side * 0.07, -0.52, cx + side * 0.03, -0.3));
    }
  }
  return SEAM_DEPTH * Math.min(1, depth);
}

/** Elliptical armhole cut in (u, v) space at both sides of the torso. */
function armholeMask(u: number, v: number) {
  const theta = u * Math.PI * 2;
  const side = Math.min(Math.abs(theta), Math.abs(theta - Math.PI), Math.abs(theta - Math.PI * 2));
  const vc = 1 - YOKE_SHARE - 0.05;
  return (side / 0.42) ** 2 + ((v - vc) / 0.14) ** 2 < 1;
}

export function createTorsoSurface(spec: TopSpec): Surface {
  const bodyHeight = spec.shoulderY - spec.hemY;
  const rise = spec.neckY - spec.shoulderY;
  const slope = Math.max(0, rise - SHOULDER_CORNER);
  const cornerNorm = 1 - Math.exp(-1 / 0.09);
  const radial = new THREE.Vector3();

  return (u, v, out) => {
    const theta = u * Math.PI * 2;

    if (v <= 1 - YOKE_SHARE) {
      // Body: hem (t = 0) → shoulder line (t = 1). Oversized A-line.
      const t = v / (1 - YOKE_SHARE);
      const halfW =
        THREE.MathUtils.lerp(spec.halfWidth + A_LINE_FLARE, shoulderHalfWidth(spec), t ** 1.4) +
        0.012 * Math.sin(t * Math.PI);
      let halfD = spec.halfDepth + 0.08 * (1 - t) ** 2 - 0.02 * smoothstep(0.6, 1, t);

      let baffle = 0;
      if (spec.baffleSpacing > 0) {
        // Puffer baffles: pinched seams every `baffleSpacing`.
        const phase = ((t * bodyHeight) / spec.baffleSpacing) * Math.PI;
        baffle = 0.045 * Math.abs(Math.sin(phase)) ** 0.5 - 0.022;
        halfD += baffle * 0.3;
      }

      superellipse(theta, halfW + baffle, halfD + baffle * 0.6, out);
      out.y = spec.hemY + t * bodyHeight;

      // Hem: longer back (tail) and a slight wave.
      const hemFactor = (1 - t) ** 4;
      const back = Math.max(0, -Math.sin(theta));
      out.y += hemFactor * (-spec.tail * back + 0.02 * Math.sin(theta * 3 + 1.3));

      // Folds: soft large drape + finer vertical folds, both strongest at the hem.
      const hem = (1 - t) ** 1.6;
      const n = fbm3(out.x * 1.3, out.y * 0.9, out.z * 1.3);
      let fold =
        HEM_FOLD_DEPTH *
          hem *
          (0.55 * Math.sin(theta * 4 + 0.4 + n * 1.5) + 0.25 * Math.sin(theta * 9 + 1.7 + t)) +
        CHEST_FOLD_DEPTH * Math.sin(theta * 11 + t * 4);
      fold += NOISE_FOLD_DEPTH * fbm3(out.x * 2.6, out.y * 1.8, out.z * 2.6) * (0.35 + 0.65 * hem);

      if (spec.seams) fold -= seamDepth(spec, theta, out.y);
      if (spec.zipper) {
        // Zip placket groove at the front centre.
        const d = (theta - Math.PI / 2) / 0.045;
        fold -= 0.01 * Math.exp(-d * d);
      }
      if (spec.kangarooPocket) {
        // Raised kangaroo pocket panel on the lower front.
        const across = smoothstep(0.17, 0.13, Math.abs(theta - Math.PI / 2) / Math.PI);
        const vertical = smoothstep(0.14, 0.18, t) * smoothstep(0.46, 0.42, t);
        fold += 0.018 * across * vertical;
      }

      radial.set(out.x / (halfW * halfW), 0, out.z / (halfD * halfD)).normalize();
      out.addScaledVector(radial, fold);
      return;
    }

    // Yoke: rounded shoulder corner, then a ~20° slope up to the neck.
    const s = (v - (1 - YOKE_SHARE)) / YOKE_SHARE;
    const halfW = THREE.MathUtils.lerp(shoulderHalfWidth(spec), NECK_RX, s);
    const halfD = THREE.MathUtils.lerp(spec.halfDepth - 0.02, NECK_RZ, smoothstep(0.3, 1, s));
    superellipse(theta, halfW, halfD, out);
    out.y =
      spec.shoulderY +
      (SHOULDER_CORNER * (1 - Math.exp(-s / 0.09))) / cornerNorm +
      slope * s +
      0.006 * fbm3(out.x * 3, s * 2, out.z * 3);
    out.z -= 0.025 * s;
  };
}

function buildTorso(spec: TopSpec, seg: GarmentSegments) {
  return gridSurface(createTorsoSurface(spec), {
    segU: seg.around,
    segV: seg.height,
    uvScale: [4.6, spec.neckY - spec.hemY],
    closedU: true,
    skip: spec.armholes ? armholeMask : undefined,
  });
}

function buildSleeve(spec: TopSpec, seg: GarmentSegments, side: 1 | -1) {
  const y0 = spec.shoulderY;
  const drop = spec.sleeveDrop;
  const shoulderX = shoulderHalfWidth(spec);
  // Centreline one radius below the shoulder line → the sleeve top continues the yoke corner.
  const points = [
    new THREE.Vector3(shoulderX - 0.36, y0 - 0.2, -0.02),
    new THREE.Vector3(shoulderX - 0.02, y0 - SLEEVE_TOP_RADIUS + 0.01, 0.0),
    new THREE.Vector3(shoulderX + 0.17, y0 - drop * 0.5, 0.05),
    new THREE.Vector3(shoulderX + 0.27, y0 - drop * 0.86, 0.12),
    new THREE.Vector3(shoulderX + 0.3, y0 - drop, 0.16),
  ].map((p) => p.setX(p.x * side));
  const curve = new THREE.CatmullRomCurve3(points, false, "centripetal");
  const length = curve.getLength();

  return tubeAlongCurve(curve, {
    segAround: Math.max(24, Math.round(seg.around * 0.42)),
    segAlong: Math.max(32, Math.round(seg.height * 0.8)),
    radius: (t) =>
      THREE.MathUtils.lerp(SLEEVE_TOP_RADIUS, SLEEVE_CUFF_RADIUS, t ** 0.9) +
      0.01 * Math.sin(t * Math.PI),
    displace: (t, a, c) => {
      const n = fbm3(c.x * 3 + a * 0.4, c.y * 3, c.z * 3);
      const bunch = 0.009 * Math.sin(t * 34 + a * 0.6 + n * 2) * smoothstep(0.6, 0.97, t);
      const elbow = 0.008 * Math.sin(a * 3 + 1.2) * Math.exp(-(((t - 0.52) / 0.08) ** 2));
      const drape = 0.008 * Math.sin(a * 5 + t * 6) * t;
      return bunch + elbow + drape + 0.012 * n;
    },
    uvScale: [1.3, length],
  });
}

const HOOD = { rx: 0.275, ry: 0.37, rz: 0.33, opening: 1.0, phiMin: 0.05, phiMax: 2.5 } as const;

function createHoodSurface(spec: TopSpec): Surface {
  const center = new THREE.Vector3(0, spec.neckY + 0.22, -0.06);
  return (u, v, out) => {
    // u sweeps around the back between the opening edges (direction chosen for outward
    // normals); v runs from rim (0) to crown (1).
    const theta = Math.PI * 2 - HOOD.opening - u * (Math.PI * 2 - HOOD.opening * 2);
    const phi = THREE.MathUtils.lerp(HOOD.phiMax, HOOD.phiMin, v);
    const sinPhi = Math.sin(phi);
    out.set(
      HOOD.rx * sinPhi * Math.sin(theta),
      HOOD.ry * Math.cos(phi),
      HOOD.rz * sinPhi * Math.cos(theta),
    );
    // Tunnel: pull the face edges forward; peak the crown slightly back.
    const edge = 1 - Math.min(u, 1 - u) * 2; // 1 at the opening edges
    out.z += 0.09 * edge ** 2 * sinPhi;
    out.y += 0.03 * Math.max(0, -Math.cos(theta)) * Math.max(0, Math.cos(phi));
    out.add(center);
    const n = fbm3(out.x * 4, out.y * 4, out.z * 4);
    out.x *= 1 + 0.035 * n;
    out.z += 0.014 * n;
  };
}

function buildHood(spec: TopSpec, seg: GarmentSegments) {
  const surface = createHoodSurface(spec);
  const shell = gridSurface(surface, {
    segU: Math.max(32, Math.round(seg.around * 0.55)),
    segV: Math.max(20, Math.round(seg.height * 0.36)),
    uvScale: [1.8, 1.1],
    closedU: false,
  });
  // Rolled edge bead around the face opening: defines the void and catches rim light.
  const p = new THREE.Vector3();
  const edge: THREE.Vector3[] = [];
  for (let i = 0; i <= 14; i++) {
    surface(0, i / 14, p);
    edge.push(p.clone());
  }
  // Skip the shared crown point so the curve has no zero-length segment.
  for (let i = 13; i >= 0; i--) {
    surface(1, i / 14, p);
    edge.push(p.clone());
  }
  const bead = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge), 96, 0.016, 8, false);
  return [shell, bead];
}

function buildFunnelCollar(spec: TopSpec, seg: GarmentSegments) {
  const height = 0.24;
  return gridSurface(
    (u, v, out) => {
      const theta = u * Math.PI * 2;
      const flare = 1 + 0.08 * v;
      superellipse(theta, (NECK_RX + 0.03) * flare, (NECK_RZ + 0.03) * flare, out);
      out.y = spec.neckY - 0.03 + v * height;
      out.z -= 0.025;
      const roll = 0.008 * Math.sin(theta * 9) * v;
      out.x *= 1 + roll;
      out.z *= 1 + roll;
    },
    {
      segU: Math.max(32, Math.round(seg.around * 0.5)),
      segV: 10,
      uvScale: [1.4, height],
      closedU: true,
    },
  );
}

function buildRibBand(spec: TopSpec, seg: GarmentSegments) {
  const height = 0.1;
  return gridSurface(
    (u, v, out) => {
      const theta = u * Math.PI * 2;
      const rib = 1 + 0.004 * Math.sin(theta * 140);
      superellipse(theta, (spec.halfWidth + 0.03) * rib, (spec.halfDepth + 0.05) * rib, out);
      out.y = spec.hemY - height * 0.75 + v * height;
    },
    { segU: seg.around * 2, segV: 4, uvScale: [4.4, height], closedU: true },
  );
}

function cord(points: THREE.Vector3[], radius: number, segments = 48) {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), segments, radius, 6, false);
}

function aglet(at: THREE.Vector3, length = 0.05, radius = 0.009) {
  const geometry = new THREE.CylinderGeometry(radius, radius * 0.8, length, 10);
  geometry.translate(at.x, at.y - length / 2, at.z);
  return geometry;
}

function buildDrawcords(spec: TopSpec) {
  const fabric: THREE.BufferGeometry[] = [];
  const hardware: THREE.BufferGeometry[] = [];
  for (const side of [1, -1] as const) {
    const z = spec.halfDepth;
    const end = new THREE.Vector3(0.12 * side, spec.neckY - 0.42, z + 0.035);
    fabric.push(
      cord(
        [
          new THREE.Vector3(0.16 * side, spec.neckY + 0.05, 0.22),
          new THREE.Vector3(0.14 * side, spec.neckY - 0.12, z - 0.02),
          new THREE.Vector3(0.13 * side, spec.neckY - 0.28, z + 0.025),
          end,
        ],
        0.008,
        32,
      ),
    );
    hardware.push(aglet(end.clone().add(new THREE.Vector3(0, -0.004, 0))));
  }
  return { fabric, hardware };
}

function buildZip(torso: Surface) {
  const p = new THREE.Vector3();
  const track: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    torso(0.25, (i / 24) * (1 - YOKE_SHARE * 0.35), p);
    track.push(p.clone().add(new THREE.Vector3(0, 0, 0.004)));
  }
  torso(0.25, 0.7, p);
  const pull = new THREE.BoxGeometry(0.028, 0.075, 0.01);
  pull.translate(p.x, p.y - 0.05, p.z + 0.016);
  return [cord(track, 0.0075, 96), pull];
}

/** mergeGeometries requires identical attribute sets: keep position/normal/uv. */
function normalizeAttributes(geometry: THREE.BufferGeometry) {
  for (const name of Object.keys(geometry.attributes)) {
    if (!["position", "normal", "uv"].includes(name)) geometry.deleteAttribute(name);
  }
  if (!geometry.getAttribute("normal")) geometry.computeVertexNormals();
  return geometry;
}

function merge(parts: THREE.BufferGeometry[]) {
  const merged = mergeGeometries(parts.map(normalizeAttributes));
  parts.forEach((part) => part.dispose());
  return merged;
}

export function buildTopGeometry(spec: TopSpec, seg: GarmentSegments): TopGeometry {
  const torso = createTorsoSurface(spec);
  const fabricParts: THREE.BufferGeometry[] = [buildTorso(spec, seg)];
  const hardwareParts: THREE.BufferGeometry[] = [];

  if (spec.sleeves === "long")
    fabricParts.push(buildSleeve(spec, seg, 1), buildSleeve(spec, seg, -1));
  if (spec.collar === "hood") fabricParts.push(...buildHood(spec, seg));
  else fabricParts.push(buildFunnelCollar(spec, seg));
  if (spec.ribHem) fabricParts.push(buildRibBand(spec, seg));
  if (spec.drawcords) {
    const cords = buildDrawcords(spec);
    fabricParts.push(...cords.fabric);
    hardwareParts.push(...cords.hardware);
  }
  if (spec.zipper) hardwareParts.push(...buildZip(torso));

  const fabric = merge(fabricParts);
  fabric.computeBoundingBox();
  fabric.computeBoundingSphere();
  const hardware = hardwareParts.length > 0 ? merge(hardwareParts) : null;

  return { fabric, hardware, bounds: fabric.boundingBox!.clone() };
}
