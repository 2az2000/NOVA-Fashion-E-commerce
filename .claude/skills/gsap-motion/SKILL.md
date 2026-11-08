---
name: gsap-motion
description: Use when adding or changing any animation in NØVA — GSAP timelines, ScrollTrigger sequences, SplitText reveals, the hero intro, hover/micro-interactions, Lenis smooth scroll, or reduced-motion behaviour. Ensures safe React lifecycle, single ownership and cleanup.
---

> **Retired 2026-11-08 (D-028).** GSAP and Lenis were removed. Motion is CSS-only; follow `MOTION.md`.

# NØVA GSAP motion

## Scope
DOM animation, scroll-driven sequences, intro timeline, GSAP → 3D signal tweens, Lenis.

## Read first
`MOTION.md` (principles, ownership, tokens, standards) · `docs/MOTION_SYSTEM.md` (exact specs) ·
`src/config/motion.ts` (tokens) · `src/lib/motion/gsap.ts` (plugin registration).

## Workflow
1. **Find the spec** in `docs/MOTION_SYSTEM.md`; if absent, write it there first (trigger, window,
   property, duration token, ease token).
2. **Check ownership.** Is any other system animating this property (CSS transition, R3F, another
   timeline)? If yes, change the design so one system owns it.
3. **Implement** in a client component:
   ```tsx
   useGSAP(() => {
     const mm = gsap.matchMedia();
     mm.add({ motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 1024px)" }, (ctx) => {
       const { motion: ok, desktop } = ctx.conditions!;
       if (!ok) return; // final state is the default CSS state
       // timelines / ScrollTriggers here
     });
   }, { scope: rootRef });
   ```
   Import `gsap`, `ScrollTrigger`, `SplitText`, `useGSAP` from `@/lib/motion/gsap` only.
4. **Default state = final state.** Elements are visible in CSS; GSAP animates *from* hidden. This
   guarantees no-JS and reduced-motion correctness. The hero intro is the only exception (handled by
   `html[data-intro]` + failsafe).
5. **Later callbacks** (clicks, observers) → `contextSafe`. Timers → `gsap.delayedCall`.
6. **3D:** tween numbers on `heroSignals`, never Three objects.
7. **Verify:** Strict Mode double-mount (no duplicate triggers: `ScrollTrigger.getAll().length`),
   reduced motion (instant final state), resize (matchMedia reverts), Skip Intro.

## Rules
- Tokens only for duration/ease/stagger (`motion.duration.*`, `motion.ease.*`).
- No `bounce`/`elastic`/`back` eases; no reveal that reverses on scroll-up; no `markers` committed.
- Prefer CSS `position: sticky` over `pin`. Scrubbed horizontal scroll only ≥ 1024px with motion OK.
- SplitText: `type: "lines"`, `mask: "lines"`, `autoSplit: true` for responsive re-splitting;
  `aria` handled by SplitText (keeps an accessible label) — verify text is still read correctly.
- Lenis only through `SmoothScroll`; anchor links use `scrollToTarget()` helper.

## Quality checklist
- [ ] Spec documented; tokens used
- [ ] Single owner per property; no CSS transition on GSAP-animated properties
- [ ] Cleanup automatic (useGSAP) or explicit; no leaks after unmount
- [ ] Reduced motion → instant final state; nothing essential motion-only
- [ ] 60fps on desktop, no layout thrash (transform/opacity/clip-path only)
