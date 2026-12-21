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
  see §7 for how sample photography is handled. Never use identifiable people in ads without releases.

## 6. Asset register

Status legend: **owned** (produced in-repo) · **licensed** · **pending** (planned, not acquired).

| Asset | Path | Source | Creator | Licence | Commercial | Modify | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Product photographs (crops) | `public/assets/images/products/*` | Pexels; the photo id for each file is in `scripts/import-photos.mjs` and on the image record (`attribution`) | Various Pexels photographers | Pexels License | Yes | Yes | **licensed (sample)** |
| Hero figure | `public/assets/images/hero/hero-figure.webp` | Pexels 7760027, backdrop removed and skirt extended by script | Pexels photographer | Pexels License | Yes | Yes | **licensed (sample)** |
| Lookbook and editorial photographs | `public/assets/images/{lookbook,editorial}/*` | Pexels (ids in the script) | Various | Pexels License | Yes | Yes | **licensed (sample)** |
| Fonts: Bricolage Grotesque, Instrument Sans, Vazirmatn | `next/font/local` (woff2 in `src/styles/fonts/`, D-048) | Google Fonts (downloaded once) | Various | SIL OFL 1.1 | Yes | Yes | licensed |
| Real NØVA product photography | — | Commission | — | — | — | — | **pending** |
| Rail cut-outs | `public/assets/images/rail/*_front.webp` | Cut from that product's own Pexels photograph by `scripts/make-rail-cutouts.mjs` | Various Pexels photographers | Pexels License | Yes | Yes | **licensed (sample)** |

Regenerate every file with `node scripts/import-photos.mjs`.

## 7. Sample photography policy (D-028)

Decision by the owner, 2026-11-08: illustrated and 3D product imagery is gone, and the prototype
uses real photographs from Pexels. Terms were read from https://www.pexels.com/license/ on that
date: use and modification are free, attribution is not required.

What that licence does **not** give, and how the prototype handles it:

- **The clothes are not NØVA's.** The photographs show other people's garments. The footer, the
  announcement line and every product gallery say the store is a prototype with sample photography.
- **No implied endorsement.** Pexels forbids implying that people in a photo endorse your product,
  and offers no model or property releases. Product crops avoid faces. Lookbook images show people
  from behind, cropped or turned away.
- **No third-party marks.** Photos with a visible logo (Nike, Zara, Longchamp and similar) were
  rejected. Check any new image at full size.
- **Do not launch on these images.** Before selling anything, replace them with NØVA's own
  photography: add the file, update `url`, `source` and licence fields, and update §6.
- A product only offers colours that were photographed. Never recolour a photograph to invent one.
- Never scrape competitor imagery; never claim a licence without verification.

## 8. Rail cut-outs (D-033)

`scripts/make-rail-cutouts.mjs` writes `public/assets/images/rail/{slug}_front.webp`: 800×1240 (the
component's 200×310 canvas at 4×), alpha, at most 150 KB, the hook's entry point at (100, 34),
shoulders scaled to 132 units (jackets 142) and shrunk until the whole garment is inside the canvas.
Landmarks and cuts per piece live in `scripts/rail-landmarks.json`. The page loads these files as they
are (`unoptimized`): the shade and shadow masks use the same URL, so photo and mask never differ.
Only a photograph of the garment alone, with no logo, is cut. Where the photograph has its own wooden
hanger the cut-out keeps it (`hanger: true`, data `rail.hanger: "photographed"`); the others are
`"drawn"`. A piece with a fringe, a stray pixel or a broken hem leaves the pool (the n02 trench did).
Back and side files are added only when a real photograph of that view exists. QA: `--qa <dir>` writes
a contact sheet. The sample-photography note stays until these are replaced with NØVA's own pictures.

Pool today: n03 denim chore jacket, n11 white tee (flat lay), n12 black tee, and four linen pieces
from one plain-wall shoot (n32 navy short-sleeve shirt, n33 ecru overshirt, n34 black button vest,
n35 white collarless shirt).
