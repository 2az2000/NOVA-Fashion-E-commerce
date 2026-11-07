import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import type { GarmentSegments, TrouserSpec } from "../specs";

import { fbm3, smoothstep } from "./noise";
import { gridSurface, tubeAlongCurve } from "./surface";

/*
 * Wide straight cargo trouser: waistband + seat + two legs with a stacked hem, optional
 * floating cargo panels. Hardware = drawcord aglets.
 */

const SUPERELLIPSE_N = 2.4;
const HIP_HALF_WIDTH = 0.5;
const HIP_HALF_DEPTH = 0.32;

export interface TrouserGeometry {
  fabric: THREE.BufferGeometry;
  hardware: THREE.BufferGeometry | null;
  bounds: THREE.Box3;
}

const signedPow = (value: number, exp: number) => Math.sign(value) * Math.abs(value) ** exp;

function buildSeat(spec: TrouserSpec, seg: GarmentSegments) {
  const top = spec.waistY;
  const bottom = 0.06;
  const e = 2 / SUPERELLIPSE_N;
  return gridSurface(
    (u, v, out) => {
      const theta = u * Math.PI * 2;
      const t = v; // 0 = bottom (crotch), 1 = waist
      const halfW = HIP_HALF_WIDTH - 0.04 * smoothstep(0.6, 1, t);
      const halfD = HIP_HALF_DEPTH - 0.03 * smoothstep(0.6, 1, t);
      out.x = halfW * signedPow(Math.cos(theta), e);
      out.z = halfD * signedPow(Math.sin(theta), e);
      out.y = bottom + t * (top - bottom);
      const fold = 0.008 * fbm3(out.x * 3, out.y * 3, out.z * 3);
      out.x *= 1 + fold;
      out.z *= 1 + fold;
    },
    {
      segU: seg.around,
      segV: Math.max(12, Math.round(seg.height * 0.25)),
      uvScale: [3, top - bottom],
      closedU: true,
    },
  );
}

function buildWaistband(spec: TrouserSpec, seg: GarmentSegments) {
  const height = 0.09;
  const e = 2 / SUPERELLIPSE_N;
  return gridSurface(
    (u, v, out) => {
      const theta = u * Math.PI * 2;
      out.x = (HIP_HALF_WIDTH - 0.03) * signedPow(Math.cos(theta), e);
      out.z = (HIP_HALF_DEPTH - 0.015) * signedPow(Math.sin(theta), e);
      out.y = spec.waistY - height * 0.7 + v * height;
    },
    { segU: seg.around, segV: 3, uvScale: [3, height], closedU: true },
  );
}

function buildLeg(spec: TrouserSpec, seg: GarmentSegments, side: 1 | -1) {
  const top = 0.26;
  const points = [
    new THREE.Vector3(0.25, top, 0),
    new THREE.Vector3(0.27, -0.35, 0.01),
    new THREE.Vector3(0.29, -1.0, 0.0),
    new THREE.Vector3(0.3, spec.hemY, 0.02),
  ].map((p) => p.setX(p.x * side));
  const curve = new THREE.CatmullRomCurve3(points, false, "centripetal");
  const length = curve.getLength();

  return tubeAlongCurve(curve, {
    segAround: Math.max(24, Math.round(seg.around * 0.45)),
    segAlong: Math.max(40, Math.round(seg.height * 0.9)),
    radius: (t) => spec.legRadius - 0.03 * Math.sin(t * Math.PI * 0.9) + 0.02 * t ** 6,
    displace: (t, a, c) => {
      const stack = 0.022 * Math.sin(t * 58 + a * 0.7) * smoothstep(0.78, 0.98, t);
      const crease = 0.008 * Math.sin(a * 6 + t * 3) * (0.5 + t);
      return stack + crease + 0.012 * fbm3(c.x * 2.5 + a * 0.3, c.y * 2, c.z * 2.5);
    },
    uvScale: [1.6, length],
  });
}

function buildCargo(side: 1 | -1) {
  // A floating panel pocket on the outer thigh, angled with the leg.
  const panel = new THREE.BoxGeometry(0.03, 0.32, 0.25, 1, 4, 4);
  const position = panel.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < position.count; i++) {
    // Slight pillow so the pocket reads as fabric, not a box.
    const y = position.getY(i);
    const z = position.getZ(i);
    const pillow = (1 - (y / 0.17) ** 2) * (1 - (z / 0.135) ** 2);
    position.setX(i, position.getX(i) + Math.max(0, pillow) * 0.014 * Math.sign(position.getX(i)));
  }
  position.needsUpdate = true;
  panel.computeVertexNormals();
  panel.rotateZ(-0.03 * side);
  panel.translate(0.52 * side, -0.32, 0.03);
  return panel;
}

function keepStandardAttributes(geometry: THREE.BufferGeometry) {
  for (const name of Object.keys(geometry.attributes)) {
    if (!["position", "normal", "uv"].includes(name)) geometry.deleteAttribute(name);
  }
  return geometry;
}

export function buildTrouserGeometry(spec: TrouserSpec, seg: GarmentSegments): TrouserGeometry {
  const parts = [
    buildSeat(spec, seg),
    buildWaistband(spec, seg),
    buildLeg(spec, seg, 1),
    buildLeg(spec, seg, -1),
  ];
  if (spec.cargo) parts.push(buildCargo(1), buildCargo(-1));

  const fabric = mergeGeometries(parts.map(keepStandardAttributes));
  parts.forEach((part) => part.dispose());
  fabric.computeBoundingBox();
  fabric.computeBoundingSphere();

  const aglets = ([1, -1] as const).map((side) => {
    const cordGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.05 * side, spec.waistY - 0.02, 0.31),
        new THREE.Vector3(0.07 * side, spec.waistY - 0.16, 0.33),
        new THREE.Vector3(0.06 * side, spec.waistY - 0.3, 0.32),
      ]),
      20,
      0.005,
      6,
      false,
    );
    const tip = new THREE.CylinderGeometry(0.009, 0.007, 0.05, 10);
    tip.translate(0.06 * side, spec.waistY - 0.33, 0.32);
    return mergeGeometries([keepStandardAttributes(cordGeo), keepStandardAttributes(tip)]);
  });
  const hardware = mergeGeometries(aglets);

  return { fabric, hardware, bounds: fabric.boundingBox!.clone() };
}
