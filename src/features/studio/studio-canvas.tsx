"use client";

import { ContactShadows } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { qualitySettings } from "@/config/quality";
import { createGarmentUniforms, GarmentModel, scenePalette } from "@/features/garments";
import { resetHeroSignals, heroSignals } from "@/features/hero/lib/hero-signals";
import { Architecture } from "@/features/hero/scene/architecture";
import { HeroLighting } from "@/features/hero/scene/hero-lighting";
import { HeroScene } from "@/features/hero/scene/hero-scene";
import { Particles } from "@/features/hero/scene/particles";
import { Portal } from "@/features/hero/scene/portal";
import { SceneEnvironment } from "@/features/hero/scene/scene-environment";

import { getShot, type SceneShot, type StudioSubject } from "./shots";

declare global {
  interface Window {
    __NOVA_STUDIO_READY?: boolean;
  }
}

const READY_AFTER_FRAMES = 10;
const SCAN_TOP = 1.55;
const SCAN_BOTTOM = -1.35;
const STUDIO_SEGMENTS = { around: 160, height: 140 };
// Portal component is authored at this local offset; shots specify absolute positions.
const PORTAL_LOCAL: [number, number, number] = [0, 0.12, -0.95];

function StudioReady() {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === READY_AFTER_FRAMES) window.__NOVA_STUDIO_READY = true;
  });
  return null;
}

function StudioBackdrop() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uCenter: { value: new THREE.Color("#202736") },
          uEdge: { value: new THREE.Color(scenePalette.void) },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uCenter;
          uniform vec3 uEdge;
          varying vec2 vUv;
          void main() {
            vec2 p = (vUv - vec2(0.5, 0.56)) * vec2(1.25, 1.0);
            float g = smoothstep(0.62, 0.0, length(p));
            gl_FragColor = vec4(mix(uEdge, uCenter, g * g), 1.0);
          }
        `,
      }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);
  return (
    <mesh position={[0, 0, -4]} material={material}>
      <planeGeometry args={[16, 16]} />
    </mesh>
  );
}

function StudioGarment({ subject, scan }: { subject: StudioSubject; scan?: number }) {
  const uniforms = useMemo(() => {
    const u = createGarmentUniforms();
    u.uSway.value = 0;
    if (scan !== undefined) {
      u.uScanY.value = THREE.MathUtils.lerp(SCAN_TOP, SCAN_BOTTOM, scan);
      u.uScanStrength.value = 1;
    }
    return u;
  }, [scan]);
  return (
    <GarmentModel
      model={subject.model}
      colorway={subject.colorway}
      segments={STUDIO_SEGMENTS}
      uniforms={uniforms}
      position={subject.position ?? [0, 0, 0]}
      rotation-y={subject.rotationY ?? 0}
    />
  );
}

function SceneShotView({ shot }: { shot: SceneShot }) {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;

  useLayoutEffect(() => {
    camera.position.set(...shot.camera.position);
    camera.fov = shot.camera.fov;
    camera.lookAt(new THREE.Vector3(...shot.camera.target));
    camera.updateProjectionMatrix();
  }, [camera, shot]);

  const portal = shot.portal;
  return (
    <>
      <color attach="background" args={[scenePalette.void]} />
      <SceneEnvironment resolution={256} />
      <HeroLighting target={shot.camera.target} rims={false} />
      {(shot.rimTargets ?? [shot.camera.target]).map((target) => (
        <HeroLighting
          key={target.join(",")}
          target={target}
          spread={0.3}
          base={false}
          rimScale={shot.rimTargets && shot.rimTargets.length > 2 ? 0.8 : 1}
        />
      ))}
      {shot.kind === "hall" ? (
        <>
          <fog attach="fog" args={[scenePalette.void, 10, 32]} />
          <Architecture count={qualitySettings.high.monoliths} stageX={0} />
          <Particles count={1600} />
          {portal ? (
            <group
              position={[
                portal.position[0] - PORTAL_LOCAL[0],
                portal.position[1] - PORTAL_LOCAL[1],
                portal.position[2] - PORTAL_LOCAL[2],
              ]}
              scale={portal.scale ?? 1}
            >
              <Portal />
            </group>
          ) : null}
        </>
      ) : (
        <>
          <StudioBackdrop />
          {/* Product specimens need readable form: soft frontal fill (hall shots stay low-key). */}
          <directionalLight position={[1.5, 2.5, 6]} intensity={0.9} color={scenePalette.silver} />
          <ContactShadows
            position={[0, -1.85, 0]}
            opacity={0.55}
            scale={6}
            blur={2.6}
            far={3}
            frames={1}
            color={scenePalette.voidDeep}
          />
        </>
      )}
      {shot.subjects.map((subject, index) => (
        <StudioGarment key={`${subject.model}-${index}`} subject={subject} scan={shot.scan} />
      ))}
    </>
  );
}

/** Dev-only render target for concept imagery. Fixed size = output size, DPR 1. */
export function StudioCanvas({ shotId }: { shotId: string }) {
  const shot = getShot(shotId);

  useLayoutEffect(() => {
    window.__NOVA_STUDIO_READY = false;
    resetHeroSignals(true);
    heroSignals.frozen = true;
  }, [shotId]);

  if (!shot) return <p className="p-8 type-label">Unknown shot: {shotId}</p>;

  return (
    <div data-studio-shot={shot.id} style={{ width: shot.width, height: shot.height }}>
      {/* The Next.js dev indicator must not appear in renders. */}
      <style>{"nextjs-portal{display:none!important}"}</style>
      <Canvas
        dpr={1}
        frameloop="always"
        gl={{ antialias: true, preserveDrawingBuffer: true, alpha: false }}
        camera={{ fov: 30, near: 0.1, far: 80, position: [0, 0, 10] }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
        }}
      >
        {shot.kind === "hero" ? (
          <HeroScene
            settings={qualitySettings.high}
            model="parka"
            colorway="void"
            mirrored={false}
            interactive={false}
          />
        ) : (
          <SceneShotView shot={shot} />
        )}
        <StudioReady />
      </Canvas>
    </div>
  );
}
