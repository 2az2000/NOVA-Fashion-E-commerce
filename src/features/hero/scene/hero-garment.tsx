"use client";

import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { createGarmentUniforms, GarmentModel, type GarmentSegments } from "@/features/garments";
import type { ColorwayId, GarmentModelId } from "@/types/commerce";

import { heroSignals } from "../lib/hero-signals";
import { approach, easeInOutCubic, easeOutCubic } from "../lib/stage-layout";

const SCAN_TOP = 1.55;
const SCAN_BOTTOM = -1.35;
const IDLE_SCAN_PERIOD = 11; // seconds between idle re-scans ("instrument active")
const IDLE_SCAN_DURATION = 2.4;
const DESCENT = 1.4;
const FLOAT_AMPLITUDE = 0.06;
const FLOAT_SPEED = 1.25; // rad/s ≈ 0.2 Hz — heavy, slow
const HOVER_BIAS = 0.25;

export interface HeroGarmentProps {
  model: GarmentModelId;
  colorway: ColorwayId;
  segments: GarmentSegments;
  interactive: boolean;
  hotspotRef?: RefObject<HTMLElement | null>;
  onHoverChange?: (hovered: boolean) => void;
  onSelect?: () => void;
}

const proxyMaterial = new THREE.MeshBasicMaterial({ visible: false });

export function HeroGarment({
  model,
  colorway,
  segments,
  interactive,
  hotspotRef,
  onHoverChange,
  onSelect,
}: HeroGarmentProps) {
  const uniforms = useMemo(() => createGarmentUniforms(), []);
  const group = useRef<THREE.Group>(null);
  const motion = useRef({ hover: 0, rotY: -0.9 });
  const camera = useThree((state) => state.camera);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const chest = useMemo(() => new THREE.Vector3(), []);
  const lastHotspot = useRef({ x: -1, y: -1 });

  useEffect(
    () => () => {
      document.body.style.cursor = "";
    },
    [],
  );

  useFrame((state, delta) => {
    const s = heroSignals;
    const snap = s.frozen;
    const t = snap ? 0 : state.clock.elapsedTime;
    const m = motion.current;

    uniforms.uTime.value = t;
    uniforms.uSway.value = snap ? 0 : 0.5 + 0.5 * s.idle;

    // Scan: intro sweep, then a quieter periodic re-scan while idle.
    let scan = -1;
    let strength = 0;
    if (s.scan > 0.001 && s.scan < 0.999) {
      scan = s.scan;
      strength = 1;
    } else if (!snap && s.idle > 0.99) {
      const cycle = (t % IDLE_SCAN_PERIOD) / IDLE_SCAN_DURATION;
      if (cycle < 1) {
        scan = cycle;
        strength = 0.55;
      }
    }
    uniforms.uScanY.value = scan < 0 ? 99 : THREE.MathUtils.lerp(SCAN_TOP, SCAN_BOTTOM, scan);
    uniforms.uScanStrength.value = strength * Math.sin(Math.PI * Math.max(0, scan));
    uniforms.uWire.value = s.wire;

    const g = group.current;
    if (!g) return;
    const reveal = easeOutCubic(s.garment);
    const scroll = easeInOutCubic(s.scroll);
    m.hover = approach(m.hover, s.hover, 4, delta, snap);

    const sway = snap ? 0 : Math.sin(t * 0.35) * 0.12 * s.idle;
    const bias = interactive ? m.hover * s.pointer.x * HOVER_BIAS : 0;
    m.rotY = approach(
      m.rotY,
      THREE.MathUtils.lerp(-0.9, 0, reveal) + sway + bias + scroll * 0.75,
      3,
      delta,
      snap,
    );

    g.visible = s.garment > 0.001;
    g.rotation.y = m.rotY;
    g.rotation.z = snap ? 0 : Math.sin(t * 0.5) * 0.015 * s.idle;
    g.position.y =
      (1 - reveal) * DESCENT +
      (snap ? 0 : Math.sin(t * FLOAT_SPEED) * FLOAT_AMPLITUDE * s.idle) -
      scroll * 0.35;
    g.scale.setScalar(
      THREE.MathUtils.lerp(0.94, 1, reveal) * (1 + scroll * 0.08) * (1 + m.hover * 0.02),
    );

    // Project the chest point to screen space for the DOM hotspot (CSS variables only).
    const el = hotspotRef?.current;
    if (el) {
      chest.set(0, 0.32, 0.46);
      g.localToWorld(chest).project(camera);
      const x = (chest.x * 0.5 + 0.5) * width;
      const y = (-chest.y * 0.5 + 0.5) * height;
      const last = lastHotspot.current;
      if (Math.abs(x - last.x) > 0.5 || Math.abs(y - last.y) > 0.5) {
        last.x = x;
        last.y = y;
        el.style.setProperty("--hotspot-x", `${x.toFixed(1)}px`);
        el.style.setProperty("--hotspot-y", `${y.toFixed(1)}px`);
      }
    }
  });

  const hover = (hovered: boolean) => (event: ThreeEvent<PointerEvent>) => {
    if (!interactive) return;
    event.stopPropagation();
    heroSignals.hover = hovered ? 1 : 0;
    document.body.style.cursor = hovered ? "pointer" : "";
    onHoverChange?.(hovered);
  };

  const select = (event: ThreeEvent<MouseEvent>) => {
    if (!interactive) return;
    // The canvas listens on the hero container; ignore clicks that landed on DOM controls.
    const target = event.nativeEvent.target as HTMLElement | null;
    if (target?.closest("a, button")) return;
    event.stopPropagation();
    onSelect?.();
  };

  return (
    <group ref={group}>
      <GarmentModel
        model={model}
        colorway={colorway}
        segments={segments}
        uniforms={uniforms}
        wire
      />
      {/* Cheap hit proxies instead of raycasting ~50k triangles on every pointer move. */}
      <group onPointerOver={hover(true)} onPointerOut={hover(false)} onClick={select}>
        <mesh position={[0, 0.15, 0]} material={proxyMaterial}>
          <boxGeometry args={[1.5, 2.6, 0.8]} />
        </mesh>
        <mesh position={[0, -0.15, 0.05]} material={proxyMaterial}>
          <boxGeometry args={[2.3, 1.1, 0.55]} />
        </mesh>
      </group>
    </group>
  );
}
