# Performance guidelines

Performance is part of the visual design: a dropped frame during the scan reads as a broken
instrument. Skill: `.claude/skills/performance-optimization`.

## 1. Budgets

| Metric | Budget | Notes |
| --- | --- | --- |
| Critical JS (homepage, gzip, excl. 3D chunk) | ≤ 200 KB | Next runtime + React + GSAP + Lenis + page islands |
| 3D chunk (gzip, lazy) | ≤ 320 KB | three + fiber + used drei modules + scene |
| CSS (gzip) | ≤ 25 KB | Tailwind 4 output |
| LCP — repeat visit (quick intro) | ≤ 2.5 s (Fast 4G, mid device) | Hero heading is LCP element |
| LCP — first visit (full intro) | Documented trade-off | Heading revealed at ~4.0s by design; Skip Intro + quick mode on repeat visits mitigate |
| CLS | ≤ 0.05 | All media reserve aspect ratio; fonts via `next/font` with fallback metrics |
| INP | ≤ 200 ms | No heavy work in handlers; 3D raycasts only on pointer move over canvas |
| Frame time | 16.7 ms (`high`/`medium`), ≤ 33 ms (`low`) | Measured during scan phase (heaviest) |
| Draw calls | ≤ 15 | `renderer.info.render.calls` |
| Triangles | ≤ 300k `high`, ≤ 120k `low` | |
| Images | ≤ 250 KB each delivered at 1x | AVIF/WebP via `next/image` |

## 2. Rules

- 3D: dynamic `import()` after capability check; never imported by Server Components or the header.
- Images: `next/image` with explicit `sizes`; only the hero poster is `priority`.
- Fonts: `next/font/google`, variable fonts, `display: swap`, Persian font `preload: false`.
- GSAP plugins registered once in `src/lib/motion/gsap.ts`; only ScrollTrigger + SplitText.
- Lenis loaded only on fine pointers without reduced motion.
- No layout-thrashing reads in scroll handlers; ScrollTrigger handles measurement.
- `useFrame`: no allocations per frame (reuse vectors), no React state.
- Pause the render loop off-screen; `frameloop="demand"` under reduced motion.
- Every new dependency: bundle impact noted in `DECISION_LOG.md`.

## 3. Review process (every major milestone)

1. `npm run build` → record route sizes from the build output and the 3D chunk size
   (`.next/static/chunks`, gzip).
2. Lighthouse (Chrome, mobile + desktop presets) against `npm run start`, three runs, record median.
3. Chrome Performance panel: record intro + scroll on desktop; check long tasks > 50ms and frame
   drops; `?debug=3d` for `renderer.info`.
4. Throttled mobile check (4× CPU, Fast 4G): tier resolves to `low`, intro remains ≥ 30 fps.
5. Update §4 with numbers and date; file regressions in the roadmap's known issues.

## 4. Measured results

Filled in at each milestone. See the latest entry in `IMPLEMENTATION_ROADMAP.md` → *Performance
snapshot* for the current numbers and how they were measured.

## 5. Route budgets (milestone 2)

| Route type | Critical JS (gz) | Notes |
| --- | --- | --- |
| Home | ≤ 220 KB (excl. lazy 3D) | Hero 3D lazy as before |
| Shop / search / collection | ≤ 200 KB | No GSAP scrubs; images lazy below the fold |
| PDP | ≤ 210 KB | Gallery images: first eager + `priority`, rest lazy |
| Cart / checkout / account | ≤ 190 KB | No 3D, no Lenis-dependent effects |

## 6. SEO

Per-route `generateMetadata` via `lib/seo.ts` (localised title/description, canonical,
`hreflang` en/fa + x-default, Open Graph). `app/sitemap.ts` lists every static route × locale and
all products/categories/collections; `app/robots.ts` disallows `/studio`, `/*/account`,
`/*/checkout`, `/*/cart`. PDPs emit Product JSON-LD (offers per available variant). Placeholder
images are excluded from Open Graph (brand OG image used instead).
