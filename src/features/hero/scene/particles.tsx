"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { scenePalette } from "@/features/garments";

import { heroSignals } from "../lib/hero-signals";

const BOUNDS = { x: 9, yMin: -2.2, yMax: 5.5, zNear: 4, zFar: -16 };

/** Dust motes in the hall: one Points draw call, all motion in the vertex shader. */
export function Particles({ count }: { count: number }) {
  const dpr = useThree((state) => state.viewport.dpr);

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const sizes = new Float32Array(count);
    let s = 17;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() * 2 - 1) * BOUNDS.x;
      positions[i * 3 + 1] = BOUNDS.yMin + rand() * (BOUNDS.yMax - BOUNDS.yMin);
      positions[i * 3 + 2] = BOUNDS.zFar + rand() * (BOUNDS.zNear - BOUNDS.zFar);
      seeds[i] = rand();
      sizes[i] = 0.6 + rand() ** 3 * 2.4;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    g.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    return g;
  }, [count]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: 1 },
          uOpacity: { value: 0 },
          uPointer: { value: new THREE.Vector2() },
          uColorA: { value: new THREE.Color(scenePalette.silver) },
          uColorB: { value: new THREE.Color(scenePalette.cyan) },
        },
        vertexShader: /* glsl */ `
          uniform float uTime;
          uniform float uPixelRatio;
          uniform vec2 uPointer;
          attribute float aSeed;
          attribute float aSize;
          varying float vAlpha;
          varying float vAccent;
          void main() {
            vec3 p = position;
            float range = ${(BOUNDS.yMax - BOUNDS.yMin).toFixed(2)};
            p.y = mod(p.y - ${BOUNDS.yMin.toFixed(2)} + uTime * (0.03 + aSeed * 0.05), range) + ${BOUNDS.yMin.toFixed(2)};
            p.x += sin(uTime * 0.25 + aSeed * 40.0) * 0.18;
            float near = 1.0 - clamp(-p.z / 14.0, 0.0, 1.0);
            p.xy += uPointer * (0.08 + aSeed * 0.18) * near;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = aSize * uPixelRatio * (16.0 / -mv.z);
            vAlpha = smoothstep(32.0, 5.0, -mv.z) * (0.25 + aSeed * 0.75);
            vAccent = step(0.86, aSeed);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uOpacity;
          uniform vec3 uColorA;
          uniform vec3 uColorB;
          varying float vAlpha;
          varying float vAccent;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.05, d) * vAlpha * uOpacity;
            if (a < 0.003) discard;
            gl_FragColor = vec4(mix(uColorA, uColorB, vAccent) * a, a);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  const pointerTarget = useMemo(() => new THREE.Vector2(), []);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((_, delta) => {
    const s = heroSignals;
    const u = material.uniforms;
    u.uTime!.value = s.frozen ? 0 : u.uTime!.value + delta;
    u.uPixelRatio!.value = dpr;
    u.uOpacity!.value = s.particles * (1 - s.scroll * 0.6);
    const pointer = u.uPointer!.value as THREE.Vector2;
    if (!s.frozen) pointer.lerp(pointerTarget.set(s.pointer.x, s.pointer.y), 0.04);
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
