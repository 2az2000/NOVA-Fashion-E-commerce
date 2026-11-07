# NØVA Motion System

Motion at NØVA behaves like **instrument calibration**: things power on, lock into place, and are
scanned. It never bounces, wobbles or loops for decoration. Concrete timelines (hero storyboard,
per-section scroll specs) are in `docs/MOTION_SYSTEM.md`. Implementation workflow: skill
`.claude/skills/gsap-motion`.

## 1. Principles

1. **Purpose first.** Every animation reveals hierarchy, confirms an action, or links two states.
   If removing it loses nothing, remove it.
2. **Heavy and precise.** Fast attack, long settle (expo/power3 out). Large things move slowly,
   small things move quickly.
3. **Light before matter.** In sequences, light/lines appear first, then surfaces, then type.
4. **Scroll is the timeline.** Section motion is scrubbed or triggered by scroll position, never by
   timers, except the hero intro.
5. **Content is never hostage.** All content is reachable within 1s on repeat visits, instantly with
   reduced motion, and the intro is skippable at any moment.

## 2. Ownership (one owner per property)

| System | Owns | Never |
| --- | --- | --- |
| GSAP + ScrollTrigger + SplitText | DOM timelines, scroll-linked sequences, text splitting, numeric tweens of `heroSignals` | Mutating Three.js objects directly |
| R3F `useFrame` | Every per-frame 3D update (reads `heroSignals`, damps toward targets) | Calling React `setState` |
| Lenis | Wheel/trackpad smoothing only, driven by `gsap.ticker` | Running under reduced motion or on touch |
| CSS transitions | Simple hover/focus colour, opacity and transform on single elements | Anything sequenced or scroll-linked |
| tw-animate-css | Radix dialog/sheet enter/exit only | Anything else |

Motion (`motion` package) and Rive are **not installed**; adding either requires a decision-log entry.

## 3. Timing scale (`src/config/motion.ts`)

| Token | Seconds | Use |
| --- | --- | --- |
| `instant` | 0.15 | Colour/focus feedback |
| `fast` | 0.3 | Hover reveals, small UI |
| `base` | 0.6 | Component entrances |
| `slow` | 1.0 | Section reveals, image wipes |
| `cinematic` | 1.6 | Hero phases, large-scale camera moves |

Stagger: `0.04` per character, `0.08` per line, `0.12` per card. Hero intro total ≈ 6.0s.

## 4. Easing

| Token | GSAP ease | Use |
| --- | --- | --- |
| `out` | `expo.out` | Default for entrances and reveals |
| `outSoft` | `power3.out` | Type lines, UI panels |
| `inOut` | `power3.inOut` | State-to-state transitions, camera moves |
| `linear` | `none` | Scrubbed scroll timelines (scrub adds the smoothing) |
| `idle` | `sine.inOut` | Ambient 3D drift only (in `useFrame`, as maths, not tweens) |

Never use `bounce`, `elastic` or `back` eases.

## 5. Intro timeline standards

- One master `gsap.timeline()` created in `HeroIntro` via `useGSAP`, labelled per phase
  (`awaken`, `portal`, `garment`, `scan`, `lockup`).
- Modes (`IntroMode`): `full` (first visit, ~6s), `quick` (returning visit, same timeline at
  `timeScale(4)`), `static` (reduced motion / no JS-capable motion: final state set immediately).
  Mode is resolved before first paint by an inline script writing `html[data-intro]`.
- `?intro=1` forces `full`, `?intro=0` forces `static`.
- Skip Intro button is visible during `full`/`quick`, jumps with `tl.progress(1)` and moves focus to
  the hero heading. `Esc` also skips.
- A failsafe removes `data-intro` after 4s if the controller never starts (content never stays hidden).

## 6. ScrollTrigger conventions

- Create triggers inside `useGSAP({ scope })` only; never at module level.
- Use `gsap.matchMedia()` for breakpoint and reduced-motion variants; it reverts automatically.
- Scrubbed timelines use `scrub: 0.6` (desktop) and plain triggers on touch where scrubbing
  feels laggy. Prefer CSS `position: sticky` over `pin` when the section can be built that way.
- Start/end notation: `start: "top 80%"` for reveals; `toggleActions: "play none none reverse"` is
  forbidden for reveals (content re-hiding on scroll-up feels broken) — reveals play once.
- Call `ScrollTrigger.refresh()` after fonts load and after images with unknown size load (Next
  `Image` has known sizes, so this is rarely needed).
- No `markers: true` in committed code.

## 7. Hover behaviour

Hover effects exist only for `(hover: hover)` pointers and always have a non-hover path.
Duration `fast`, ease `outSoft`. Image wipes use `clip-path: inset()` + the scan line. Never scale
text on hover; images may scale ≤ 1.03.

## 8. 3D interaction standards

- Pointer parallax: camera offset ≤ 0.45 units X / 0.25 Y, damped with `THREE.MathUtils.damp`
  (λ ≈ 3, frame-rate independent). Disabled on touch and reduced motion.
- Garment hover: rotation bias ≤ 0.25 rad toward the pointer, rim light +30%, hotspot label
  expands. Click/tap → product preview. Keyboard: the DOM hotspot button does the same.
- Scroll: hero progress 0 → 1 drives camera dolly through the portal and a fade to void. Scene stops
  rendering when the hero is fully out of view.
- Idle: garment float ±0.06 units at ≈ 0.2 Hz (heavy, slow), rotation sway ±0.12 rad, periodic re-scan every 11 s. Particles drift < 0.05 u/s.

## 9. Reduced motion (`prefers-reduced-motion: reduce`)

Intro → `static`. Lenis off. SplitText not applied. Scroll reveals become immediate. Scene renders
on demand (`frameloop="demand"`) in its final composed state: no idle drift, no parallax, no
particle motion. Hover wipes become instant swaps. Nothing essential is conveyed only by motion.

## 10. Cleanup and lifecycle

- All GSAP code in `useGSAP` (automatic `context.revert()`); handlers created later use
  `contextSafe`. SplitText instances are reverted in cleanup.
- Lenis instance destroyed and removed from `gsap.ticker` on unmount.
- R3F: geometries/materials created with `useMemo` are disposed in an effect cleanup; textures
  generated at runtime are disposed likewise.
- `heroSignals` is reset by `resetHeroSignals()` when the hero mounts (Strict Mode/HMR safe).
- Test: mount/unmount the homepage twice in Strict Mode → no duplicate triggers
  (`ScrollTrigger.getAll().length` stable).
