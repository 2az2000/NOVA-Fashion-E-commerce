---
name: performance-optimization
description: Use before shipping any NØVA feature and whenever adding dependencies, images, 3D assets, fonts or heavy client code — bundle size, lazy loading, dynamic imports, image/GLB optimisation, render-loop cost, Web Vitals, device-aware quality, and milestone performance audits.
---

# NØVA performance optimisation

## Scope
JS/CSS bundles, code splitting, images, fonts, GLB/textures, WebGL render cost, Web Vitals,
quality tiers, audits.

## Read first
`docs/PERFORMANCE_GUIDELINES.md` (budgets + review process) · `ASSETS.md` §3–4 (asset budgets) ·
`docs/3D_PIPELINE.md` §4 + §6.

## Workflow
1. **Before adding code/deps:** is it needed on first paint? If not, dynamic `import()` or
   `next/dynamic` with `ssr: false` behind an interaction/visibility trigger. Check the package size
   (`npm view <pkg> dist.unpackedSize`) and log the decision.
2. **Images:** `next/image` with accurate `sizes`; only the hero poster gets `priority`; masters are
   ≥ 2x the largest rendered size; no CSS background images for content.
3. **Fonts:** `next/font` only; variable fonts; avoid new families.
4. **3D:** tier-aware counts; instancing; memoise + dispose; pause off-screen; no per-frame
   allocations; check `renderer.info` via `?debug=3d`.
5. **Measure** (PERFORMANCE_GUIDELINES §3): build output sizes, gzip of the 3D chunk, Lighthouse
   median of 3 (mobile + desktop), Performance panel during intro + scroll, throttled mobile run.
6. **Record** numbers with date in the roadmap performance snapshot; open known-issue entries for
   regressions instead of hiding them.

## SEO (milestone 2)
Every route exports localised metadata via `lib/seo.ts` (canonical, hreflang en/fa + x-default,
Open Graph); keep `app/sitemap.ts` and `app/robots.ts` in sync with new routes; PDPs emit Product
JSON-LD. Route budgets: `docs/PERFORMANCE_GUIDELINES.md` §5–6.

## Rules
- Never promise scores before measuring; report the method with every number.
- Server Components for static content; client islands small.
- No layout-affecting animation (only transform/opacity/clip-path/filter on small areas).
- `Save-Data` or no WebGL 2 → static poster; reduced motion → demand rendering.

## Quality checklist
- [ ] Critical JS ≤ 200 KB gz; 3D chunk lazy and ≤ 320 KB gz
- [ ] LCP element identified; CLS ≤ 0.05; INP-safe handlers
- [ ] Draw calls ≤ 15; frame time within tier budget
- [ ] Images optimised and sized; GLBs compressed (Meshopt/KTX2)
- [ ] Measurements recorded with method and date
