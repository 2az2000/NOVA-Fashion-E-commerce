"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";

import { heroSignals } from "../lib/hero-signals";
import { approach, computeStageLayout, easeInOutCubic } from "../lib/stage-layout";

const PARALLAX_X = 0.45;
const PARALLAX_Y = 0.25;
const INTRO_DISTANCE_FACTOR = 1.45;
const SCROLL_DISTANCE_FACTOR = 0.46;

/** Intro dolly, pointer parallax and scroll push-in (MOTION.md §8, MOTION_SYSTEM.md §1–2). */
export function CameraRig({ parallax, mirrored }: { parallax: boolean; mirrored: boolean }) {
  const camera = useThree((state) => state.camera);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const layout = useMemo(
    () => computeStageLayout(width / height, { mirrored }),
    [width, height, mirrored],
  );
  const look = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const s = heroSignals;
    const snap = s.frozen;
    const scroll = easeInOutCubic(s.scroll);

    const introFactor = THREE.MathUtils.lerp(INTRO_DISTANCE_FACTOR, 1, s.camera);
    const scrollFactor = THREE.MathUtils.lerp(1, SCROLL_DISTANCE_FACTOR, scroll);
    const z = layout.distance * introFactor * scrollFactor;
    const y = THREE.MathUtils.lerp(-0.7, 0.1, s.camera) + scroll * 0.55;

    const allowParallax = parallax && !snap;
    const px = allowParallax ? s.pointer.x * PARALLAX_X * s.idle : 0;
    const py = allowParallax ? s.pointer.y * PARALLAX_Y * s.idle : 0;

    // Scroll needs to feel attached to the wheel → faster damping than parallax.
    camera.position.x = approach(camera.position.x, px, 3, delta, snap);
    camera.position.y = approach(camera.position.y, y + py, 4, delta, snap);
    camera.position.z = approach(camera.position.z, z, 5, delta, snap);

    look.set(layout.stageX * 0.12, 0.08 + scroll * 0.25, 0);
    camera.lookAt(look);
  });

  return null;
}
