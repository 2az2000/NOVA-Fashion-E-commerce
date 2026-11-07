# Existing project audit — NØVA → Hybrid Immersive Commerce

Audit date: **2026-11-07** · Scope: entire repository (implementation files read, not just names) ·
Mode: read-only (no application code changed during the audit).

## 0. Summary

NØVA today is a **single-page cinematic homepage prototype** with a production-grade foundation:
pinned modern stack, strict TypeScript, token-based design system, repository/DTO data layer, a
custom procedural 3D garment system, a dev-only render studio, GSAP motion system with an intro
storyboard, unit + e2e tests, and 18 documentation files + 7 Claude Code skills.

It is **not yet a store**: one route, no catalog, no PDP, no wishlist/checkout/account, no i18n,
English hard-coded in components, a domain model without variants/stock/SKU, and product imagery
that consists of 3D concept renders. The transformation is an **expansion with targeted refactors**,
not a rewrite: ~70 % of the existing code is kept or refined.

Rollback point: a full snapshot (245 files) was taken before any change
(scratchpad `nova-baseline-2026-11-07.tgz`). **The git repository has no commits** — see §10.

## 1. Current architecture

```
src/app/                 layout.tsx (root: fonts, html lang/dir from config/i18n, metadata)
  (site)/layout.tsx      intro bootstrap script, SkipLink, SiteHeader, <main>, SiteFooter, SmoothScroll
  (site)/page.tsx        homepage: getHomepageContent() → Hero, CollectionShowcase, FeaturedProducts,
                         CampaignLookbook, ProductPreviewDialog
  studio/[shot]          DEV-ONLY concept-render studio (404 in production) + studio/manifest route
  not-found.tsx, icon.svg
src/features/            hero, garments, products, collections, campaigns, cart, navigation,
                         newsletter, studio
src/components/          ui (shadcn: button, dialog, sheet) · layout · shared (brand primitives)
src/data/                mock DTOs → Zod schemas → mappers → repositories (factory) → homepage loader
src/config/              site, env (Zod), i18n (locale map only), motion tokens, quality tiers
src/lib/                 format, storage (safe localStorage), device, motion/{gsap,scroll}
src/types/               commerce.ts, content.ts (domain)
src/styles/              tokens.css (raw + semantic @theme), base.css (type scale, grid, utilities)
```

Rendering: Cache Components on; homepage prerendered static (`cacheLife("hours")`). Server
Components by default; client leaves for hero stage, cards, dialogs, header, reveals.

## 2. Existing routes

| Route | Type | Status |
| --- | --- | --- |
| `/` | Static (1h revalidate) | Working homepage |
| `/studio/[shot]`, `/studio/manifest` | Dev-only | 404 in production (24 prerendered 404s — minor waste) |
| `/_not-found` | Static | Custom 404 (English only) |
| In-page anchors `#collection #featured #lookbook #top` | — | Header/footer nav **only works on the homepage** |

None of the 31 routes in the new sitemap exist yet.

## 3. Existing components (implementation reviewed)

| Area | Files | Notes |
| --- | --- | --- |
| UI primitives | `ui/button.tsx` (cva: signal/outline/ghost/link), `ui/dialog.tsx`, `ui/sheet.tsx` | Fully restyled to tokens, radius 0, a11y via Radix |
| Brand primitives | `TechLabel`, `FrameCorners`, `SectionHeader`, `ConceptImage`, `Wordmark`, `AnchorLink`, `Reveal`, `ErrorBoundary`, `InlineScript` | Solid, reusable |
| Layout | `SiteHeader` (scroll-state header, anchors, Bag, MobileMenu), `SiteFooter` (+ `FooterWordmark`), `SkipLink`, `SmoothScroll` (Lenis) | Header/footer need real routes, search, wishlist, account, language switch |
| Hero | `HeroStage` (capability → tier, lazy canvas, intro, scroll push-in, hotspot, skip), `HeroCopy`, `HeroPoster` (art-directed `<picture>`), `InspectButton`, `intro-timeline`, `hero-signals`, `intro-mode`, `stage-layout` | High quality; English-only copy |
| 3D scene | `HeroCanvas`, `HeroScene`, `CameraRig`, `HeroLighting` (rim spots), `SceneEnvironment` (lightformers), `Architecture` (instanced), `Portal` (liquid chrome + dial), `Particles`, `HeroGarment` | ≈ 10 draw calls, tiered, disposed, signals-driven |
| Garments | `build-top`, `build-trouser`, `surface`, `noise`, `fabric-material` (+ scan/wire shader chunks), `palette`, `specs`, `GarmentModel` | 4 procedural garments (parka, hoodie, gilet, trouser) |
| Studio | `shots.ts` (24 shots), `studio-canvas.tsx`, `scripts/render-concepts.mjs` | Reproducible owned imagery pipeline |
| Products | `ProductCard` (scan-wipe hover, swatches), `ProductPreviewDialog` (colour/size radios, add to bag), `FeaturedProducts`, `StaggeredGrid`, `ColorSwatches`, `preview-store` | Good UX base; model too simple |
| Cart | `cart-logic` (pure, tested), `cart-store` (Zustand persist, skipHydration), `Bag` (sheet + live region) | No stock validation, no variant/SKU |
| Collections / Campaigns | `CollectionShowcase` + `ParallaxMedia`, `LookbookTrack` (sticky horizontal scrub / native snap) + `FilmSlot` | Editorial quality; LTR-only horizontal maths |
| Newsletter | `NewsletterForm` + Zod schema | Honest "prototype" confirmation |

## 4. Visual system

Tokens: void `#080A0F`, void-2, graphite `#171C27`, graphite-2, silver, cyan, violet, text, text-2,
text-3, danger; semantic Tailwind colours; Tailwind default palette removed (`--color-*: initial`);
radius 0; fonts Space Grotesk (display), Sora (body), JetBrains Mono (labels), Vazirmatn (fa, not
preloaded). Signature motifs: viewfinder corners, mono technical labels, cyan scan line, indices.
Visual review (screenshots 1440×900 / 390×844) confirms a distinctive, coherent identity.
**Missing for the new brief:** a *charcoal* step between graphite and void-2, form-control styles,
commerce badges (New / Sale / Sold out), price/compare-at styles, Persian typographic rules.

## 5. Animation system

GSAP 3.15 (+ ScrollTrigger, SplitText registered in `lib/motion/gsap.ts`), `@gsap/react` `useGSAP`
everywhere, motion tokens in `config/motion.ts`, Lenis on fine pointers via `gsap.ticker`,
`heroSignals` bridge for 3D, `Reveal` (line/fade/wipe/rule), `StaggeredGrid`, `ParallaxMedia`,
`FooterWordmark` scan reveal, header hide/show via data attributes. Reduced motion respected
(matchMedia + CSS kill switch). Intro verified in production build: ≈ 6 s storyboard, skip, quick
mode for returning visitors, failsafe. **Defect:** reveals use `autoAlpha` → `visibility:hidden`
removes not-yet-revealed content from the tab order and accessibility tree (see §11).

## 6. 3D implementation

Procedural garments are stylised CGI. They read well **as an art object in the hero** ("specimen in
the aperture") but as product imagery they make the store feel like a demo — the new brief is right
about that. Decision: keep the 3D hero and the studio (editorial/campaign imagery, hero poster), and
stop using renders as the primary product gallery (§13 placeholder system replaces that role).
Performance: 3D chunk **282 KB gzip**, lazy, never in the initial bundle (verified).

## 7. Libraries and versions (installed, verified 2026-11-04)

next 16.4.5 · react/react-dom 19.3.1 · three 0.187 · @react-three/fiber 9.8.2 · drei 10.7.9 ·
gsap 3.15.1 · @gsap/react 2.1.2 · lenis 1.3.27 · zustand 5.0.16 · zod 4.6.7 · radix-ui 1.8.1 ·
cva 0.7.1 · cn 0.5.2 · tw-animate-css 1.4.0 · lucide-react 1.68.0 · TS 5.9.3 · Tailwind 4.3.4 ·
ESLint 9.39.5 · Prettier 3.9.10 · Vitest 5.1.0 · @playwright/test 1.64.1 · shadcn 4.23.0 (dev).
Rationale for every pin is in `TECH_STACK.md` / `DECISION_LOG.md` (D-002 TS 5.9, D-003 ESLint 9,
D-004 React < 19.4 for R3F).

**Candidate addition:** `next-intl@4.14.9` — peers `next ^16`, `react ^19` ✓; supports Next 16
`proxy.ts`; locale via `next/root-params` (Next ≥ 16.3 ✓) keeps static rendering and works with
Cache Components (root param becomes a cache key). Server Actions/Route Handlers need an explicit
locale. No other new runtime dependency is required.

## 8. Documentation and Claude Code configuration

18 docs (`CLAUDE.md`, `AGENTS.md`, `DESIGN.md`, `MOTION.md`, `ASSETS.md`, 13 in `docs/`), 7 skills
(`frontend-architecture`, `creative-art-direction`, `threejs-r3f`, `gsap-motion`,
`responsive-design`, `performance-optimization`, `accessibility`), `.claude/settings.json`
(allow-list for npm scripts, deny reading `.env*`).

| Doc issue | Detail |
| --- | --- |
| Missing but referenced | `docs/IMPLEMENTATION_ROADMAP.md`, `docs/DESIGN_SYSTEM.md` (index + skills link to them) |
| Outdated direction | `PROJECT_OVERVIEW`, `PRODUCT_REQUIREMENTS` describe a homepage-only milestone; "out of scope" now in scope |
| Spec/implementation drift | `MOTION_SYSTEM` §2 says camera passes "through the aperture" (implemented: push-in to 0.46×); `MOTION.md` §8 float 0.6 Hz (implemented 0.2 Hz); `DESIGN.md` claims `type-display-2xl` fits 320 px (hero uses dedicated `type-hero`) |
| 3D-centric emphasis | `ART_DIRECTION`, `3D_PIPELINE`, `ASSETS` present renders as product imagery |
| Missing topics | i18n/RTL, routes & user flows, commerce data model, SEO |
| Skills gaps | no i18n/RTL, no commerce-domain, no testing/QA skill; performance skill lacks SEO |

## 9. Reusable assets

24 owned concept renders (`scripts/concept-shots.json`): 14 product, 2 collection, 5 lookbook,
1 film poster, 2 hero posters — all labelled concept. Fonts via `next/font` (OFL). No third-party
images, GLBs, HDRIs or videos. All reusable as **editorial / campaign** imagery.

## 10. Baseline verification (before any change)

| Check | Result |
| --- | --- |
| `tsc --noEmit` | ✅ 0 errors |
| `eslint` | ✅ 0 problems |
| `prettier --check` | ❌ **46 files unformatted** → `npm run check` fails at its format step (pre-existing) |
| `vitest run` | ✅ 7 files, 43 tests |
| `next build` | ✅ `/` static, studio paths → 404 |
| Playwright (prod server :3100) | ⚠️ **11 passed, 5 failed, 1 skipped** — all 5 are real product defects (§11 D1, D2) |
| Runtime console (dev + prod, desktop + mobile) | ✅ no errors (dev-only R3F `THREE.Clock` deprecation warning) |
| Initial JS (homepage, gzip) | ⚠️ **309 KB** vs 200 KB budget (React DOM + Next ≈ 117 KB; GSAP+Radix+Zustand+Lucide ≈ 81 KB; Zod classic + Lenis ≈ 39 KB) |
| 3D chunk (lazy, gzip) | ✅ 282 KB (budget 320 KB) |
| CSS (gzip) | ✅ 11 KB |
| Git | ⚠️ repository initialised, **no commits** — no history to diff or revert |
| Environment | Another process serves the NØVA dev server on :3000 (left untouched) |

## 11. Incomplete or problematic areas (defects first)

| ID | Problem | Impact | Fix |
| --- | --- | --- | --- |
| D1 | `Reveal` / `StaggeredGrid` animate `autoAlpha` | Unrevealed cards, form fields and links are unfocusable and hidden from AT (4 e2e failures) | Animate `opacity` only; keep elements focusable |
| D2 | Preview dialog opened via store, no Radix trigger | Focus lands on `<body>` after close (WCAG 2.4.3) | Store the opener element; restore in `onCloseAutoFocus` |
| D3 | Utility letter-spacing / uppercase beat `:lang(fa)` (same specificity, later layer) | Persian text in mono labels would be tracked → broken letter joining | `:lang(fa)` overrides inside each type utility |
| D4 | Lookbook horizontal track maths and `x` direction are LTR-only | Broken in RTL | Direction-aware sign |
| D5 | Header/footer anchors are homepage-only | Dead navigation on any new page | Real routes; anchors only for in-page |
| D6 | All UI strings hard-coded English | No Persian | next-intl messages |
| D7 | Product model has no variants/SKU/stock, single category enum, no compare-at | Cannot meet the commerce brief | New domain model (§13) |
| D8 | Zod classic ships to the client for one email field | ~15 KB+ initial JS | `zod/mini` on the client or server-side validation |
| D9 | Footer year hard-coded `2026` | Stale content | Derive at build |
| D10 | Prettier drift (46 files) | `npm run check` red | One formatting pass, no logic changes |

## 12. Compatibility issues

- **Routing:** `[locale]` must own `<html lang dir>` → the root layout moves to
  `app/[locale]/layout.tsx`; the dev studio needs its own root layout (`app/studio/layout.tsx`);
  a global 404 outside `[locale]` needs `app/global-not-found.tsx`.
- **Proxy:** Next 16 uses `src/proxy.ts` (not `middleware.ts`) for locale negotiation + cookie.
- **Cache Components:** locale must come from root params (not headers) inside `"use cache"`.
- **Fonts:** Space Grotesk / Sora / JetBrains Mono have no Persian glyphs → fa uses Vazirmatn for
  display, body and labels, with tracking 0 and no uppercase; Vazirmatn must be preloaded on `/fa`.
- **Motion in RTL:** horizontal scrubs, hover wipes and arrow nudges must flip.
- Known, accepted: ESLint 9 (plugins not on 10), dev-only minimatch advisories, React pinned < 19.4.

## 13. Technical debt

Prettier drift · missing roadmap/design-system docs · docs/implementation drift (§8) · studio
prerenders 24 production 404 pages · initial JS over budget · product hex swatches in DTOs (fine as
data, but needs to move to the variant colour model) · `ConceptImage` coupled to concept renders ·
cart stores display snapshots but no SKU · no SEO metadata per page, no sitemap/robots.

## 14. Classification

| Subsystem | Class | Reason / required change |
| --- | --- | --- |
| Stack, configs (`next.config`, `tsconfig`, ESLint, Prettier, Vitest, Playwright) | **KEEP** | Sound. Add next-intl plugin + proxy; studio exclusions |
| Design tokens + type scale (`tokens.css`, `base.css`) | **REFINE** | Add charcoal, form, badge tokens; Persian overrides (D3) |
| shadcn `button` / `dialog` / `sheet` | **KEEP** | Add only primitives needed (checkbox, accordion, slider) |
| `TechLabel`, `FrameCorners`, `SectionHeader`, `Wordmark`, `ErrorBoundary`, `InlineScript`, `SkipLink` | **KEEP** | Localise strings only |
| `Reveal`, `StaggeredGrid` | **REFINE** | D1 |
| `AnchorLink` | **REFINE** | Locale-aware; cross-page fallback to `Link` |
| `ConceptImage` | **REFACTOR** → `MediaImage` | Generic owned/placeholder/licensed media renderer |
| `SiteHeader`, `MobileMenu`, nav config | **REFACTOR** | Real routes, search overlay, wishlist, account, locale switch, full-screen menu |
| `SiteFooter`, `FooterWordmark` | **REFINE** | Real info links, localisation, D9 |
| `SmoothScroll`, `lib/motion/*`, motion tokens | **KEEP** | Reuse everywhere; route-change scroll reset |
| Hero stage, intro, signals, copy, poster | **KEEP / REFINE** | Localised copy; CTAs → `/shop`, PDP; RTL composition |
| 3D scene (portal, architecture, particles, lighting, environment, camera) | **KEEP** | Best part of the brand experience |
| Procedural garments + studio | **KEEP** (role change) | Hero + editorial/campaign imagery only — no longer the product gallery |
| Product domain types (`types/commerce.ts`) | **REPLACE** | Variants/SKU/stock/localisation/6 categories cannot be retrofitted without breaking every field (D7) |
| DTO → Zod → mapper → repository pattern | **KEEP / REFACTOR** | Extend with catalog/collection/order/customer repositories + service layer |
| Mock data (`data/mock/*`) | **REPLACE** (expand) | 4 products → ~30 across 6 categories, bilingual |
| `homepage.ts` loader | **REFACTOR** | New sections; locale parameter |
| `cart-logic`, `cart-store` | **REFACTOR** | Variant/SKU based, stock validation, coupons, snapshots |
| `Bag` | **REFACTOR** → `CartDrawer` | Keep live region + persistence pattern |
| `ProductCard` | **REFINE** | Badges, compare-at, wishlist, quick add, placeholder media |
| `ProductPreviewDialog` + `preview-store` | **REFINE** → Quick View | D2; variant-aware |
| `FeaturedProducts` | **REFINE** | Reused for New Arrivals / Best Sellers |
| `CollectionShowcase`, `ParallaxMedia` | **KEEP / REFINE** | Link to `/collections/[slug]`; localise |
| `LookbookTrack` | **KEEP / REFINE** | Reused on `/lookbook`; D4 |
| `NewsletterForm` | **REFINE** | Localised errors; D8 |
| `config/i18n.ts` | **REPLACE** | Superseded by next-intl `routing.ts` (keeps `getDirection` semantics) |
| Unit tests | **KEEP / REFACTOR** | Update for new model; add catalog/filter/checkout tests |
| E2E tests | **REFINE** | Already found D1/D2; extend per acceptance criteria |
| Docs | **REFINE** + create missing | See §15 Phase 1 |
| Skills | **REFINE** + 3 new | `commerce-domain`, `i18n-rtl`, `testing-qa` |
| `tsconfig.tsbuildinfo` (0 bytes), `test-results/` | — | Ignored build artifacts; not tracked, nothing to remove |

**REMOVE: none.** Nothing in the project is obsolete; the only role removed is "3D renders as the
product gallery".

## 15. Transformation plan

### 15.1 Component mapping

| Existing component | Responsibility today | Status | Required change | Target feature | Depends on | Regression risk |
| --- | --- | --- | --- | --- | --- | --- |
| `app/layout.tsx` | Root html/fonts/metadata | Working | Move into `[locale]/layout.tsx`; `lang`/`dir` from locale; Vazirmatn preload on fa | i18n routing | next-intl, proxy | **High** (every page) |
| `(site)/layout.tsx` | Chrome + intro bootstrap | Working | Becomes `[locale]/(store)/layout.tsx`; bootstrap only on home | All storefront pages | i18n | Medium |
| `(site)/page.tsx` | Homepage | Working | `[locale]/page.tsx` with 10 sections | Homepage | catalog services | Medium |
| `HeroStage`/`HeroCopy` | Cinematic hero | Working | Translated copy, CTAs to `/shop` + PDP, RTL composition | Homepage hero | i18n | Medium (intro choreography) |
| `SiteHeader` | Anchor nav + bag | Working | Routes, search overlay, wishlist, account, language switch, full-screen nav | Global nav | routes, stores | **High** |
| `Bag` | Sheet cart | Working | → `CartDrawer` over the new cart service | Cart | cart refactor | Medium |
| `ProductCard` | Specimen card | Working | Badges, compare-at, wishlist, quick add, `MediaImage` | Catalog, home rails | model, wishlist | Medium |
| `ProductPreviewDialog` | Quick view | Working (D2) | Variant model, focus return | Quick View | model, cart | Medium |
| `cart-logic`/`cart-store` | Cart rules + persistence | Working | Variant/SKU/stock/coupon | Cart, checkout | model, storage | Medium (tests guard it) |
| `types/commerce.ts` + mock + mappers | Domain/data | Working | New Product/Variant model, bilingual mocks, more repositories | Whole store | — | **High** (all product UI) |
| `Reveal`/`StaggeredGrid` | Scroll reveals | Defect D1 | opacity-only | All sections | — | Low |
| `LookbookTrack` | Film strip | Working | RTL; reuse on `/lookbook` | Lookbook | i18n | Low |
| `CollectionShowcase` | Editorial spread | Working | Collection data from repo; link | Home + `/collections/[slug]` | collections repo | Low |
| Studio | Concept renders | Working | Own root layout; exclude from prod build | Editorial imagery | routing | Low |

### 15.2 Phases (incremental — each ends with typecheck, lint, unit, build, e2e, docs)

| Phase | Deliverables | Exit criteria |
| --- | --- | --- |
| **0 Audit** | This document; baseline; snapshot | ✅ done |
| **1 Planning & docs** | Update PRD, overview, architecture (routes, flows, data model, i18n), art direction (3D role), assets (placeholder system), roadmap, decision log; `CLAUDE.md`; skills (refine 7, add 3) | Docs coherent, no drift |
| **2 Foundation** | Formatting pass (D10); fix D1–D3; next-intl + `[locale]` routing + proxy; tokens (charcoal, forms, badges, fa rules); `MediaImage` + placeholder art system; storage service | Home works in `/en` and `/fa`, e2e green |
| **3 Homepage** | 10 sections: header, hero, new arrivals, featured collection, best sellers, category explorer, lookbook, brand story, newsletter, footer | Every CTA routes somewhere real |
| **4 Catalog** | Domain model + ~30 bilingual products, repositories + services, `/shop`, `/shop/[category]`, filters/sort/search in URL, `/collections`, `/collections/[slug]`, `/search`, search overlay | Filters + sort + search combine; shareable URLs |
| **5 PDP** | `/product/[slug]`: gallery (6 image types, zoom, colour-specific), variant matrix + stock, size guide, shipping/returns, related, recently viewed | Unavailable variants cannot be added |
| **6 Shopping** | Cart page + drawer, wishlist, checkout (Zod, shipping methods, payment disabled), mock orders with snapshots, success page | Persisted after refresh |
| **7 Account & info** | Simulated login/register/logout, profile, addresses, orders + detail; about, contact, faq, shipping, returns, size guide; error/loading/empty states | All sitemap routes resolve |
| **8 Quality** | Desktop/tablet/mobile × en/fa visual review, a11y, SEO (metadata, sitemap, robots, JSON-LD), performance, full e2e, build | Acceptance criteria §21 of the brief |

### 15.3 Key decisions to log in Phase 1

- D-017 Adopt **next-intl 4.14.9** with `[locale]` + `next/root-params` (vs. hand-rolled dictionaries).
- D-018 Product imagery = **in-code placeholder art system** (`source: "placeholder"`); 3D renders
  demoted to editorial/campaign (`source: "owned"`, labelled concept).
- D-019 New Product/Variant domain model replaces `types/commerce.ts` (stock + SKU on variant;
  localised fields; order snapshots).
- D-020 Client persistence through one `browser-store` service (cart, wishlist, session, orders,
  addresses, recently viewed); no direct `localStorage` in features.
- D-021 Multiple root layouts (`[locale]`, `studio`) + `global-not-found`.
