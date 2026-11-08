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
