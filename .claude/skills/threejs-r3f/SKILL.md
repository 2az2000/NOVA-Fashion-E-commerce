---
name: threejs-r3f
description: Use for any Three.js / React Three Fiber / Drei work in NØVA — hero scene, garments (procedural or GLB), materials, shaders, lighting, camera, particles, 3D interaction, quality tiers, WebGL fallbacks, and the concept-render studio.
---

> **Retired 2026-11-08 (D-028).** NØVA no longer ships Three.js. Do not add 3D or illustrated product imagery unless the owner asks for it again.

# NØVA Three.js / R3F

## Scope
Role (milestone 2): the home hero and editorial/campaign imagery from the studio. 3D never
replaces the product gallery. Everything under `src/features/hero/scene`, `src/features/garments`, `src/features/studio`,
`src/config/quality.ts`, and GLB assets in `public/assets/3d`.

## Read first
`docs/3D_PIPELINE.md` (composition, tiers, GLB swap, fallbacks) · `MOTION.md` §2 + §8 (ownership,
3D interaction) · `docs/PERFORMANCE_GUIDELINES.md` (budgets).

## Workflow
1. **Decide procedural vs asset** (3D_PIPELINE §1). Garments that must look real → GLB pipeline;
   abstract/architectural → procedural.
2. **Build pure first.** Geometry in a pure builder function (testable: finite positions, expected
   bounds). Materials in a factory that returns the material + its shared uniforms.
3. **Compose in R3F.** One component per scene part. Create with `useMemo`, dispose in `useEffect`
   cleanup. Repeated meshes → `instancedMesh`.
4. **Animate via signals.** Read `heroSignals` in `useFrame`, damp toward targets with
   `THREE.MathUtils.damp(current, target, λ, delta)`. Never `setState` in `useFrame`, never allocate
   per frame, never let GSAP tween Three objects directly.
5. **Interaction.** R3F pointer events on the mesh (`onPointerOver/Out/onClick`) with
   `eventSource` = hero container. Mirror every 3D action in a DOM control. Set cursor via
   `document.body.style.cursor` and reset on unmount.
6. **Tier it.** Read `useQualityTier()`; scale segments, counts, DPR, env resolution. Test `low`.
7. **Measure.** `?debug=3d` → check `renderer.info` draw calls/triangles against budgets.
8. **Re-render concept imagery** if a garment/material changed (`node scripts/render-concepts.mjs`)
   and review the output images.

## Rules
- Canvas is client-only and lazy (`import()` after capability check). Never import three in Server
  Components, the header, or shared components.
- No CubeCamera, MeshReflectorMaterial, shadow maps, or postprocessing without a decision-log entry.
- Lighting = `SceneEnvironment` lightformers + key + two rims. Do not add lights casually; each costs
  every frame.
- Shader injection via `onBeforeCompile` must keep three's chunks intact (string replace on known
  `#include` markers) and set `customProgramCacheKey`.
- Colours come from `src/features/garments/materials/palette.ts` (mirrors design tokens).
- `touch-action: pan-y` on the canvas; never block scroll.
- Error boundary → poster fallback. Reduced motion → `frameloop="demand"`, final state.

## Quality checklist
- [ ] Draw calls ≤ 15, triangles within tier budget
- [ ] All geometries/materials/textures disposed; no per-frame allocations
- [ ] Works at `low` tier and with WebGL disabled (poster)
- [ ] Interaction has DOM parity; scrolling never blocked on touch
- [ ] Silhouette reads clearly against void (rim light), garment is the focal point
- [ ] Concept renders regenerated and reviewed if visuals changed
