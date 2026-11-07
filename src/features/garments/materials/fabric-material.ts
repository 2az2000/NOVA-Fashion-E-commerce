import * as THREE from "three";

import type { ColorwayId } from "@/types/commerce";

import type { FabricFinish } from "../specs";

import { getFabricNormalTexture } from "./fabric-texture";
import { type GarmentUniforms, swayChunk } from "./garment-uniforms";
import { chromeFinish, fabricColorways } from "./palette";

const FINISH_ADJUST: Record<
  FabricFinish,
  { roughness: number; clearcoat: number; normal: number; repeat: number }
> = {
  shell: { roughness: 0, clearcoat: 0.08, normal: 0.11, repeat: 15 },
  jersey: { roughness: 0.12, clearcoat: -0.1, normal: 0.07, repeat: 22 },
  cire: { roughness: -0.22, clearcoat: 0.35, normal: 0.05, repeat: 18 },
  twill: { roughness: 0.06, clearcoat: -0.05, normal: 0.09, repeat: 18 },
};

/**
 * Physically based fabric with injected chunks:
 *  - vertex: drape sway (stronger toward the hem), object-space Y for the scan
 *  - fragment: inner-face darkening, cyan scan line + faint scanned trail (emissive)
 * Lighting chunks are untouched, so the material stays fully PBR.
 */
export function createFabricMaterial(
  colorway: ColorwayId,
  finish: FabricFinish,
  uniforms: GarmentUniforms,
): THREE.MeshPhysicalMaterial {
  const base = fabricColorways[colorway];
  const adjust = FINISH_ADJUST[finish];
  const normalMap = getFabricNormalTexture();

  const material = new THREE.MeshPhysicalMaterial({
    color: base.color,
    roughness: THREE.MathUtils.clamp(base.roughness + adjust.roughness, 0.05, 1),
    metalness: base.metalness,
    sheen: base.sheen,
    sheenColor: new THREE.Color(base.sheenColor),
    sheenRoughness: base.sheenRoughness,
    clearcoat: THREE.MathUtils.clamp(base.clearcoat + adjust.clearcoat, 0, 1),
    clearcoatRoughness: base.clearcoatRoughness,
    envMapIntensity: base.envMapIntensity,
    normalMap,
    normalScale: new THREE.Vector2(adjust.normal, adjust.normal),
    side: THREE.DoubleSide,
  });
  // Shared texture: per-material repeat via a clone of the transform only.
  material.normalMap = normalMap.clone();
  material.normalMap.repeat.set(adjust.repeat, adjust.repeat);
  material.normalMap.needsUpdate = true;

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uTime;
        uniform float uSway;
        varying float vNvObjY;`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        ${swayChunk}
        vNvObjY = position.y;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uScanY;
        uniform float uScanStrength;
        uniform vec3 uScanColor;
        uniform float uInnerShade;
        varying float vNvObjY;`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        if (!gl_FrontFacing) diffuseColor.rgb *= uInnerShade;`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float nvD = vNvObjY - uScanY;
        float nvLine = exp(-pow(nvD / 0.010, 2.0));
        float nvTrail = smoothstep(0.42, 0.0, nvD) * step(0.0, nvD);
        totalEmissiveRadiance += uScanColor * (nvLine * 3.2 + nvTrail * 0.12) * uScanStrength;`,
      );
  };
  material.customProgramCacheKey = () => "nova-fabric-v1";
  return material;
}

/** Wireframe overlay visible in a band just behind the scan line (Phase 4 "digital scan"). */
export function createWireMaterial(uniforms: GarmentUniforms): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: uniforms.uTime,
      uSway: uniforms.uSway,
      uScanY: uniforms.uScanY,
      uWire: uniforms.uWire,
      uColor: uniforms.uScanColor,
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uSway;
      varying float vObjY;
      void main() {
        vec3 objectNormal = normal;
        vec3 transformed = position;
        ${swayChunk}
        transformed += normal * 0.003;
        vObjY = position.y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uScanY;
      uniform float uWire;
      uniform vec3 uColor;
      varying float vObjY;
      void main() {
        float d = vObjY - uScanY;
        float band = smoothstep(0.0, 0.04, d) * smoothstep(0.7, 0.05, d);
        float alpha = band * uWire * 0.5;
        if (alpha < 0.002) discard;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    wireframe: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

export function createChromeMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: chromeFinish.color,
    roughness: chromeFinish.roughness,
    metalness: chromeFinish.metalness,
    envMapIntensity: chromeFinish.envMapIntensity,
    clearcoat: 0.4,
    clearcoatRoughness: 0.1,
  });
}
