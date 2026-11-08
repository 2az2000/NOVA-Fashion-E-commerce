# 3D pipeline

> **Superseded 2026-11-08 (D-028).** The 3D hero, procedural garments and render studio were removed at the owner's request. Kept as a record of the earlier direction; the code it describes is in git history before that date.

Skill: `.claude/skills/threejs-r3f`. Asset formats/budgets: `../ASSETS.md` §3.

## 1. Hybrid strategy

| Use procedural Three.js geometry for | Use produced assets (Blender / CLO 3D → GLB) for |
| --- | --- |
| Portal ring, tick dial, backlight disc | Realistic garments with true pattern pieces and seams |
| Brutalist monoliths, floor (instanced) | Complex fashion models, accessories |
| Particles | High-detail environment pieces |
| Temporary garments (current N-01…N-04 concept garments) | Product-accurate viewers and configurator |

Production workflow (future): **Blender / CLO 3D → export glTF → `gltf-transform optimize` →
GLB in `public/assets/3d/**` → `useGLTF` in R3F → GSAP drives `heroSignals` → Next.js lazy chunk.**

## 2. Current procedural garment system (`src/features/garments`)

- `geometry/surface.ts` — parametric helpers: `gridSurface(u×v → point)` and `tubeAlongCurve`
  (variable radius, Frenet frames, open ends). Index buffers, vertex normals.
- `geometry/build-top.ts` — `buildTopGeometry(spec)` composes torso (superellipse cross-section,
  boxy oversized, shoulder yoke closing to neck), drop-shoulder sleeves, collar (`funnel`) or hood
  (open-face shell), optional puffer baffles; folds = layered sines + value noise, stronger toward the
  hem. Parts merged with `mergeGeometries` → **one draw call**. Hardware (zip track, pulls, aglets)
  is built separately → second draw call with chrome material.
- `geometry/build-trouser.ts` — waistband + seat + two wide legs with stacked hem folds + cargo
  pocket slabs.
- `specs.ts` — one `GarmentSpec` per product model (`parka`, `hoodie`, `trouser`, `gilet`).
- `materials/fabric-material.ts` — `MeshPhysicalMaterial` (sheen, optional clearcoat, ripstop normal
  from `fabric-texture.ts`) + `onBeforeCompile` injecting: drape sway (vertex), scan band emissive
  (fragment, world-space Y), backface darkening. Uniforms are shared objects so React never
  re-creates the material.
- `materials/wire-material.ts` — additive `ShaderMaterial` (wireframe) visible only in a band behind
  the scan line.
- Segment counts scale with quality tier (see §4).

## 3. Hero scene composition (`src/features/hero/scene`)

| Component | Contents | Draw calls |
| --- | --- | --- |
| `HeroCanvas` | `<Canvas>` (ACES tone mapping, sRGB, `alpha:false`), quality, `PerformanceMonitor`, error boundary, visibility-driven `frameloop` | — |
| `CameraRig` | fov 30, base `(0, 0.15, 8.6)`; intro dolly, pointer parallax (damped), scroll dolly | — |
| `SceneEnvironment` | Drei `<Environment resolution={tier}>` of `Lightformer`s (key softbox, two strip lights, ring) — no HDRI download | 0 per frame (baked once) |
| `HeroLighting` | Ambient 0.04, key directional, cyan + violet rim directionals | — |
| `Architecture` | Floor plane + instanced monolith colonnade receding into fog (`fog 9 → 26`) | 2 |
| `Portal` | Liquid-chrome torus (vertex ripple), thin outer ring, instanced tick dial, additive backlight disc | 4 |
| `Particles` | `Points` with custom shader (size, phase, drift, pointer push) | 1 |
| `HeroGarment` | `GarmentModel` + wire overlay + hover/click handlers | 3 |

Target: **≤ 15 draw calls**, ≤ 300k triangles on `high`.

## 4. Quality tiers (`src/config/quality.ts`)

| Setting | high | medium | low | static |
| --- | --- | --- | --- | --- |
| Resolved when | ≥ 1280px, fine pointer, ≥ 8 cores | default desktop/tablet | coarse pointer < 768px, ≤ 4 cores, ≤ 4 GB | no WebGL 2, Save-Data, or Canvas error |
| DPR range | 1 – 1.75 | 1 – 1.5 | 1 – 1.25 | — |
| Antialias | on | on | off | — |
| Particles | 2400 | 1200 | 500 | — |
| Monoliths | 18 | 12 | 6 | — |
| Env resolution | 256 | 128 | 64 | — |
| Garment segments (around × height) | 128 × 112 | 96 × 84 | 64 × 56 | — |
| Pointer parallax | on | on | off | — |
| Render | continuous while visible | continuous while visible | continuous while visible | poster image |

Runtime: `PerformanceMonitor` lowers DPR on decline; after 3 flip-flops it falls back one tier.
Reduced motion: any tier renders with `frameloop="demand"` in its final state.

## 5. Swapping in a GLB garment

1. Export from Blender/CLO: Y-up, metres, garment centred at origin, height ≈ 2.2 units for tops to
   match the current framing, applied transforms, one material per fabric.
2. Optimise: `npx @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress ktx2 --texture-size 1024`
3. Place in `public/assets/3d/hero/`, register in `ASSETS.md`.
4. Add `GltfGarmentModel` implementing the same props as `GarmentModel` (`colorway`, `signals`,
   `onHover`, `onSelect`), loading with `useGLTF` (+ `useGLTF.preload` only after hero is visible).
5. Re-use `createFabricMaterial` by replacing the GLB material in a `useMemo` traversal so scan/wire
   effects keep working.
6. Keep the procedural garment as the `low` tier LOD if the GLB exceeds the mobile budget.

## 6. Performance rules

No React state in `useFrame`; mutate refs. Memoise geometries/materials and dispose in cleanup.
`frameloop="never"` when the hero is off-screen (IntersectionObserver). No real-time reflections
(`CubeCamera`, `MeshReflectorMaterial`), no shadow maps, no post-processing. Instancing for repeats.
Textures ≤ 1K except hero close-ups.

## 7. Fallbacks

- No WebGL 2 / Save-Data → `HeroPoster` (`next/image`, priority) — rendered by the studio pipeline from
  the real scene, so the static experience matches the live one.
- Canvas throws → error boundary swaps to `HeroPoster` and logs in development.
- JS disabled → poster is in server HTML; intro attributes are never set.

## 8. Concept render studio

`/studio/[shot]` (dev only) renders declarative shots from `features/studio/shots.ts`. Run
`npm run dev`, then `node scripts/render-concepts.mjs [shotId…]`; files are written to the paths in
`scripts/concept-shots.json`. Chrome uses the system GPU via ANGLE; shots wait for
`window.__NOVA_STUDIO_READY` (N frames after load) before capture.

## 9. Debugging

`?debug=3d` logs the resolved tier and renderer info (development only). Use Chrome Performance
panel + `renderer.info` (draw calls, triangles) logged by the debug mode.
