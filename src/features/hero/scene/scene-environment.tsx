"use client";

import { Environment, Lightformer } from "@react-three/drei";

import { scenePalette } from "@/features/garments";

/**
 * Studio reflection environment built from light slabs (no HDRI download — owned asset).
 * Rendered once (`frames={1}`) into a cube map; chrome and fabric sheen read it every frame
 * for free. Shapes are art-directed: a long overhead softbox, cyan/violet strip lights and a
 * front strip that draws a clean highlight line across chrome.
 */
export function SceneEnvironment({ resolution }: { resolution: number }) {
  return (
    <Environment resolution={resolution} frames={1}>
      <color attach="background" args={[scenePalette.voidDeep]} />
      <Lightformer
        form="rect"
        intensity={2.4}
        color={scenePalette.text}
        scale={[10, 2.2, 1]}
        position={[0, 5.5, -1]}
        rotation-x={Math.PI / 2}
      />
      <Lightformer
        form="rect"
        intensity={2.2}
        color={scenePalette.cyan}
        scale={[0.5, 9, 1]}
        position={[-6, 1, 0.5]}
        rotation-y={Math.PI / 2}
      />
      <Lightformer
        form="rect"
        intensity={2}
        color={scenePalette.violet}
        scale={[0.5, 9, 1]}
        position={[6, 1, 0.5]}
        rotation-y={-Math.PI / 2}
      />
      <Lightformer
        form="rect"
        intensity={1.4}
        color={scenePalette.silver}
        scale={[9, 0.22, 1]}
        position={[0, 1.4, 6]}
      />
      <Lightformer
        form="ring"
        intensity={0.9}
        color={scenePalette.silver}
        scale={3}
        position={[0, 0.5, -7]}
      />
    </Environment>
  );
}
