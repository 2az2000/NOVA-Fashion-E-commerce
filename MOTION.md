# NØVA Motion System

Motion is quiet and CSS-only. GSAP, ScrollTrigger, SplitText and Lenis were removed on 2026-11-08
(D-028): the store should feel like a shop, and nothing on the page needs a timeline.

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
