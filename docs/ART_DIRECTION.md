# Art direction

> **Superseded 2026-11-08 (D-028).** The "Instrument" concept was replaced by the warm, photographic direction in `DESIGN.md`. Kept as a record of the earlier direction; the code it describes is in git history before that date.

## Concept: FUTURISTIC DIGITAL FASHION / PREMIUM EXPERIMENTAL COMMERCE

**"The Instrument."** NØVA's world is a vast, dark, brutalist hall where garments float, suspended
and empty, inside a chrome aperture. A single instrument examines them: rim lights trace their
silhouettes, a cyan line scans them, readouts measure them. The visitor is the operator of that
instrument. Commerce is the moment the specimen is released to you.

Three materials define the world:

| Material | In 3D | In UI |
| --- | --- | --- |
| **Void fabric** — matte black technical textile with a faint sheen | `MeshPhysicalMaterial` with sheen, procedural ripstop normal, rim-lit | Void backgrounds, black product wells |
| **Liquid chrome** — polished, slightly rippling metal | Portal ring, zipper pulls, aglets; reflects studio lightformers | Silver hairlines, metal icon tint, wordmark sheen |
| **Raw concrete** — heavy, cut, unornamented | Instanced monoliths receding into fog | Radius 0, hard grid, hairline rules, slab-like blocks |

Signal light (cyan) and rim light (violet) are the only colours, used as *light*, never paint.

## Milestone 2: commerce first

The instrument now serves a store. Rules added on 2026-11-07:

- **3D is the brand moment, not the product.** The hall, aperture and floating garment live in the
  home hero (and campaign imagery from the studio). Product pages show product imagery — today the
  tech-flat placeholders, later photography.
- **Catalog pages are calmer than editorial pages.** Grids are regular (no staggered baselines),
  type sizes step down, motion is limited to hover and reveal. Editorial pages (home sections,
  collections, lookbook, about) keep asymmetry and scale contrast.
- **Every editorial moment ends in a product.** Each campaign/collection block links to shoppable
  products within one interaction.

| Page | Treatment |
| --- | --- |
| Shop / category / search | Header band with category title + count, filter rail, regular 2/3/4-col grid |
| PDP | Gallery 7 cols, sticky info 5 cols; spec-sheet details; related as a horizontal rail |
| Collection | Editorial spread header (existing CollectionShowcase language), then the grid |
| Cart / checkout / account | Quiet: void background, panels, one primary action per view, no 3D, no parallax |
| Info pages | Long-form editorial: 8-col measure, mono section indices, accordion for FAQ |

## Composition rules

1. **Asymmetry with intent.** Primary object off-centre (≈ 60/40); counterweight with type mass on
   the opposite side. No centred hero stacks.
2. **Scale contrast.** Pair one monumental element (12vw display type or a full-bleed render) with
   tiny precise mono labels. Avoid mid-sized everything.
3. **Void is material.** At least 30% of every viewport is empty dark space. Sections breathe with
   `--nv-section` rhythm.
4. **Grid discipline, grid breaking.** Everything snaps to the 12-col grid; compositions break it
   with offsets (start at col 2, 7, 9), overlaps (type over image), and vertical staggers — never
   with random positioning.
5. **Each section a different camera.** Hero = wide establishing shot; collection = editorial spread;
   products = specimen lineup; lookbook = film strip; footer = closing credits. Never repeat a layout
   in consecutive sections.
6. **Type as architecture.** Display words are set large enough to behave like walls; they can be
   cropped by the viewport edge but never by other text.

## Section treatments (homepage)

| Section | Camera / metaphor | Key move |
| --- | --- | --- |
| Hero | Establishing shot inside the hall | Garment in chrome aperture, scan sequence, giant "ORDINARY." |
| Collection — Chapter 01 *Null Space* | Magazine spread | Oversized split title, two offset renders, spec column |
| Featured — Specimens | Lab lineup | Four specimen frames with staggered baselines, scan-wipe hover |
| Lookbook — *Signal* | Film strip | Horizontal scroll of looks with frame counters, outline type ghosting behind |
| Footer | Closing credits | Full-width chrome wordmark, credits-style columns, Persian line |

## Imagery direction (concept renders and future photography)

- Low-key lighting, single soft key + cyan/violet rim, deep falloff to void.
- Garments empty or on an implied body; no faces required. For future photography: oversized
  silhouettes, monochrome outfits, technical outerwear, studio or brutalist locations, hard light.
- Grade: near-monochrome, cool shadows, highlights neutral. No warm tones, no lens flare, no bokeh
  clichés.
- Never: unrelated lifestyle stock, smiling-at-camera commerce shots, busy backgrounds, colour props.

## Anti-patterns (reject in review)

Generic SaaS hero (centred headline + 2 buttons + mockup) · rounded card grids · glassmorphism ·
gradient blobs · neon glow text · emoji/icon feature rows · uncontrolled glitch/RGB split · marquee
of brand names · stock "fashion" collages · decorative animation that has no state meaning.

## Review checklist (Visual Gate)

- [ ] Squint test: one clear focal point per viewport
- [ ] ≥ 30% void space; accents < 5% of pixels
- [ ] Type: ≤ 3 sizes per block, display tracking/leading per DESIGN.md, mono for all technical data
- [ ] Composition differs from the previous section
- [ ] Every image is on-grade (monochrome, cool, rim-lit) and labelled concept if not real product
- [ ] Motion supports hierarchy (light → matter → type); nothing loops without reason
- [ ] Looks deliberate at 390px, not just shrunk
