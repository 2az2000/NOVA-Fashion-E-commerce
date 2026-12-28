# Implementation roadmap

Status legend: ✅ done · 🟡 in progress · ⬜ not started. Each phase ends with: typecheck, lint,
format, unit tests, production build, Playwright, docs update. Baseline and classification:
`EXISTING_PROJECT_AUDIT.md`.

## Milestone 1 — Cinematic homepage prototype (2026-11-04) ✅

Foundation, docs, skills, design system, 3D hero (procedural garment, chrome portal, architecture,
particles, scan), intro storyboard, scroll push-in, collection spread, specimens grid, quick view,
client bag, lookbook strip, footer, concept-render studio (24 owned renders), 43 unit tests,
Playwright suite. Known issues carried into milestone 2: D1–D10 in the audit.

## Milestone 2 — Hybrid Immersive Commerce

| Phase | Status | Objectives | Exit criteria |
| --- | --- | --- | --- |
| 0 Audit | ✅ | Inspect, baseline, classify, snapshot | `EXISTING_PROJECT_AUDIT.md` |
| 1 Planning & docs | ✅ | PRD, routes/flows, data model, i18n, architecture, decisions D-016…D-022, roadmap, design-system inventory, CLAUDE.md, skills | Docs coherent |
| 2 Foundation | ✅ | Format pass; fix D1–D3; next-intl + `[locale]` + proxy; studio root layout; tokens (charcoal, forms, badges, fa typography); `browser-store`; `MediaImage` + placeholder art | Home works at `/en` + `/fa`; existing e2e green |
| 3 Homepage | ✅ | 10 sections, real CTAs, localised hero, RTL hero composition | Visual review en/fa × 1440/390 |
| 4 Catalog | 🟡 | Domain model, 30 bilingual products, services, `/shop`, categories, filters/sort/search via URL, collections, search page + overlay | Filters + sort + search combine; unit tests |
| 5 PDP | ✅ | Gallery + zoom, variant matrix, stock rules, size guide, related, recently viewed, JSON-LD | Unavailable variants can't be added |
| 6 Shopping | 🟡 | Cart drawer + page, quotes, coupons, wishlist, checkout, mock orders, success | Persist after refresh; orders created |
| 7 Account & info | ⬜ | Simulated auth, profile, addresses, orders, info pages, error/loading/empty/offline states | All routes resolve in both locales |
| 8 Quality | ⬜ | Responsive + RTL review, a11y, SEO (sitemap, robots, hreflang), performance budgets, full e2e, build | Acceptance criteria in `PRODUCT_REQUIREMENTS.md` §4 |

### Redirection (2026-11-08, D-028) ✅

Classic photographic redesign. Replaces the 3D hero, placeholder art and GSAP motion. Phases 6–8
continue on the new design.

Hero rebuilt on the reference layout with a lazy raw-WebGL2 layer around the real photograph (D-029).

Homepage "New arrivals" became "The Edit": editor's-choice data, selection rules, a worn photograph
with four pieces, a quiet arrival and tilt (D-031).

Homepage "Best sellers" became "The Turntable Stage": a tinted panel (D-051) where a product's own photographs are the faces of one turnable 3D object, with a plinth, a label card and a product strip (D-032). check ✓ (96 unit), build ✓, e2e **101 ✓ / 0 ✗** (9 skipped by design).

Product pages hang other pieces on a clothes rail (a port of the reference rail gallery, with real cut-out photographs) when at least three qualify, in place of the related cards (D-033).

## Known issues (live)

| ID | Issue | Phase |
| --- | --- | --- |
| D1 | ~~Reveals hide content from AT/keyboard (`autoAlpha`)~~ — fixed 2026-11-07 (opacity only) | ✅ |
| D2 | ~~Quick view does not return focus~~ — fixed (opener stored, restored on close) | ✅ |
| D3 | ~~Type utilities override Persian rules~~ — fixed (unlayered `:lang(fa)` rules, Vazirmatn fallback in every stack) | ✅ |
| D11 | ~~Intro restarted when PerformanceMonitor stepped the tier down (mobile)~~ — fixed (tier fallback state separate from intro config) | ✅ |
| D12 | ~~Skip during the scene wait replayed the intro (headline re-hidden, focus lost)~~ — fixed (D-024) | ✅ |
| D9 | ~~Footer year hard-coded~~ — fixed (cached `getCurrentYear`) | ✅ |
| D4 | ~~Lookbook horizontal maths LTR-only~~ — fixed (scrub and focus maths follow direction) | ✅ |
| D6 | ~~Homepage copy English on `/fa`~~ — fixed (bilingual content DTOs, all strings in messages) | ✅ |
| D5 | ~~Nav anchors only work on the homepage~~ — fixed (real routes) | ✅ |
| D-026 | Unknown `[category]` / `[slug]` return HTTP 200 + `noindex` + localised 404 (PPR) | Accepted |
| — | Search overlay (`/` key, flow F3) not built; `/search` page works | 8 |
| — | `/about` (brand story CTA) not built yet | 7 |
| — | Sample Pexels photography must be replaced by real NØVA photography before launch (`ASSETS.md` §7) | Launch |
| D8 | Initial JS 262 KB gzip after removing 3D and GSAP (was 327 KB), still over the 200 KB budget | 8 |
| D10 | ~~Prettier drift (46 files)~~ — fixed; `npm run check` green | ✅ |
| — | ~~No git commits yet~~ — baseline commit `1a9aad5` (2026-11-07) | ✅ |

## Performance snapshot

| Date | Build | Initial JS (gz) | 3D chunk (gz) | CSS (gz) | Method |
| --- | --- | --- | --- | --- | --- |
| 2026-11-07 | milestone 1 | 309 KB | 282 KB | 11 KB | `next build`; gzip of chunks referenced by `/` HTML |
| 2026-11-07 | phase 2b (next-intl) | 317 KB | — | — | same method on `/en` |
| 2026-11-08 | phase 3/4 (home + shop) | 327 KB | — | — | same method on `/en` |

## Phase log

| Date | Phase | Result |
| --- | --- | --- |
| 2026-11-07 | 0 | Audit + baseline (e2e 11 ✓ / 5 ✗, format ✗) + snapshot |
| 2026-11-07 | 1 | Docs + skills updated (D-016…D-022) |
| 2026-11-07 | 2 (part 1) | Format pass; D1, D2, D3, D11 fixed; `panel` token. check ✓, build ✓, e2e **16 ✓ / 0 ✗** (1 skipped by design) |
| 2026-11-07 | 2 (part 2) | next-intl 4.14.9, `[locale]` root layout + `(store)`, proxy, studio root layout, global 404, browser-store (+6 tests, +1 newsletter), chrome strings in en/fa, language switch, ESLint guardrails, D9 + D12 fixed. check ✓ (50 unit), build ✓, e2e **28 ✓ / 0 ✗** (1 skipped by design) |
| 2026-11-07 | 2 (part 3) | MediaImage + PlaceholderArt (9 shapes × 6 views, visually reviewed), Price, Badge, form controls, Accordion; `Media`/`Price` messages en/fa. Phase 2 ✅ |
| 2026-11-07 | 4 (data) | Catalogue domain model, 30 bilingual products / 3 collections / 6 size guides / sample reviews / coupons, validated mock repository, availability/badge/gallery/query/search/filter rules, catalog service, `gilet` placeholder. 81 unit tests. Order change: data before homepage (D-025) |
| 2026-11-08 | 3 + 4 (UI) + 6 (cart base) | Homepage on the catalogue (10 sections, bilingual, RTL hero + lookbook); `/shop`, `/shop/[category]`, `/collections`, `/collections/[slug]`, `/lookbook`, `/search` with URL filters; variant cart + `quoteCart` + drawer + legacy bag migration; wishlist store; milestone-1 product layer removed. check ✓ (85 unit), build ✓, e2e **53 ✓ / 0 ✗** (2 skipped by design) |
| 2026-11-08 | 5 | Product page: gallery (views, pointer zoom, full-screen dialog, mobile swipe), variant buy box, size guide table, details, labelled sample reviews, related, recently viewed, JSON-LD without ratings/placeholder images. check ✓ (87 unit), build ✓, e2e **75 ✓ / 0 ✗** (2 skipped by design) |
| 2026-11-24 | 5 (rail) | Clothes rail of real cut-outs replaces related cards when three or more pieces qualify (D-033). check ✓ (148 unit). Product e2e desktop ✓. Dossier page not started |
| 2026-12-02 | 5 (rail) | Rail rebuilt as a rack you flip through (D-033): real hangers kept, 7 cut-outs at 4x, n34/n35 added. check ✓ (145 unit). Rail, product and shop e2e ✓ (60 passed, desktop and mobile). Dossier page not started |
| 2026-12-07 | 5 (rail) | Rail rebuilt as a faithful port of the reference component (D-033). check ✓ (150 unit). Rail and product e2e ✓. Full e2e: 152 passed; one pre-existing homepage carousel announcement test fails on the phone viewport. Side and back photographs do not exist yet. Dossier page not started |
| 2026-12-19 | 5 (PDP) | Product page becomes the Turntable Dossier (D-034): chapters beside a plate that turns on scroll, flow mode and sticky buy bar elsewhere; gallery, accordion and ProductView removed. `e2e/dossier.spec.ts`. |
| 2026-12-19 | 4 (collections) | Collections index: four-layer scroll parallax header (native scroll timeline, no GSAP/Lenis) and compact chapters (D-035). e2e: `collections.spec.ts`. |
| 2026-12-19 | 4 (catalogue) | `/shop` and `/shop/[category]`: short four-layer parallax header with real product photographs, rising cards (D-036). `e2e/shop-header.spec.ts`. |
| 2026-12-19 | 4 (catalogue) | `/shop` becomes The Index (D-037): typographic list with a swinging print, slim bar, filter drawer; plain grid below 64rem or without hover. Category pages unchanged. `e2e/shop-index.spec.ts`. |
| 2026-12-21 | 4 (catalogue) | The Index withdrawn (D-038): `/shop` is the plain header, sidebar and grid again; category pages keep the D-036 header. Next: improve this page step by step with the owner. |
| 2026-12-21 | 4 (catalogue) | Product cards (D-039): a size strip rises on hover or focus (a size goes straight to the bag, sold-out sizes disabled), name and price on one line, the colour named. `e2e/card-quick-add.spec.ts`. |
| 2026-12-21 | 4 (catalogue) | Product card photograph turns over in 3D on hover and swings in on colour change (D-040). Tests in `e2e/card-quick-add.spec.ts`. |
| 2026-12-21 | 4 (catalogue) | Shop floor (D-041): category tabs with counts, "My size" tailor's rule saved on the device, cards step back when out of it, compact header. `e2e/shop-size.spec.ts`, `size-fit.test.ts`. |
| 2026-12-21 | 4 (catalogue) | D-041 withdrawn (D-042): no saved size, no tabs; the work goes into the product card itself. |
| 2026-12-21 | 4 (catalogue) | Product card polish (D-043): frosted round heart with pop, light on the turn, contact shadow, name underline, round swatches, sold-out recedes. |
| 2026-12-21 | 4 (catalogue) | Product card "bold contemporary" (D-044): tinted tile, 3D tilt (one shared rAF), stickers, glass size tray, new card faces and tokens. `tone.test.ts`, `e2e/card-quick-add.spec.ts`. |
| 2026-12-21 | 1 (foundation) | Design system rolled out project-wide (D-045): chalk/ink chassis, flame/lime/amber accents, Bricolage Grotesque + Instrument Sans, radius tokens, rounded primitives and frames. |
| 2026-12-21 | 2 (homepage) | Homepage sections and rhythm (D-046): collection as a dealt hand of cards, Shop the look with answering pins, fanned lookbook, taped brand story, lime newsletter tile, tighter carousel / The Edit / Stage. `e2e/home.spec.ts` unchanged. |
| 2026-12-21 | 4 (catalogue) | `/shop` header and sidebar (D-047): count-up coin, category doors, sticky filter tool with chips, histogram price range, bottom filter sheet. `shop-floor.test.ts`, `e2e/shop-floor.spec.ts`. |
| 2026-12-21 | 0 (foundation) | Brand fonts self-hosted (D-048): three woff2 files in `src/styles/fonts/` via `next/font/local`; `next dev` no longer depends on Google Fonts. |
| 2026-12-27 | 4 (product page) | Clothes rail restaged (D-049): panel tinted by the piece in front, travelling arch and buy label, lean toward the pointer, opening slide, coloured detail view. `rail.css`, `rail.test.ts`, `e2e/clothes-rail.spec.ts`. |
| 2026-12-27 | 1 (foundation) | Site header (D-050): ink notice, floating glass dock on scroll, current-page pill, hover/focus panels with real photographs, segmented language control, bag count coin with pop, new phone menu, shop sidebar offset follows the header. `e2e/header.spec.ts`, `current.test.ts`. |
| 2026-12-27 | 2 (homepage) | Turntable Stage restaged as a tinted panel (D-051). `stage.css`, `e2e/best-sellers-stage.spec.ts`. |
| 2026-12-27 | 5 (PDP) | Product page becomes the Falling Photograph (D-052): a staircase of four moulds, a card that falls and turns over between them. `fall.test.ts`, `dossier.test.ts`, `e2e/dossier.spec.ts`. |
| 2026-12-27 | 5 (PDP) | Falling Photograph tied to the scroll, three manners of falling, no frames or captions (D-053). |
| 2026-12-28 | 5 (PDP) | Falling Photograph becomes a bending sheet of paper with spring physics, light and its own shadow (D-054). `print.test.ts`, `fall.test.ts`. |
| 2026-12-28 | 5 (PDP) | Reviews become folded notes (D-055): a pile in 3D, one sheet unfolding in front of it, sample reviews for every product. The phone buy bar no longer slides under later sections. `notes.test.ts`, `reviews.test.ts`, `e2e/reviews.spec.ts`. |
| 2026-12-28 | 5 (PDP) | Reviews restaged as a lookbook-like fan of product photographs with folded notes (D-056). `notes.test.ts`, `e2e/reviews.spec.ts`. |
| 2026-12-28 | 1 (foundation) | Footer redesigned (D-057): large category links, disclosure card, NØVA as standing 3D letters that turn to the mouse. `footer.css`, `e2e/footer.spec.ts`. |
