"use client";

import type { ThreeElements } from "@react-three/fiber";
import { useEffect, useMemo } from "react";

import type { ColorwayId, GarmentModelId } from "@/types/commerce";

import { buildTopGeometry } from "./geometry/build-top";
import { buildTrouserGeometry } from "./geometry/build-trouser";
import {
  createChromeMaterial,
  createFabricMaterial,
  createWireMaterial,
} from "./materials/fabric-material";
import type { GarmentUniforms } from "./materials/garment-uniforms";
import { type GarmentSegments, garmentSpecs } from "./specs";

export interface GarmentModelProps extends Omit<ThreeElements["group"], "children"> {
  model: GarmentModelId;
  colorway: ColorwayId;
  segments: GarmentSegments;
  uniforms: GarmentUniforms;
  /** Render the scan wireframe overlay (hero only). */
  wire?: boolean;
}

/**
 * Procedural garment: fabric mesh (1 draw call) + chrome hardware (1) + optional wire overlay (1).
 * Same props contract a future GLB-backed garment must implement (docs/3D_PIPELINE.md §5).
 */
export function GarmentModel({
  model,
  colorway,
  segments,
  uniforms,
  wire = false,
  ...groupProps
}: GarmentModelProps) {
  const spec = garmentSpecs[model];
  const { around, height } = segments;

  const geometry = useMemo(
    () =>
      spec.kind === "top"
        ? buildTopGeometry(spec, { around, height })
        : buildTrouserGeometry(spec, { around, height }),
    [spec, around, height],
  );
  const fabric = useMemo(
    () => createFabricMaterial(colorway, spec.finish, uniforms),
    [colorway, spec.finish, uniforms],
  );
  const chrome = useMemo(() => createChromeMaterial(), []);
  const wireMaterial = useMemo(
    () => (wire ? createWireMaterial(uniforms) : null),
    [wire, uniforms],
  );

  useEffect(
    () => () => {
      geometry.fabric.dispose();
      geometry.hardware?.dispose();
    },
    [geometry],
  );
  useEffect(
    () => () => {
      fabric.normalMap?.dispose();
      fabric.dispose();
    },
    [fabric],
  );
  useEffect(() => () => chrome.dispose(), [chrome]);
  useEffect(() => () => wireMaterial?.dispose(), [wireMaterial]);

  return (
    <group {...groupProps}>
      <mesh geometry={geometry.fabric} material={fabric} />
      {geometry.hardware ? <mesh geometry={geometry.hardware} material={chrome} /> : null}
      {wireMaterial ? (
        <mesh geometry={geometry.fabric} material={wireMaterial} renderOrder={2} />
      ) : null}
    </group>
  );
}
