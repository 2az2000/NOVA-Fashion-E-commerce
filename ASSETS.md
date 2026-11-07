# NØVA Asset Standards & Register

Acquisition strategy and source research: `docs/ASSET_GUIDELINES.md`. 3D production workflow:
`docs/3D_PIPELINE.md`.

## 1. Folder structure (`public/assets/`)

```
3d/hero/            GLB used by the hero scene (none yet; garment is procedural)
3d/products/        Per-product GLBs for future viewers/configurator
3d/environment/     Architecture/environment GLBs
images/hero/        Hero static posters (fallback when WebGL is unavailable / low tier)
images/campaigns/   Campaign key visuals
images/collections/ Collection showcase imagery
images/products/    Product imagery: one file per product × colour × view
images/lookbook/    Lookbook frames
textures/{fabric,metal,particles}/  Tiling textures (KTX2 preferred)
videos/             Campaign films (none yet)
fonts/              Only fonts that cannot come from next/font (none yet)
icons/              Brand SVG marks
```

Folders are created when the first asset of that kind is added — no empty placeholder folders.

## 2. Naming

`<subject>_<variant>_<view>[@<density>].<ext>`, lowercase kebab inside segments.

- Products: `n01-void-shell-parka_void_front.jpg`, `n01-void-shell-parka_void_back.jpg`
- Campaign / lookbook: `ch01-null-space_key-01.jpg`, `ch01-look-03.jpg`
- Posters: `hero-poster_desktop.jpg`, `hero-poster_mobile.jpg`
- GLB: `n01-void-shell-parka_lod0.glb`, `..._lod1.glb`
- Textures: `ripstop_normal_1k.ktx2`, `ripstop_orm_1k.ktx2`

## 3. Formats and budgets

| Asset | Source format | Delivered | Budget |
| --- | --- | --- | --- |
| Photography / renders | JPEG q≥90 or PNG master, ≥ 2400px long edge | AVIF/WebP via `next/image` | ≤ 250 KB per delivered image at 1x desktop |
| Hero poster | JPEG master 2560×1440 / 1080×1920 | AVIF/WebP via `next/image`, `priority` | ≤ 180 KB delivered |
| GLB (hero) | GLB, Draco or Meshopt + KTX2 textures | Lazy-loaded with the Canvas | ≤ 1.5 MB desktop, ≤ 600 KB mobile LOD |
| GLB (product viewer) | same | Loaded on demand only | ≤ 2.5 MB |
| Textures | PNG/EXR masters | KTX2 (UASTC normal, ETC1S colour) | 1K default, 2K only for hero close-ups |
| Video | ProRes / H.264 master | H.264 + AV1 MP4, poster frame | ≤ 4 MB per 10s at 1080p, muted, `playsinline` |
| Icons | SVG | Inline or `next/image` | ≤ 4 KB, stroke 1.5 |

Mobile fallback: every 3D asset has a lighter LOD or a static poster; every video has a poster image
and never autoplays on `Save-Data` or reduced motion.

## 4. Optimisation checklist (per asset)

- [ ] Correct folder and name
- [ ] Master kept outside `public/` (design archive), delivered file optimised
- [ ] Images: exact intrinsic size known, `alt` written, served through `next/image`
- [ ] GLB: `gltf-transform optimize --compress meshopt --texture-compress ktx2`, scale in metres,
      Y-up, origin at garment centre, ≤ 60k triangles hero LOD0
- [ ] Licence verified and recorded below **before** the file is committed

## 5. Licensing rules

- Never assume a free download is commercially usable. Record licence, commercial use and
  modification rights from the source page at download time.
- CC-BY assets require visible credit (footer credits page) — prefer CC0 / owned assets.
- Stock photos of people: Unsplash/Pexels licences do not include model or property releases;
  never present them as NØVA merchandise, never use identifiable people in ads without releases.
- Concept renders produced by this repo are owned by NØVA and must still be labelled as concept
  imagery (`isConcept: true` in data, “Concept render” label in UI) until real products exist.

## 6. Asset register

Status legend: **owned** (produced in-repo) · **licensed** · **pending** (planned, not acquired).

| Asset | Path | Source | Creator | Licence | Commercial | Modify | Format | Status | Optimisation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Procedural hero garment (N-01 parka) | `src/features/garments/geometry/*` | Generated in code | NØVA | Owned | Yes | Yes | Runtime BufferGeometry | owned | 1 draw call, merged |
| Chrome portal, architecture, particles | `src/features/hero/scene/*` | Generated in code | NØVA | Owned | Yes | Yes | Runtime | owned | Instanced where repeated |
| Studio lighting environment | `src/features/garments/scene-environment.tsx` | Drei `Lightformer` (no HDRI download) | NØVA | Owned | Yes | Yes | Runtime cube map | owned | Rendered once |
| Ripstop fabric normal | generated at runtime (`fabric-texture.ts`) | Canvas-generated | NØVA | Owned | Yes | Yes | DataTexture | owned | 256² tiling |
| Product concept renders (N-01…N-04, used as `editorial` gallery images only) | `public/assets/images/products/*` | `/studio` route → `scripts/render-concepts.mjs` | NØVA | Owned (concept) | Yes | Yes | JPEG q92 | owned | via next/image |
| Product placeholder art (tech-pack flats, all products) | `src/features/products/placeholder/*` | Generated in code (SVG) | NØVA | Owned (placeholder) | Yes | Yes | Inline SVG | owned | 0 bytes of image transfer |
| Campaign / collection / lookbook renders | `public/assets/images/{campaigns,collections,lookbook}/*` | same | NØVA | Owned (concept) | Yes | Yes | JPEG q92 | owned | via next/image |
| Hero posters | `public/assets/images/hero/*` | same | NØVA | Owned (concept) | Yes | Yes | JPEG q92 | owned | via next/image |
| Fonts: Space Grotesk, Sora, JetBrains Mono, Vazirmatn | via `next/font/google` (self-hosted at build) | Google Fonts | Various | SIL OFL 1.1 | Yes | Yes | WOFF2 | licensed | Subset, variable |
| Editorial photography (campaign people shots) | — | See `docs/ASSET_GUIDELINES.md` §3 | — | — | — | — | — | **pending** | — |
| Realistic garment GLBs | — | Blender / CLO 3D production (see `docs/3D_PIPELINE.md`) | — | — | — | — | GLB | **pending** | — |
| Campaign film | — | Commission | — | — | — | — | MP4 | **pending** | — |

Exact file-by-file listing of generated renders is maintained in `scripts/concept-shots.json`
(each entry: shot id → output path) and regenerated with `node scripts/render-concepts.mjs`.

## 7. Placeholder imagery policy (milestone 2, D-018)

- No NØVA product photography exists. Every product image is `source: "placeholder"` with
  `url: "placeholder:{shape}/{type}"` and is drawn by `MediaImage` as a tech-pack flat stamped
  *Placeholder — photography pending*.
- 3D concept renders are never presented as product photographs; they appear only as `editorial`
  images (`source: "owned"`, labelled *Concept render*) and in campaigns.
- Replacing a placeholder: add the file under `public/assets/images/products/`, set `url` and
  `source: "owned" | "licensed"` (+ `license`, `attribution`), register it in §6.
- Never scrape competitor imagery; never claim a licence without verification.
