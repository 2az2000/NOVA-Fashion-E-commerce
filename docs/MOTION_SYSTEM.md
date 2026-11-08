# Motion system — implementation specs

> **Superseded 2026-11-08 (D-028).** The intro, scroll choreography and GSAP/Lenis stack were removed. Current motion: `MOTION.md`. Kept as a record of the earlier direction; the code it describes is in git history before that date.

Rules are in `../MOTION.md`. This file is the exact choreography. Timings in seconds; signal values
are the `heroSignals` fields in `src/features/hero/lib/hero-signals.ts` (all 0 → 1 unless noted).

## 1. Hero intro — "Calibration" (mode `full`, 6.0s)

| Label | Window | DOM (GSAP) | 3D signals (GSAP tweens, scene damps toward them) |
| --- | --- | --- | --- |
| `awaken` | 0.20 – 1.60 | Header wordmark + bag fade in (0.6, `outSoft`); decorative readouts type in (stagger 0.06) | `light` 0 → 0.35 (1.2, `inOut`); `architecture` (1.4, `out`, +0.3); `particles` (1.6, `out`, +0.2) |
| `portal` | 1.20 – 2.80 | — | `portal` (1.4, `out`); `camera` 0 → 0.7 (2.6, `inOut`) — dolly from z 11.5 → 8.6 |
| `garment` | 2.30 – 3.90 | Hotspot frame appears (0.6) at 3.4 | `garment` (1.6, `out`) — descends 1.4u, rotates −0.9 → 0 rad; `rim` (1.2, `inOut`, +0.3) |
| `scan` | 3.70 – 4.90 | H1 lines reveal from masks (`yPercent` 110 → 0, 0.9, `outSoft`, stagger 0.08) at 3.9 | `scan` (1.2, `power2.inOut`) — line sweeps top → bottom; `wire` 0 → 1 → 0 (0.3 / 0.9) |
| `lockup` | 4.70 – 6.00 | Kicker, support copy, CTAs, readouts (0.6, `outSoft`, stagger 0.08); Skip button exits | `light` → 1 (0.8); `camera` → 1 (1.0); `idle` → 1 (1.0) — enables drift + parallax |

- `quick` mode: identical timeline, `timeScale(4)` (≈ 1.5s), no wait for the scene beyond 600ms.
- `static` mode: `setFinalState()` writes every signal to its end value and clears DOM `from` states.
- Scene readiness: the timeline waits for `heroSignals.ready` (first rendered frame) up to 2.5s in
  `full`; if WebGL is unavailable it plays DOM-only. A mono loader `Calibrating 00–100` shows while
  waiting (progress = elapsed / timeout, honest — not faked asset progress).
- Skip: `tl.progress(1)` → focus moves to `#hero-title` (tabindex −1). `Esc` triggers the same.
- First-visit storage: `localStorage["nova.intro.v1"] = "seen"` written when the intro completes or
  is skipped.

## 2. Hero scroll — "Push-in"

Hero wrapper is `170svh` (desktop) / `140svh` (touch); inner stage is `position: sticky; top: 0;
height: 100svh`. ScrollTrigger `start: "top top"`, `end: "bottom bottom"`, `scrub: true` writes
`heroSignals.scroll` (0 → 1). The scene maps it:

| Scroll | Camera | Garment | Overlay / DOM |
| --- | --- | --- | --- |
| 0 → 0.4 | z 8.6 → 5.2, y +0.3 | rotation +0.6 rad, y +0.2 | Copy `opacity 1 → 0`, `y 0 → −6vh`; readouts fade |
| 0.4 → 1 | distance → 0.46 × composed distance (push-in toward the aperture) | rotation +0.75 rad, scale +8 % | Void overlay `opacity 0 → 1` from 0.55; render loop stops at 0.985 |

Reduced motion: wrapper is `100svh`, no scrub, no overlay; the section simply scrolls away.

## 3. Section reveals

| Section | Trigger | Animation |
| --- | --- | --- |
| Section headers | `top 80%`, once | Display lines from masks: `yPercent 110 → 0`, `slow`, `outSoft`, stagger 0.08. Index/kicker: opacity + `x −12px`, `base` |
| Collection images | `top 85%`, once | `clip-path: inset(100% 0 0 0) → inset(0)`, 1.2, `inOut`; inner image `scale 1.12 → 1` 1.6 `out` |
| Collection parallax | scrub 0.6 (desktop only) | Large image `yPercent −6 → 6`; small image `yPercent 10 → −10` |
| Spec lists | `top 85%`, once | Rows stagger 0.05, `opacity 0 → 1`, hairline `scaleX 0 → 1` (origin start) |
| Featured cards | `top 80%`, once | `y 48 → 0`, `opacity 0 → 1`, `base`, stagger 0.12; desktop: columns 2 & 4 scrub `y 0 → −6vh` |
| Lookbook (≥ 1024, motion OK) | Sticky stage; wrapper height = track width | Track `x 0 → −(trackWidth − viewport)` scrubbed 0.6; frame counter updates per look; ghost word moves at 0.35× |
| Lookbook (< 1024 or reduced) | — | Native horizontal scroll with `scroll-snap-type: x mandatory`; no scroll-jacking |
| Footer wordmark | `top 90%`, once | Scan line sweeps left → right revealing the wordmark via `clip-path`, 1.4 `inOut` |

## 4. Micro-interactions

| Element | Trigger | Spec |
| --- | --- | --- |
| Signal button | hover/focus | Cyan layer `scaleX 0 → 1` (origin start), `fast`; arrow `x 0 → 4px` |
| Link | hover/focus | Underline `scaleX 0 → 1`, `fast` |
| Product card | hover (pointer) | Alt view `clip-path inset(0 0 100% 0) → inset(0)`, `base`, `out`, scan line rides the edge; corners 12 → 20px; label in |
| Swatch | click | Image cross-fade `fast`; selected outline instantly |
| Header | scroll | Hide on down (`yPercent −100`, `fast`) after 200px, show on up; solid bg after 80px |
| Dialog / sheet | open/close | tw-animate-css fade + 8px slide, 200ms; reduced motion → fade only |
| Hero hotspot | garment hover | Frame expands, label slides in `fast`; mirrors DOM focus state |

## 5. Lifecycle checklist per motion component

1. `useGSAP(() => { … }, { scope: ref })` — selectors scoped, auto-revert.
2. `const mm = gsap.matchMedia()` for `(prefers-reduced-motion: no-preference)` and breakpoints.
3. Later callbacks wrapped with `contextSafe`.
4. SplitText created inside the context and `revert()`ed on cleanup (handled by context).
5. No timers outside GSAP (`gsap.delayedCall` instead of `setTimeout`).

## 6. Commerce motion (milestone 2)

| Element | Trigger | Spec |
| --- | --- | --- |
| Cart drawer / filter sheet / search overlay | open/close | tw-animate-css: fade + 8px slide from inline-end (drawer) or top (search), 250ms |
| Full-screen menu | open | Links rise from masks, stagger 0.05, `outSoft`; reduced motion: fade |
| Product card | hover (pointer) | Secondary image cross-fade 300ms; quick actions slide up 8px |
| PDP gallery | thumbnail / swipe | Cross-fade 300ms; zoom pans with pointer (transform only) |
| Add to cart | click | Button label swap + drawer opens; count ticks (no bounce) |
| Page enter | route change | Content fade-up 16px, 400ms, once; disabled under reduced motion |
| RTL | — | Every horizontal translate/slide uses the logical direction sign |

Reveals animate **opacity + transform only** (never `visibility`): content must stay focusable and
in the accessibility tree before it is revealed (audit defect D1).
