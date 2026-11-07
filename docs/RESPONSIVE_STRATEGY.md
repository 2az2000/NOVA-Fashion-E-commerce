# Responsive strategy

Desktop-first *composition*, mobile-first *engineering*: we design the cinematic desktop frame first,
then **recompose** (not shrink) for each class. CSS is written with Tailwind's min-width breakpoints.
Skill: `.claude/skills/responsive-design`.

## Device classes

| Class | Width | Grid | Typical input |
| --- | --- | --- | --- |
| Large desktop | ≥ 1536 (`2xl`), ≥ 1920 (`3xl`) | 12 col, content max 1840px | Mouse/trackpad |
| Desktop | 1024 – 1535 (`lg`, `xl`) | 12 col | Mouse/trackpad |
| Tablet | 768 – 1023 (`md`) | 8 col | Touch (+ pointer) |
| Mobile | 380 – 767 (`xs`–`sm`) | 4 col | Touch |
| Small mobile | < 380 | 4 col, margin 16px | Touch |

## Behaviour matrix

| Area | Large desktop / Desktop | Tablet | Mobile | Small mobile |
| --- | --- | --- | --- | --- |
| Hero composition | Garment centre-right (≈ 60%), headline bottom-left spanning 7–8 cols, support + CTAs bottom-right, readouts top-right | Garment centred slightly right, headline across 6 cols, support below | Garment centred in upper 58% of the stage, headline at bottom, CTA full width | Same as mobile; readouts reduced to one line; display size floor 4.25rem |
| Hero 3D tier | `high` (≥ 1280 + 8 cores) / `medium` | `medium` | `low` | `low` / poster |
| Particles / architecture | Full | Reduced | Minimal | Minimal |
| Pointer parallax | On | Off for touch | Off | Off |
| Garment hover | Rotation bias + label | Tap → preview | Tap → preview | Tap → preview |
| Hero scroll | 170svh sticky + dolly | 140svh | 140svh | 140svh |
| Navigation | Indexed links centre | Menu sheet | Menu sheet | Menu sheet |
| Collection | Spread: big image cols 1–7, small image cols 9–12 offset down, title overlaps | 8-col stack with offset | Stacked; title above images; small image inset at 70% width end-aligned | Same |
| Featured products | 4 columns, staggered baselines + scrub | 2 columns | 2 columns (compact) | 1 column below 380 |
| Lookbook | Sticky horizontal scrub | Native scroll-snap carousel | Native scroll-snap carousel, 82vw frames | 88vw frames |
| Footer | 12-col credits, full-width wordmark | 2-col | Stacked | Stacked |

## Typography

All display sizes are fluid `clamp()` (see `DESIGN.md` §2) with mobile floors chosen so the longest
word (`ORDINARY.`) fits 320px. Body copy never below 15px; labels never below 11px when they carry
meaning.

## Touch

- Targets ≥ 44×44 for primary actions; ≥ 24×24 for swatches with 8px spacing.
- No hover-only information: card alt views reachable through swatches/preview; garment label is also
  the hotspot button.
- The canvas sets `touch-action: pan-y` and never calls `preventDefault` → vertical scroll is never
  blocked. No pinch/drag gestures on the hero.
- Lenis is disabled on touch (`syncTouch: false` and not initialised for coarse pointers).

## Layout integrity

- Use `svh` for hero heights (avoids mobile URL-bar jumps); `dvh` never for layout.
- Every media element reserves its aspect ratio (`aspect-[4/5]` etc.) → CLS ≈ 0.
- Test widths: 320, 360, 390, 768, 1024, 1280, 1440, 1920, 2560; plus landscape phone 844×390
  (hero switches to the tablet composition when height < 500px).
