"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";

import type { QualitySettings } from "@/config/quality";
import { scenePalette } from "@/features/garments";
import type { ColorwayId, GarmentModelId } from "@/types/commerce";

import { HERO_READY_EVENT, heroSignals } from "../lib/hero-signals";
import { computeStageLayout } from "../lib/stage-layout";

import { Architecture } from "./architecture";
import { CameraRig } from "./camera-rig";
import { HeroGarment } from "./hero-garment";
import { HeroLighting } from "./hero-lighting";
import { Particles } from "./particles";
import { Portal } from "./portal";
import { SceneEnvironment } from "./scene-environment";

export interface HeroSceneProps {
  settings: QualitySettings;
  model: GarmentModelId;
  colorway: ColorwayId;
  /** RTL: garment stage on the left (docs/I18N.md §3). */
  mirrored: boolean;
  interactive: boolean;
  hotspotRef?: RefObject<HTMLElement | null>;
  onHoverChange?: (hovered: boolean) => void;
  onSelect?: () => void;
  debug?: boolean;
}

/** Signals readiness after the second frame (first frame compiles shaders). */
function ReadySignal() {
  const frames = useRef(0);
  useFrame(() => {
    if (frames.current > 1) return;
    frames.current += 1;
    if (frames.current === 2) {
      heroSignals.ready = true;
      window.dispatchEvent(new Event(HERO_READY_EVENT));
    }
  });
  return null;
}

function DebugInfo() {
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    const id = window.setInterval(() => {
      const { calls, triangles, points, lines } = gl.info.render;
      console.warn("[nova:3d]", { calls, triangles, points, lines, dpr: gl.getPixelRatio() });
    }, 2000);
    return () => window.clearInterval(id);
  }, [gl]);
  return null;
}

/** "The Hall": environment, architecture, aperture, garment, dust (docs/3D_PIPELINE.md §3). */
export function HeroScene({
  settings,
  model,
  colorway,
  mirrored,
  interactive,
  hotspotRef,
  onHoverChange,
  onSelect,
  debug,
}: HeroSceneProps) {
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const layout = useMemo(
    () => computeStageLayout(width / height, { mirrored }),
    [width, height, mirrored],
  );

  return (
    <>
      <color attach="background" args={[scenePalette.void]} />
      <fog attach="fog" args={[scenePalette.void, 10, 32]} />
      <SceneEnvironment resolution={settings.envResolution} />
      <HeroLighting target={[layout.stageX, layout.stageY, 0]} />
      <CameraRig parallax={settings.parallax} mirrored={mirrored} />
      <Architecture count={settings.monoliths} stageX={layout.stageX} />
      <group position={[layout.stageX, layout.stageY, 0]}>
        <Portal />
        <HeroGarment
          model={model}
          colorway={colorway}
          segments={settings.garmentSegments}
          interactive={interactive}
          hotspotRef={hotspotRef}
          onHoverChange={onHoverChange}
          onSelect={onSelect}
        />
      </group>
      <Particles count={settings.particles} />
      <ReadySignal />
      {debug ? <DebugInfo /> : null}
    </>
  );
}
