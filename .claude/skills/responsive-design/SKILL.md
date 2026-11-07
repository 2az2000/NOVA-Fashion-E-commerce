---
name: responsive-design
description: Use when building or adjusting layouts, typography, navigation or 3D behaviour across breakpoints in NØVA, handling touch input, or checking layout integrity from 320px to 2560px. Desktop-first composition with intentional mobile recomposition.
---

# NØVA responsive design

## Scope
Breakpoint behaviour, fluid type, grid recomposition, navigation modes, touch interaction,
responsive 3D quality, mobile performance.

## Read first
`docs/RESPONSIVE_STRATEGY.md` (device classes + behaviour matrix) · `DESIGN.md` §2–3 (type scale,
grid, breakpoints) · `docs/3D_PIPELINE.md` §4 (tiers).

## Workflow
1. **Compose desktop** (1440×900) on the 12-col grid.
2. **Recompose** for tablet (8 col) and mobile (4 col): decide what moves, what drops, what changes
   order — write it in the behaviour matrix if it is a new section.
3. **Code mobile-first** Tailwind classes, adding `md:`, `lg:`, `2xl:` overrides. Use logical
   properties (`ps-`, `me-`, `start-`).
4. **Fluid type** from the scale classes; never ad-hoc `text-[7vw]`.
5. **Touch pass:** targets ≥ 44px primary / ≥ 24px secondary; no hover-only content; canvas
   `touch-action: pan-y`; horizontal scrollers use native scroll-snap.
6. **3D pass:** confirm tier mapping and garment framing per aspect (scene reads viewport aspect;
   portrait = centred-high garment).
7. **Verify** with Playwright screenshots at 320, 390, 768, 1024, 1440, 1920 and landscape phone
   844×390.

## Rules
- Heights: `svh` for full-screen stages; reserve aspect ratios for all media.
- No horizontal page overflow at any width (`overflow-x: clip` on `body` is a safety net, not a fix).
- Hide only decorative elements on small screens; never hide content or actions.
- Lenis, pointer parallax and scrubbed horizontal scroll are desktop-pointer features only.

## Quality checklist
- [ ] Composition intentional at every class (not scaled down)
- [ ] Longest display word fits 320px; body ≥ 15px
- [ ] No overflow, no CLS, no overlapping text
- [ ] Touch targets and no hover-only info
- [ ] 3D tier correct; mobile frame rate ≥ 30fps
