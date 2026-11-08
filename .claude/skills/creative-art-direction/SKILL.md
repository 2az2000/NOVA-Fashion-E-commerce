---
name: creative-art-direction
description: Use when designing or restyling any NØVA section, page, component or image — layout composition, typography, colour, editorial treatment, imagery, or judging whether a design looks generic. Translates the "Instrument" concept into implementation and keeps visual consistency.
---

> **Updated 2026-11-08 (D-028).** `DESIGN.md` is authoritative: warm, classical, photographic. Where this skill mentions the "Instrument" concept, cyan scan lines or viewfinder corners, ignore it. Every product image must be a real photograph with no visible third-party logo.

# NØVA creative art direction

## Scope
Composition, typography, colour use, imagery, editorial layout, brand motifs, visual review.
Motion choreography → `gsap-motion`; 3D look → `threejs-r3f` (but the art rules here still apply).

## Read first
`docs/ART_DIRECTION.md` (concept, materials, composition rules, anti-patterns, checklist) ·
`DESIGN.md` (tokens, type scale, components, forbidden list) · `docs/DESIGN_SYSTEM.md` (what exists) ·
`docs/VISUAL_REFERENCES.md` (patterns; never templates).

## Workflow
1. **State the camera.** Name the section's metaphor (establishing shot, spread, lineup, film strip,
   credits). It must differ from the neighbouring sections.
2. **Pick one focal element** and one counterweight. Sketch on the 12-col grid: start/end columns
   for each block at desktop, then recompose for 8-col and 4-col (see `docs/RESPONSIVE_STRATEGY.md`).
3. **Set type.** One display size, one body size, one label size per block. Display uppercase,
   tight; data in mono; body ≤ 38ch.
4. **Apply motifs sparingly.** Viewfinder corners, technical labels, scan line, indices — max two
   motifs per block.
5. **Colour check.** Only semantic tokens. Cyan/violet are light (lines, rims, focus), < 5% of pixels.
6. **Imagery.** Product imagery = tech-flat placeholders (`MediaImage`) until photography exists.
   Editorial/campaign imagery = studio renders (`features/studio/shots.ts` +
   `scripts/render-concepts.mjs`), on-grade and labelled "Concept render".
7. **Review** with Playwright screenshots at 1440, 1024, 390 against the checklist below.

## Commerce-first (milestone 2)
- Catalog, PDP, cart, checkout and account pages are calmer than editorial pages (regular grids,
  smaller type steps, hover/reveal motion only). Editorial pages keep asymmetry and scale contrast.
- Product imagery is the tech-flat placeholder system (`MediaImage`), never 3D renders presented as
  photographs. Renders appear only as labelled editorial imagery.
- Compose Persian layouts deliberately (`docs/I18N.md` §3) — not a mirrored afterthought.

## Rules
- Reuse existing components before creating new ones; new visual primitives go into
  `src/components/shared` and get a row in `docs/DESIGN_SYSTEM.md`.
- Never: centred hero stacks, rounded cards, shadows, glass, gradient fills, neon text, emoji,
  marquees, icon-feature grids, stock lifestyle images.
- Text over imagery/3D needs a guaranteed scrim zone with ≥ 4.5:1 contrast.
- Copy voice: terse, technical, poetic. Product codes `N-0x`; chapters `Chapter 01 — Null Space`.

## Quality checklist (Visual Gate)
- [ ] One focal point per viewport (squint test)
- [ ] ≥ 30% void; accents < 5%
- [ ] Type hierarchy per DESIGN.md; ≤ 3 sizes per block; mono for data
- [ ] Composition differs from previous section; snaps to grid lines
- [ ] Mobile is recomposed, not shrunk
- [ ] Nothing on the forbidden list; nothing that looks like a template
