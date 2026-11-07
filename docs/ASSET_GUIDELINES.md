# Asset acquisition guidelines

Standards, naming, budgets and the asset register: `../ASSETS.md`.

## 1. Acquisition rules

1. Inspect whether a suitable asset can be sourced **with a verifiable licence** first.
2. If the source requires authentication, payment, or manual download, do not pretend it was
   downloaded. Instead: record the URL, describe the intended asset, specify format/requirements,
   build a procedural or rendered stand-in, and make it swappable (data-driven paths).
3. Never use stock imagery of other brands' clothing as NØVA merchandise. Concept imagery is always
   flagged `isConcept: true` and labelled in UI.
4. Automated scraping of stock sites is not permitted (bot protection, terms of service). Curation is a
   manual, human task — the register records who selected what.

### Session note (2026-11-04)

Unsplash's JSON search endpoint now requires authorization, and scraping its HTML search is not
acceptable, so no stock photography was acquired. Decision D-011: all prototype imagery is original
concept renders from the in-repo studio. This gives clear ownership and a consistent grade.

## 2. 3D sources

| Source | URL | Licence model | Access | Use for NØVA |
| --- | --- | --- | --- | --- |
| Sketchfab | https://sketchfab.com/ | Per model: CC0, CC-BY, CC-BY-NC (non-commercial — **reject**), Standard/Editorial (store) | Login required to download → manual | Reference garments, accessories; only CC0/CC-BY/Standard |
| Poly Haven | https://polyhaven.com/ | CC0 for all assets | Direct download / public API | HDRIs, concrete and metal textures if procedural ones need replacing |
| ambientCG | https://ambientcg.com/ | CC0 | Direct download | Concrete, fabric, metal PBR texture sets |
| BlenderKit | https://www.blenderkit.com/ | Royalty Free / CC0 per asset; account + add-on | Manual, inside Blender | Environment kit-bashing |
| Blender | https://www.blender.org/ | GPL tool; output is ours | Desktop app | Modelling, retopology, baking, GLB export |
| CLO 3D | https://www.clo3d.com/ | Commercial licence (subscription) | Desktop app | Pattern-accurate garment simulation → GLB |

Recording template per downloaded asset: original URL · creator · licence · commercial use (Y/N) ·
modification (Y/N) · format · polycount/texture size · optimisation status · date · selected by.

## 3. Photography sources (future, manual curation)

| Source | URL | Licence | Caveats |
| --- | --- | --- | --- |
| Unsplash | https://unsplash.com/ | Unsplash License: free commercial use and modification, attribution appreciated, no selling unaltered copies, no compiling a competing service. Unsplash+ items use a separate licence | No model/property releases guaranteed; check for visible logos |
| Pexels | https://www.pexels.com/ | Pexels License: free commercial use, modification allowed, no selling unaltered copies, no implying endorsement by depicted people | Same release caveats |
| Behance / Pinterest | https://www.behance.net/ · https://www.pinterest.com/ | Copyright of the authors | **Moodboard only**, never a source of shipped assets |

Search starting points for the curator (filter "free" licence only): `techwear studio`,
`oversized black coat editorial`, `monochrome menswear studio`, `brutalist architecture fashion`,
`technical outerwear`. Selection criteria: oversized unisex silhouettes, monochrome outfits, dramatic
low-key light, minimal futuristic environments; reject warm grades, smiling commerce poses, logos.

**Shot list for a real campaign (replaces concept renders):**

| Slot | Current concept render | Real asset spec |
| --- | --- | --- |
| Collection key 01 | `images/collections/ch01-null-space_key-01.jpg` | 4:5, ≥ 2400px tall, full-length oversized look, brutalist location, hard rim light |
| Collection key 02 | `images/collections/ch01-null-space_key-02.jpg` | 3:4 detail, fabric + hardware macro |
| Product N-01…N-04 | `images/products/*` | Ghost-mannequin on void backdrop, front + back per colour, 4:5, 3000px |
| Lookbook 01…05 | `images/lookbook/*` | 3:4 portrait, full look, consistent lighting setup |
| Campaign film | none | 16:9 + 9:16 cuts, 15–30s loop, H.264 + AV1, muted |

## 4. Motion and shader resources

| Resource | URL | Licence position | How we use it |
| --- | --- | --- | --- |
| Codrops | https://tympanus.net/codrops/ | Demo repos are usually MIT — check each repo | Technique study; original implementation |
| three.js examples | https://threejs.org/examples/ | MIT | Reference for material/attribute techniques |
| Shadertoy | https://www.shadertoy.com/ | Default CC BY-NC-SA 3.0 unless stated → **non-commercial** | Inspiration only; never paste code |
| vertexshaderart | https://www.vertexshaderart.com/ | Per-author, often unspecified | Inspiration only |
| GSAP | https://gsap.com/ | GSAP standard no-charge licence (all plugins free) | Runtime dependency |
| react-spring | https://www.react-spring.dev/ | MIT | Not used (GSAP owns motion) |

## 5. Handover for manual actions

When a human acquires an asset: drop the master into the design archive, export per `ASSETS.md`,
replace the path in the relevant mock DTO (`src/data/mock/*`), flip `is_concept` to `false` only for
real product photography, update the register row, and run `npm run check`.
