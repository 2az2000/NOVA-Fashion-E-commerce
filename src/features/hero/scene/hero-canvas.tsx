"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { type RefObject, Suspense, useState } from "react";
import * as THREE from "three";

import { qualitySettings, type RenderTier } from "@/config/quality";
import type { ColorwayId, GarmentModelId } from "@/types/commerce";

import { HERO_FOV } from "../lib/stage-layout";

import { HeroScene } from "./hero-scene";

export interface HeroCanvasProps {
  tier: RenderTier;
  /** Element whose pointer events drive R3F (the hero stage), so DOM overlays don't block it. */
  eventSource: RefObject<HTMLElement | null>;
  /** False when the hero is off-screen → render loop stops entirely. */
  active: boolean;
  reducedMotion: boolean;
  interactive: boolean;
  model: GarmentModelId;
  colorway: ColorwayId;
  mirrored: boolean;
  hotspotRef?: RefObject<HTMLElement | null>;
  onHoverChange?: (hovered: boolean) => void;
  onSelect?: () => void;
  /** PerformanceMonitor gave up on this tier (repeated decline). */
  onFallback?: () => void;
  debug?: boolean;
}

/**
 * The lazily-loaded 3D chunk entry. Owns renderer settings, adaptive DPR and the render loop
 * mode. Everything visual lives in HeroScene.
 */
export function HeroCanvas({
  tier,
  eventSource,
  active,
  reducedMotion,
  interactive,
  model,
  colorway,
  mirrored,
  hotspotRef,
  onHoverChange,
  onSelect,
  onFallback,
  debug = false,
}: HeroCanvasProps) {
  const settings = qualitySettings[tier];
  const [minDpr, maxDpr] = settings.dpr;
  const [dpr, setDpr] = useState(maxDpr);

  const frameloop = !active ? "never" : reducedMotion ? "demand" : "always";

  return (
    <Canvas
      className="absolute! inset-0"
      style={{ touchAction: "pan-y" }}
      dpr={[minDpr, dpr]}
      frameloop={frameloop}
      eventSource={eventSource as RefObject<HTMLElement>}
      eventPrefix="client"
      camera={{ fov: HERO_FOV, near: 0.1, far: 80, position: [0, -0.7, 12] }}
      gl={{
        antialias: settings.antialias,
        alpha: false,
        stencil: false,
        powerPreference: "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
      aria-hidden="true"
    >
      <PerformanceMonitor
        flipflops={3}
        onDecline={() => setDpr((value) => Math.max(minDpr, value - 0.25))}
        onIncline={() => setDpr((value) => Math.min(maxDpr, value + 0.25))}
        onFallback={onFallback}
      />
      <Suspense fallback={null}>
        <HeroScene
          settings={settings}
          model={model}
          colorway={colorway}
          mirrored={mirrored}
          interactive={interactive}
          hotspotRef={hotspotRef}
          onHoverChange={onHoverChange}
          onSelect={onSelect}
          debug={debug}
        />
      </Suspense>
    </Canvas>
  );
}
