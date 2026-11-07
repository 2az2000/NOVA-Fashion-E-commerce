import * as THREE from "three";
import { describe, expect, it } from "vitest";

import { garmentSpecs } from "../specs";

import { buildTopGeometry } from "./build-top";
import { buildTrouserGeometry } from "./build-trouser";

const SEGMENTS = { around: 48, height: 40 };

function build(model: keyof typeof garmentSpecs) {
  const spec = garmentSpecs[model];
  return spec.kind === "top"
    ? buildTopGeometry(spec, SEGMENTS)
    : buildTrouserGeometry(spec, SEGMENTS);
}

describe.each(["parka", "hoodie", "gilet", "trouser"] as const)("%s geometry", (model) => {
  const { fabric, hardware, bounds } = build(model);

  it("has only finite positions", () => {
    const positions = fabric.getAttribute("position").array;
    expect(Array.from(positions).every(Number.isFinite)).toBe(true);
  });

  it("stays within the art-directed silhouette bounds", () => {
    const size = bounds.getSize(new THREE.Vector3());
    expect(size.x).toBeGreaterThan(0.8);
    expect(size.x).toBeLessThan(3);
    expect(size.y).toBeGreaterThan(1.3);
    expect(size.y).toBeLessThan(2.8);
    expect(size.z).toBeLessThan(1.3);
  });

  it("produces mostly outward-facing normals (winding convention)", () => {
    const position = fabric.getAttribute("position");
    const normal = fabric.getAttribute("normal");
    const centre = bounds.getCenter(new THREE.Vector3());
    const p = new THREE.Vector3();
    const n = new THREE.Vector3();
    let outward = 0;
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).sub(centre).setY(0);
      n.fromBufferAttribute(normal, i).setY(0);
      if (p.lengthSq() > 1e-4 && n.dot(p) > 0) outward++;
    }
    expect(outward / position.count).toBeGreaterThan(0.75);
  });

  it("builds chrome hardware where the spec asks for it", () => {
    const spec = garmentSpecs[model];
    const expectsHardware = spec.kind === "trouser" || spec.zipper || spec.drawcords;
    expect(hardware !== null).toBe(expectsHardware);
  });
});
