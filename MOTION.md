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

## The Turntable Stage (D-032, restaged D-051)

CSS 3D plus one rAF loop (`best-sellers-stage.tsx`); no WebGL, no library. Maths in
`features/products/lib/stage.ts` (unit-tested), CSS utilities `stage-*` in `base.css`. The loop
writes CSS variables (`--angle`, `--tx`, `--ty`, `--lx`, `--ly`, `--gain`, `--shn`, `--shx`); the root
carries `data-flow` (entrance) and `data-phase` (product switch). Everything real (buttons, links,
swatches, the card, the strip) sits outside the 3D rig; the drag surface is a flat plane above it.

| Part | How |
| --- | --- |
| Rig | stage (perspective) → tilt (mouse lean ≤4° Y / ≤2.5° X) → arrive (entrance / switch pose) → turn (`rotateY(angle)`, axis one apothem behind the front face) → faces (`rotateY(k·360/N) translateZ(apothem)`, `backface-visibility: hidden`). Apothem 0.289 plate widths for 3 faces, 0.2 rem for 2, 0 for 1. `--sign` (-1 in RTL) mirrors every rotation, so "next" arrives from the inline end. |
| Entrance | At 25% visible, once, about 2 s: light pool fades in, the arch grows, disc spins up, print swings in (−100° → 0, from −16 rem), ghost word drifts, header rises, card settles, strip tiles rise. Waits ≤1.2 s for the lead photograph; a section already on screen at hydration skips it |
| Product switch | Latest click wins, about 1 s: disc turns 140° (direction from the strip index, mirrored in RTL); old print leaves (−75°, −18 rem, 360 ms), faces swap while invisible (waits ≤600 ms for the lead photograph, which is warmed on hover / focus / pointerdown), ghost word and card text cross over, new print swings in; a pale ripple on the rim and a +15% light pulse land at 700 ms |
| Panel | `--tone` (registered in `card.css`) cross-fades over 800 ms to the colour on show (`stage.css`) |
| Colour | A swatch turns the object to that colour's first photograph by the shortest way (≤180°, ≤120° on a prism), damped by the loop. A colour without a photograph is never offered; the colour shown follows the face on front |
| Drag | `rot += dx / plate width × 150°`; capture after 8 px; `touch-action: pan-y`; release carries a short inertia then snaps to the nearest face; a slab can spin round; a single print only rubber-bands ±6° |
| Pointer light | Mouse only: tilt, a lagging spotlight, a paper-coloured sheen strongest mid-turn, the ghost word as a deeper parallax layer |
| Idle | Nothing moves. No breathing, no autoplay. The loop sleeps when settled, off screen and on hidden tabs; `will-change` is set only while it runs |
| Budget | Four animated layers while the loop runs (light, ghost word, disc, print group); only the entrance also moves the card and strip |
| Reduced motion | No entrance, no transitions, no tilt, light or parallax; product and colour switches cut instantly; drag still works directly and snaps on release |
| No JS | The server markup is the final state: flat first photograph, static disc and ghost word, label card with the link, strip as links |

## The clothes rail (D-033)

The reference rail's physics, ported: one spring simulation (`features/products/lib/rail-sim.ts`,
unit-tested) and one rAF loop that sleeps when everything has settled; no library. Geometry in
`lib/rail.ts`, painting in `clothes-rail-stage.tsx`, CSS utilities `rail-*` in `base.css`.

| Part | How |
| --- | --- |
| Slide | Each hanger springs to its place (stiffness 130, ratio 0.86); neighbours push apart, the bar's ends stop them |
| Turn | Between −70° at rest and 0° facing you (stiffness 150, ratio 0.78) |
| Swing and tag | The garment is a pendulum kicked by its own acceleration (±12°); the price tag a looser one hung from it (±30°); the cloth skews slightly with the swing |
| Intro | The hangers wait pushed together at the inline start; the first time the rail is in view they spring apart along the bar, with a nudge 55ms after the last (D-049) |
| Colour, arch, label | The panel's `--tone` cross-fades (800ms); the arch and the label slide to the piece in front (750ms CSS transitions, `rail.css`) |
| Lean | The piece in front turns up to 18° toward the mouse, through the same turn spring |
| Autoplay | Every 2.6s the next piece turns to face you, only while the rail is in view, until the visitor does anything. Never under reduced motion |
| Brush | A mouse turns the piece under it; leaving the rail and its label lets all rest (unless a piece or the label has focus) |
| Drag | A mouse can slide a hanger along the bar, pushing the others; let go and it glides, then springs home |
| Swipe | Narrow screens: the row follows the finger and moves one piece on release; dots jump to a piece. First tap turns, second lifts |
| Keyboard | Roving focus; arrows (swapped in RTL), Home, End; Enter lifts |
| Lift | Web Animations: the figure flies from the hanger to the middle (680ms) and back (560ms). Escape closes, focus returns, the hanger swings |
| Detail turn | With a real back photo: free drag-spin that settles on Front or Back (also buttons and arrow keys). Front only: leans up to 40° with a rubber band |
| Reduced motion | No springs, swing, intro, autoplay or lift; pieces move into place instantly |
| No JS | A grid of the cut-outs, each a link with the name and price. The rail is not shown |

## Collections parallax header (D-035)

The four-layer scroll parallax of the reference component `docs/prompt/ParallaxScrolling.md`, without
its GSAP and Lenis: the section is a server component and the motion is one native scroll timeline.

| Layer | Content | Slides down by (share of its height) |
| --- | --- | --- |
| 1, far | Centre photograph | 70 % |
| 2 | Two flanking photographs | 55 % |
| 3 | Title and kicker | 40 % |
| 4, near | Two small detail photographs | 10 % |

- `.parallax-hero` is a named view timeline (`--parallax`); each layer animates `transform` over
  `exit` of that timeline, so far layers trail the page and near layers keep pace with it.
- The range is offset by `--nv-header-h`: the root's `scroll-padding-top` insets the timeline's viewport
  by the fixed header, which would otherwise leave the layers 13 % along their travel at scroll 0.
- The entrance (frames settle from a slight zoom, the title rises out of a mask) runs on inner elements
  so it never fights the scroll transform. The title is masked word-level, never per letter, to keep
  Persian letters joined.
- Chapters below: a photograph drifts ±7 % inside its frame and the second photograph lifts
  (`coll-drift`, `coll-lift`, both `view()` timelines).
- No `animation-timeline` support or reduced motion: the layers sit still and everything is visible.
  Native scrolling stays: no smooth-scroll library (rule 3).

## The Falling Photograph (D-052, D-053, D-054)

The product page's photograph falls down a staircase of four places as a sheet of paper. CSS 3D plus one
rAF loop, no WebGL, no library. Choreography in `features/products/lib/fall.ts`, physics and light in
`lib/print.ts` (both unit-tested), the loop in `components/use-falling-photo.ts`, markup in
`falling-photo.tsx`, styles in `stairs.css`.

Two layers of motion are added together. The **choreography** belongs to the scroll (where on the stairs,
which way round); the **physics** belongs to time (how the paper answers to its own speed).

| Piece | How |
| --- | --- |
| Scroll | The print's place (0 to 3) follows the scroll (`placeAt`) through a critically damped spring, so speed never jumps. A fall takes 68% of the step's height in scroll, at most half a window |
| Pause | 160 ms after the scrolling stops, a print in mid-air goes on to the step it was heading for once it is 20% on its way (`settleOn`), on a softer spring that keeps its momentum. It never moves against the hand (`follow`) |
| Manners | `fallPose`: **flip**, over like a page; **somersault**, head over heels towards the viewer; **spiral**, a leaf that swings to both sides and turns one and a half times. The parts overlap: the paper lifts, then turns, then drops. Mirrored in RTL |
| Bend | The sheet is 12 strips along one curve (`bendStrips`): an even curl plus an S-shape. The strips meet on whole pixels with one pixel of overlap, so no joint shows |
| Air | Curl, S-shape, tip and lean are loose springs driven by speed: the faster it goes, the more it bends and trails |
| Landing | The speed it arrives with is given to those springs: a small hop, then the paper rocks and flattens |
| Light | One window light, up and to the left (`lightOn`): shade and a glossy shine per strip edge, blended across the strip by two opposite gradients. Both are zero when it lies flat, so a resting photograph shows its true colours |
| Shadow | A flat element of its own on the wall: moves away from the light with height, narrows as the print turns, and cross-fades between two fixed blurs (a blur radius is never animated) |
| Sides | Even views on the front, odd on the back; exchanged only at a step. In the somersault the arriving view is hung upside down, so it lands upright |
| Entrance, colour | Settles into the first place over 1.1 s; a colour change spins it in place and exchanges the photographs edge-on (340 ms) |
| Pointer | Mouse only: the print leans up to 5° through a spring, and the light follows |
| Budget | Transforms and opacities only; scrolling reads no layout (positions are measured on resize); a style is written only when it changes; photographs are decoded ahead. Measured 60 fps on integrated graphics. The loop sleeps when everything lies still |
| Reduced motion, no JS | No print: all four photographs lie in their places |

The falling print is `aria-hidden`: the photographs it repeats are described in their places.

## Folded Notes (D-055, D-056)

`notes.css`, CSS transitions only; `review-notes.tsx` says which note is open.

- **Card:** `translate`, `rotate` and `scale`, as in the lookbook. It rises by half of what unfolds, so the open card
  stays in the middle of the panel. Neighbours slide 1.25rem away, mirrored in RTL.
- **Note:** CSS 3D. The leaf hinges on the bottom edge of the card, the tail on the end of the leaf; the leaf goes first.
  Both swing slightly past flat (`--swing`, a damped spring as `linear()`). Folding is quicker and without the swing.
- **Arrival:** the cards are dealt from one pile the first time they are seen, and the bars grow.
- **Touch:** scroll snap; the card in the middle of the row opens by itself.
- **Reduced motion:** every note lies open in a grid.

## Card system (D-044)

Supersedes "Card polish", "Card turn" and "Card size strip" below. One shared rAF loop eases each card's
tilt toward the mouse (lerp 0.16, lift 0.12; at most 7 degrees about X and 8.5 about Y, calmer over the
size tray) and writes `--rx --ry --lift --mx --my --px --py` on the card; CSS turns them into rotation,
a 0.75rem lift with a 2.5 % scale, a larger tinted shadow, a parallax shift of the photograph (up to
0.625rem against the tilt) and the glare. The loop sleeps when every card has settled. Mouse only, and
not under reduced motion; touch cards are flat. Hover crossfades to the second photograph (550 ms, scale
1.12 to 1) and the pager dots swap; choosing a colour fades the photograph out (170 ms), swaps it and
animates the tint (800 ms, `@property --tone`). The size tray rises 1.6rem and fades in (550 ms) with a
blur only while it is open. The heart scales 0.4 to 1.3 to 1 and a ring bursts once on save. Springs
(`cubic-bezier(.34,1.56,.64,1)`) for small controls, `ease-out-expo` for the rest. Opacity and transform
only; reduced motion is instant and the tilt is off.

## Card polish (D-043, superseded by D-044)

While a card's print turns, the face turning away darkens and the face arriving lightens (35 % ink,
700 ms, same easing), so the turn has light. A soft contact shadow fades in under the photograph on hover.
The name's underline draws in from the inline start (500 ms). The heart pops once (scale 1.45 then back,
500 ms) when a piece is saved, never on load. Opacity and transform only; reduced motion is instant.

## Card turn (D-040)

The photograph of a product card is a two-sided print (`CSS perspective` on its box, `preserve-3d`, both
faces `backface-visibility: hidden`). Hover on a pointer device turns it 180 degrees about the vertical
axis in 700 ms (`ease-in-out-nv`) to the second photograph; the hovered card rises above its neighbours
while it turns. A piece with one photograph keeps the earlier 2 % scale. Choosing another swatch swings the
new colour's photograph in from -75 degrees in 700 ms (`card-swing`, once per change, not on load). Touch
never turns; reduced motion makes both instant. Transform and opacity only, no rAF.

## Card size strip (D-039)

The strip on a product card (`CardQuickAdd`) rises 0.5rem and fades in over 300 ms on hover or focus
within the card, pointer devices only (`(hover: hover)`); a chosen size turns solid for about 2 s and the
label reads "Added". Opacity and transform only; reduced motion shows it without the rise.

## Shop header and rising cards (D-036)

`/shop` and `/shop/[category]` use the collections header mechanism (same four depths, same named
view timeline, same range offset and fallbacks) recomposed short (`parallax-hero-short`, 24 to 30rem)
and start-aligned: the title and brief on the inline start, five product photographs spread to the end.
Product cards (`shop-reveal`) rise 2.5rem and fade in as their row enters, each column starting a beat
after the one before (a slightly later `animation-range`). Without `animation-timeline` support or under
reduced motion nothing moves and every card is simply visible. Transform and opacity only.

## The shop Index (D-037, withdrawn by D-038)

No longer in the code; kept as a record.

| Piece | How |
| --- | --- |
| Swinging print | One stack of prints (`.shop-plate`), each `data-state` `on`, `past` or `next` from `plateState` (`features/catalog/lib/index-view.ts`). `on` is flat; `past` and `next` stand at +-70 degrees on the vertical axis (`perspective` 1400px) and fade out, mirrored by `--sign` in RTL. State comes from pointer enter and focus on a line (one `useState`, no rAF) |
| Line in focus | A hairline scales in under it and its name and label shift 0.75rem toward the inline end |
| Rows | Rise 1.25rem and fade on a `view()` timeline as they enter (`shop-row-in`) |
| Numeral | The masthead's ghost count rises once on load |
| Bar and print | Sticky at `--shop-top`, which is the header's height and becomes 0 while the header is hidden (`body:has(header[data-hidden="true"])`) |

The index shows only where `(min-width: 64rem) and (hover: hover)`; otherwise the grid does, so nothing
depends on hover alone. Reduced motion: the prints cross-fade and nothing turns, rows do not rise.
Opacity and transform only; cards and rows stay flat, so no click is ever blocked.


## Homepage sections (D-046)

All CSS; no new rAF loop and no new JS animation. Reduced motion: no pulse, zoom, deck opening or fan
transitions, same layouts. Hover effects are gated by `(hover: hover)`; touch gets the simple version.

| Piece | How |
| --- | --- |
| Collection deck | Cards are rotated along a slight arc; hover or `:focus-within` lifts, straightens and scales the card to 1.07 while neighbours part. The photograph steps aside. First sight: the deck opens from a stack, a `view()` scroll timeline animating a registered `--cs-open` property, behind `@supports (animation-timeline: view())`. The card tilt is the existing shared rAF loop |
| Shop the look | Pins pulse lime (staggered). The active pin scales and turns lime; a tile rises beside it (tilt via the existing card tilt); photograph, pins and tile zoom 1.14x toward the pin under a scrim; the list row lights. Touch: first tap opens, second follows (`hover: none`). The only JS is one `useState` for the active pin (`look-board.tsx`) |
| Lookbook | Cards use the individual `translate`, `rotate`, `scale` properties: on hover or focus the card straightens and steps forward, neighbours slide apart (mirrored in RTL), a glass panel rises. Arrival fan: `view()` timeline, gated by `@supports`, `(hover: hover)` and no-preference. Below `lg` a snap row |
| Brand story | The taped print squares up slowly on hover (`rotate`) |
| Newsletter | The ink pill turns slightly on hover or focus; the send button turns flame on hover; an error nudges and rings the field |
| Rhythm | The Edit, category carousel and Turntable Stage keep their behaviour; only sizes changed (see D-046). The Stage has no pinned scroll mode |

## Shop floor (D-047)

CSS only; the only JS is the price slider's debounced router push (state, not animation). Everything
animated sits inside `prefers-reduced-motion: no-preference`; origins are mirrored in RTL.

| Piece | How |
| --- | --- |
| Coin | The catalogue size counts up from 0 on load: a registered `@property --sf-n` integer and a CSS counter |
| Doors | Stagger in on load; hover pops and tilts the photograph; the active door fills with ink |
| Chips, badges | Pop in (scale and opacity) when added |
| Groups | `<details>` open and close smoothly through `::details-content` (height; Chrome-class browsers, others toggle instantly); options, size washes and histogram bars re-play their entrance when a group opens |
| Result count | Ticks on every change; the share meter's width transitions |
| Filter sheet | Slides up from the bottom (transform) |

## Header (D-050)

CSS plus a passive scroll listener setting data attributes (same as before: no rAF); a 6px dead zone
avoids jitter. Reduced motion: no unfold, stagger, pulse, pop or ping; states change instantly.

| Piece | How |
| --- | --- |
| Compact | After 40px the notice slides up and a glass dock fades in (opacity, transform); down hides, up returns |
| Nav | An ink fill rises inside the pill on hover or open; the current page is a lime pill |
| Panels | Unfold on a perspective hinge (`rotateX`), tiles stagger in, the arrow coin lifts on hover; opened by hover (with a 160ms close delay, the one `setTimeout`) or focus, `inert` when closed, mounted on first open |
| Bag | The count coin pops and a ring pings when `announcement.kind === "added"` (one effect restarts the CSS animation) |
| Wordmark | The Ø turns and goes flame on hover (`.wm-o`) |
| Phone menu | Rows and chips stagger in; Radix Dialog supplies focus trap, Escape, scroll lock |
| Shop sidebar | `.sf-rail` follows `--nv-stick-top` (registered `@property`, 4rem under the compact bar, easing to 0 while the header is hidden). This is a transition of `top` and `max-height` on one sticky box, an accepted exception to opacity/transform only: the alternative is a permanent gap |

## Footer letters (D-057)

`footer.css`, CSS 3D and transitions only, no loop. Each letter is a stack of 20 copies of its glyph.

- **Getting up:** the letters lie on their backs until a third of the stage is in view, then stand up one after another
  with a damped spring as `linear()`. They lie down again only while nobody can see them.
- **Mouse:** `standing-letters.tsx` writes `--look-x`, `--look-y` and `--near` per letter; a transition does the
  smoothing. All four look at the mouse, and the nearest takes a step forward.
- **Reduced motion, no JS:** they stand still.
