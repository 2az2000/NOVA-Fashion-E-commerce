# NØVA Motion System

Motion is quiet and CSS-only, with one deliberate exception: the homepage hero's WebGL layer (D-029).
GSAP, ScrollTrigger, SplitText and Lenis were removed on 2026-11-08 (D-028).

## Rules

1. **Purpose first.** Motion confirms an action or softens a state change. If removing it loses
   nothing, remove it.
2. **What exists:** hero entrance (`animate-rise`, opacity + translate), card cross-fade to the
   second photograph, gentle image scale on hover, drawer and dialog transitions, header hide/show.
3. **Native scrolling.** No scroll-jacking and no smooth-scroll library.
4. **Properties:** `opacity` and `transform` only. Never `visibility` for reveals.
5. **Reduced motion:** the global rule in `src/styles/base.css` collapses every duration.
6. **Hover** applies only on `(hover: hover)` devices, and nothing is reachable through hover alone.

Tokens: `--ease-out-expo`, `--ease-out-soft`, `--ease-in-out-nv` in `src/styles/tokens.css`.

## Hero WebGL layer (D-029)

Raw WebGL2 in `src/features/hero/gl`, no library, loaded as a separate chunk 1.1 s after first paint.

| Effect | How |
| --- | --- |
| Living cloth | The photograph's hem, train and hair are displaced by flowing noise; the silhouette moves with them |
| Moving studio light | A broad, low-gain relight of the photo from its own luminance, plus a light pool and letter shadows that follow the pointer |
| Silk | A real 3D mesh on a tilted orbit. Its back half is drawn before the wordmark and its front half after the figure, so it weaves through both |
| Depth | Letters, figure and silk move by depth with the pointer; on scroll the word parts around the figure |

Rules:

- The cloth must still look like the photograph. Keep relight gain low; a glossy coat is a bug.
- No WebGL layer under reduced motion, Save-Data, fewer than 4 cores or without WebGL2.
- It pauses off-screen and on hidden tabs, and falls back to the static hero if the context is lost.
- It adds no content and takes no input (`pointer-events: none`).

## The Edit (D-031)

Two restrained effects around the lead photograph; the section is a server component and is
complete without them. One small client wrapper (`edit-motion.tsx`), maths in
`features/products/lib/edit-motion.ts` (unit-tested), CSS utilities `edit-*` in `base.css`.

| Effect | How |
| --- | --- |
| Staged arrival | When 25% of the photograph is first seen (observer on the fixed-size plate): the photograph settles (opacity 0 → 1, scale 1.02 → 1, 1.2 s, `--ease-out-expo`), then the four cards rise one by one (opacity, 1.5 rem rise, 4° of rotateX, 0.8 s each, 90 ms stagger, starting 0.5 s in). Done after 1.9 s |
| Depth tilt | A mouse tilts the photograph up to 3.5° (perspective on its wrapper) with a faint light that follows the pointer; damped, written as CSS variables by a rAF loop that sleeps once settled. Touch and pen never tilt; nothing else on the photograph reacts to hover |

Rules:

- CSS transitions toggled by `data-flow` on the section root: `fold` is set before paint, `opening`
  when seen, then removed with `data-ready="true"`. The markup without JS is the final state.
- The arrival waits (at most 1.2 s) for the lazy photograph to load, so it never settles in blank.
- A section already on screen at hydration, reduced motion, or no IntersectionObserver: no arrival;
  `data-ready` is set at once and nothing is hidden or transformed. Reduced motion also disables
  the tilt.
- Nothing loops or moves by itself after the arrival. No parallax. Cards stay flat (no
  preserve-3d), so clicks are never blocked.

## Category carousel (D-030)

CSS 3D transforms driven by one small rAF loop in `category-carousel.tsx` (no library, no WebGL).
The loop only runs while something is moving and the section is on screen, and it writes CSS
variables, never layout properties. Maths lives in `features/catalog/lib/carousel.ts` and is
unit-tested.

| Behaviour | Rule |
| --- | --- |
| Nothing moves by itself | No auto-advance, so no pause control is needed (WCAG 2.2.2); the only idle motion is a 5 px CSS breathing loop |
| Scroll lean | Scrolling tips the whole row up to 6° (back as it rises into view, forward as it leaves); it never changes the selected card |
| Drag / trackpad | Horizontal, with inertia and a small rubber band at the ends; capture starts only after 8 px so plain clicks still navigate; `touch-action: pan-y` keeps vertical page scroll |
| Click | A side card first comes to the front; the front card follows its link |
| Entrance | Stacked in the middle, then fans out with a 70 ms stagger when 25% visible |
| Reduced motion | No loop, no entrance; controls still move the row (instantly); the breathing loop collapses |

## The Turntable Stage (D-032)

CSS 3D plus one rAF loop (`best-sellers-stage.tsx`); no WebGL, no library. Maths in
`features/products/lib/stage.ts` (unit-tested), CSS utilities `stage-*` in `base.css`. The loop
writes CSS variables (`--angle`, `--tx`, `--ty`, `--lx`, `--ly`, `--gain`, `--shn`, `--shx`); the root
carries `data-flow` (entrance) and `data-phase` (product switch). Everything real (buttons, links,
swatches, the card, the strip) sits outside the 3D rig; the drag surface is a flat plane above it.

| Part | How |
| --- | --- |
| Rig | stage (perspective) → tilt (mouse lean ≤4° Y / ≤2.5° X) → arrive (entrance / switch pose) → turn (`rotateY(angle)`, axis one apothem behind the front face) → faces (`rotateY(k·360/N) translateZ(apothem)`, `backface-visibility: hidden`). Apothem 0.289 plate widths for 3 faces, 0.2 rem for 2, 0 for 1. `--sign` (-1 in RTL) mirrors every rotation, so "next" arrives from the inline end. The reflection is the same photograph mirrored under each face |
| Entrance | At 25% visible, once, about 2 s: light pool fades in, disc spins up, print swings in (−100° → 0, from −16 rem), ghost word drifts, header rises, card settles, strip tiles rise. Waits ≤1.2 s for the lead photograph; a section already on screen at hydration skips it |
| Product switch | Latest click wins, about 1 s: disc turns 140° (direction from the strip index, mirrored in RTL); old print leaves (−75°, −18 rem, 360 ms), faces swap while invisible (waits ≤600 ms for the lead photograph, which is warmed on hover / focus / pointerdown), ghost word and card text cross over, new print swings in; a brass ripple on the rim and a +15% light pulse land at 700 ms |
| Colour | A swatch turns the object to that colour's first photograph by the shortest way (≤180°, ≤120° on a prism), damped by the loop. A colour without a photograph is never offered; the colour shown follows the face on front |
| Drag | `rot += dx / plate width × 150°`; capture after 8 px; `touch-action: pan-y`; release carries a short inertia then snaps to the nearest face; a slab can spin round; a single print only rubber-bands ±6° |
| Pointer light | Mouse only: tilt, a lagging spotlight, a paper-coloured sheen strongest mid-turn, the ghost word as a deeper parallax layer |
| Idle | Nothing moves. No breathing, no autoplay. The loop sleeps when settled, off screen and on hidden tabs; `will-change` is set only while it runs |
| Budget | Four animated layers while the loop runs (light, ghost word, disc, print group); only the entrance also moves the card and strip |
| Reduced motion | No entrance, no transitions, no tilt, light or parallax; product and colour switches cut instantly; drag still works directly and snaps on release |
| No JS | The server markup is the final state: flat first photograph, static disc and ghost word, label card with the link, strip as links |

## The clothes rail (D-033)

CSS 3D plus one rAF loop (`clothes-rail-stage.tsx`); no WebGL, no library. Maths in
`features/products/lib/rail.ts` (unit-tested), CSS utilities `rack-*` in `base.css`. The stage has one
perspective; every piece is one element whose transform is
`translate3d(x, 0, z) rotateY(lean) rotateZ(swing)` about its hook. The loop writes that transform,
`--shade` (darkening of a piece in the stack, a mask shaped like the garment) and, when it changes,
the stacking order. No `filter`, no shadow and no layout property is animated, so photographs stay
sharp and nothing reflows. Nothing moves by itself.

| Part | How |
| --- | --- |
| Open | The first time the rack is 20% in view, it opens from a closed stack (all pieces leaning, no parting) over 1.1s, ease-out |
| Flip | A float `f` (which piece faces you) follows the target with a spring (stiffness 150, damping ratio 0.95). Pieces at `f ± 1` part by 0.34 of a piece width and lean 38°; further ones stay in the stack |
| Brush | A mouse over the stage picks the piece whose visible strip is under it (`pieceAt`), with hysteresis from the one already facing you. Click then opens it |
| Sway | Each piece is a light pendulum (stiffness 40, damping ratio 0.14, max 4°). Sideways travel kicks it, so pieces swing as the rack parts and die out in about two seconds |
| Swipe | Touch and pen drag the rack; capture starts after 8px, so a tap still works. A first tap on a side piece brings it forward, a second opens it. `touch-action: pan-y` |
| Keyboard | Roving tabindex; arrows (swapped in RTL), Home and End move the facing piece and focus; Enter opens. Focus from a pointer never moves the rack |
| Detail | The dialog's piece drops onto its rod and swings to rest (1.4s keyframes), and can be turned about 40° with a rubber band. There is no back or side to reveal |
| Idle | The loop sleeps when settled, off screen and on a hidden tab. `will-change` is set only while it runs |
| Reduced motion | No springs, sway, opening or lift; the rack is painted once per change and a piece faces you instantly |
| No JS | A grid of the cut-outs, each a link with the name and price. The rack is not shown |
