"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { scenePalette } from "@/features/garments";

import { heroSignals } from "../lib/hero-signals";

export const FLOOR_Y = -2.15;

interface Slab {
  kind: "column" | "lintel";
  position: THREE.Vector3;
  scale: THREE.Vector3;
  rotationY: number;
  /** Rise delay (0–0.6) so the colonnade wakes front-to-back. */
  delay: number;
}

/** Deterministic PRNG — the hall must look identical across renders and posters. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createSlabs(count: number): Slab[] {
  const rand = mulberry32(7);
  const slabs: Slab[] = [];
  const columns = Math.max(2, count - 1);
  for (let i = 0; i < columns; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const row = Math.floor(i / 2);
    const height = 7 + rand() * 6;
    const width = 0.8 + rand() * 0.9;
    const depth = 0.7 + rand() * 0.7;
    slabs.push({
      kind: "column",
      position: new THREE.Vector3(
        side * (4.4 + rand() * 1.4 + row * 0.35),
        FLOOR_Y + height / 2,
        2.5 - row * 2.7 - rand() * 0.8,
      ),
      scale: new THREE.Vector3(width, height, depth),
      rotationY: (rand() - 0.5) * 0.18,
      delay: Math.min(0.6, row * 0.08 + rand() * 0.1),
    });
  }
  // A brutalist lintel closing the hall far behind the portal.
  slabs.push({
    kind: "lintel",
    position: new THREE.Vector3(0, 6.2, -15),
    scale: new THREE.Vector3(16, 1.4, 1.6),
    rotationY: 0,
    delay: 0.5,
  });
  return slabs;
}

/** Instanced monolith colonnade + reflective floor + light slit (1 + 1 + 1 draw calls). */
export function Architecture({ count, stageX }: { count: number; stageX: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const slabs = useMemo(() => createSlabs(count), [count]);
  const geometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#141821",
        roughness: 0.78,
        metalness: 0.05,
        envMapIntensity: 0.5,
      }),
    [],
  );
  const floorMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#090b10",
        roughness: 0.36,
        metalness: 0.4,
        envMapIntensity: 0.28,
      }),
    [],
  );
  const slitMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(scenePalette.silver).multiplyScalar(2.2),
        toneMapped: false,
        transparent: true,
        opacity: 0,
      }),
    [],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const lastRise = useRef(-1);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
      floorMaterial.dispose();
      slitMaterial.dispose();
    },
    [geometry, material, floorMaterial, slitMaterial],
  );

  useFrame(() => {
    const rise = heroSignals.architecture;
    slitMaterial.opacity = heroSignals.light;
    if (!mesh.current || Math.abs(rise - lastRise.current) < 0.0005) return;
    lastRise.current = rise;
    slabs.forEach((slab, i) => {
      const local = THREE.MathUtils.clamp((rise - slab.delay) / (1 - slab.delay), 0, 1);
      const eased = 1 - (1 - local) ** 3;
      if (slab.kind === "lintel") {
        // The lintel descends into place instead of rising.
        dummy.position.set(slab.position.x, slab.position.y + (1 - eased) * 3, slab.position.z);
        dummy.scale.copy(slab.scale);
      } else {
        const h = Math.max(0.001, slab.scale.y * eased);
        dummy.position.set(slab.position.x, FLOOR_Y + h / 2, slab.position.z);
        dummy.scale.set(slab.scale.x, h, slab.scale.z);
      }
      dummy.rotation.set(0, slab.rotationY, 0);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={mesh} args={[geometry, material, slabs.length]} frustumCulled={false} />
      <mesh rotation-x={-Math.PI / 2} position={[0, FLOOR_Y, -6]} material={floorMaterial}>
        <planeGeometry args={[60, 40]} />
      </mesh>
      <mesh position={[stageX, 2.5, -11]} material={slitMaterial}>
        <planeGeometry args={[0.12, 15]} />
      </mesh>
    </group>
  );
}
