"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { createChromeMaterial, scenePalette } from "@/features/garments";

import { heroSignals } from "../lib/hero-signals";

const RING_RADIUS = 2.05;
const RING_TUBE = 0.07;
const OUTER_RADIUS = 2.32;
const TICK_RADIUS = 2.47;
const TICK_COUNT = 144;

/** Liquid chrome: chrome PBR + a slow travelling ripple along the ring (vertex only). */
function createLiquidChrome(uniforms: { uTime: { value: number }; uLiquid: { value: number } }) {
  const material = createChromeMaterial();
  material.roughness = 0.1;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uTime;
        uniform float uLiquid;`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        float nvA = atan(position.y, position.x);
        float nvW = sin(nvA * 6.0 + uTime * 1.1) * 0.6 + sin(nvA * 11.0 - uTime * 1.7) * 0.4;
        transformed += objectNormal * nvW * 0.014 * uLiquid;`,
      );
  };
  material.customProgramCacheKey = () => "nova-liquid-chrome-v1";
  return material;
}

function createGlowMaterial(uniforms: { uIntensity: { value: number } }) {
  return new THREE.ShaderMaterial({
    uniforms: {
      ...uniforms,
      uCyan: { value: new THREE.Color(scenePalette.cyan) },
      uViolet: { value: new THREE.Color(scenePalette.violet) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uIntensity;
      uniform vec3 uCyan;
      uniform vec3 uViolet;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv - 0.5;
        float r = length(p) * 2.0;
        float core = smoothstep(1.0, 0.0, r);
        float ring = exp(-pow((r - 0.6) / 0.08, 2.0)) * 0.35;
        vec3 color = mix(uViolet, uCyan, smoothstep(-0.4, 0.4, p.x - p.y * 0.3));
        float a = (core * core * 0.22 + ring * 0.25) * uIntensity;
        gl_FragColor = vec4(color * a, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/** Chrome aperture + instrument dial + backlight glow (4 draw calls). */
export function Portal() {
  const group = useRef<THREE.Group>(null);
  const outer = useRef<THREE.Mesh>(null);
  const ticks = useRef<THREE.InstancedMesh>(null);

  const liquidUniforms = useMemo(() => ({ uTime: { value: 0 }, uLiquid: { value: 1 } }), []);
  const glowUniforms = useMemo(() => ({ uIntensity: { value: 0 } }), []);

  const ringGeometry = useMemo(() => new THREE.TorusGeometry(RING_RADIUS, RING_TUBE, 32, 320), []);
  const outerGeometry = useMemo(() => new THREE.TorusGeometry(OUTER_RADIUS, 0.006, 6, 256), []);
  const tickGeometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const glowGeometry = useMemo(() => new THREE.PlaneGeometry(7.5, 7.5), []);

  const ringMaterial = useMemo(() => createLiquidChrome(liquidUniforms), [liquidUniforms]);
  const outerMaterial = useMemo(() => createChromeMaterial(), []);
  const tickMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({ color: scenePalette.silver, transparent: true, opacity: 0 }),
    [],
  );
  const glowMaterial = useMemo(() => createGlowMaterial(glowUniforms), [glowUniforms]);

  useEffect(() => {
    const mesh = ticks.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < TICK_COUNT; i++) {
      const angle = (i / TICK_COUNT) * Math.PI * 2;
      const major = i % 12 === 0;
      const length = major ? 0.16 : 0.06;
      dummy.position.set(
        Math.cos(angle) * (TICK_RADIUS + length / 2),
        Math.sin(angle) * (TICK_RADIUS + length / 2),
        0,
      );
      dummy.rotation.set(0, 0, angle);
      dummy.scale.set(length, major ? 0.012 : 0.006, 0.006);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(
    () => () => {
      [ringGeometry, outerGeometry, tickGeometry, glowGeometry].forEach((g) => g.dispose());
      [ringMaterial, outerMaterial, tickMaterial, glowMaterial].forEach((m) => m.dispose());
    },
    [
      ringGeometry,
      outerGeometry,
      tickGeometry,
      glowGeometry,
      ringMaterial,
      outerMaterial,
      tickMaterial,
      glowMaterial,
    ],
  );

  useFrame((state) => {
    const s = heroSignals;
    const t = s.frozen ? 0 : state.clock.elapsedTime;
    liquidUniforms.uTime.value = t;
    const p = s.portal;
    const eased = 1 - (1 - p) ** 3;
    if (group.current) {
      group.current.visible = p > 0.001;
      group.current.scale.setScalar(0.82 + 0.18 * eased);
      group.current.rotation.z = (1 - eased) * -0.6;
    }
    if (outer.current) outer.current.rotation.z = t * 0.03;
    ringMaterial.envMapIntensity = 1.4 * eased;
    outerMaterial.envMapIntensity = 1.1 * eased;
    tickMaterial.opacity = 0.5 * eased;
    glowUniforms.uIntensity.value = s.rim * (0.85 + 0.15 * Math.sin(t * 0.6));
  });

  return (
    <group ref={group} position={[0, 0.12, -0.95]}>
      <mesh position={[0, -0.12, -0.5]} geometry={glowGeometry} material={glowMaterial} />
      <mesh geometry={ringGeometry} material={ringMaterial} />
      <mesh ref={outer} geometry={outerGeometry} material={outerMaterial} rotation-x={0.06} />
      <instancedMesh ref={ticks} args={[tickGeometry, tickMaterial, TICK_COUNT]} />
    </group>
  );
}
