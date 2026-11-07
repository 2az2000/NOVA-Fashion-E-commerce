"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import { scenePalette } from "@/features/garments";

import { heroSignals } from "../lib/hero-signals";
import { approach } from "../lib/stage-layout";

const KEY_INTENSITY = 1.7;
const RIM_CYAN_INTENSITY = 9;
const RIM_VIOLET_INTENSITY = 7;
const TOP_INTENSITY = 1.1;
const HOVER_RIM_BOOST = 0.35;

export interface HeroLightingProps {
  /** World point the rim spots aim at (the garment). */
  target?: [number, number, number];
  /** Rim cone half-angle (radians). Narrow so architecture stays neutral. */
  spread?: number;
  /** Render key/top/ambient (false = rims only, for multi-subject studio shots). */
  base?: boolean;
  /** Render the coloured rim spots. */
  rims?: boolean;
  /** Rim intensity multiplier (several rim groups share a shot). */
  rimScale?: number;
}

/**
 * Neutral key + top light, and two coloured rim *spots* aimed only at the garment — they draw
 * the silhouette against the void (Phase 3) without tinting the architecture. Environment
 * intensity follows the `light` signal.
 */
export function HeroLighting({
  target = [0, 0, 0],
  spread = 0.36,
  base = true,
  rims = true,
  rimScale = 1,
}: HeroLightingProps) {
  const ambient = useRef<THREE.AmbientLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const rimCyan = useRef<THREE.SpotLight>(null);
  const rimViolet = useRef<THREE.SpotLight>(null);
  const top = useRef<THREE.DirectionalLight>(null);
  const hover = useRef(0);
  const aim = useMemo(() => new THREE.Object3D(), []);
  const [tx, ty, tz] = target;

  useFrame((state, delta) => {
    const s = heroSignals;
    hover.current = approach(hover.current, s.hover, 5, delta, s.frozen);
    const rimBoost = (1 + HOVER_RIM_BOOST * hover.current) * rimScale;

    if (ambient.current) ambient.current.intensity = 0.06 * s.light;
    if (key.current) key.current.intensity = KEY_INTENSITY * s.light;
    if (top.current) top.current.intensity = TOP_INTENSITY * s.light;
    if (rimCyan.current) rimCyan.current.intensity = RIM_CYAN_INTENSITY * s.rim * rimBoost;
    if (rimViolet.current) rimViolet.current.intensity = RIM_VIOLET_INTENSITY * s.rim * rimBoost;
    if (base) state.scene.environmentIntensity = 0.08 + 0.92 * s.light;
  });

  return (
    <>
      <primitive object={aim} position={[tx, ty, tz]} />
      {base ? (
        <>
          <ambientLight ref={ambient} intensity={0} color={scenePalette.silver} />
          <directionalLight
            ref={key}
            position={[-2.5, 4, 5]}
            color={scenePalette.text}
            intensity={0}
          />
          <directionalLight
            ref={top}
            position={[0.5, 7, -1]}
            color={scenePalette.silver}
            intensity={0}
          />
        </>
      ) : null}
      {rims ? (
        <>
          <spotLight
            ref={rimCyan}
            position={[tx - 4, ty + 2.2, tz - 4.5]}
            target={aim}
            angle={spread}
            penumbra={0.8}
            decay={0}
            color={scenePalette.cyan}
            intensity={0}
          />
          <spotLight
            ref={rimViolet}
            position={[tx + 4.5, ty + 1.4, tz - 4]}
            target={aim}
            angle={spread}
            penumbra={0.8}
            decay={0}
            color={scenePalette.violet}
            intensity={0}
          />
        </>
      ) : null}
    </>
  );
}
