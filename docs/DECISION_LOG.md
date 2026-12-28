# Decision log

Format: decision · reason · alternatives · consequences · date. Never silently reverse an entry —
add a new one that supersedes it.

### D-001 — Next.js 16.4 App Router with Cache Components
- **Reason:** Current stable (16.4.5 incl. Nov 2026 security release); Server Components for static
  editorial content; Cache Components is the recommended default for new apps as of 16.4.
- **Alternatives:** Vite + React SPA (no SSR/SEO, manual image pipeline); Remix/React Router 7.
- **Consequences:** Data loaders use `"use cache"`; dynamic APIs must sit under Suspense.
- **Date:** 2026-11-04

### D-002 — TypeScript 5.9.3, not 6.x or 7.x
- **Reason:** TS 7.0 (native port) is outside `typescript-eslint`'s peer range (`<6.1.0`), which
  `eslint-config-next` depends on. TS 6.0 is in range but changes defaults (e.g. `types: []`), and
  the official create-next-app 16.4.5 template still targets `^5`.
- **Alternatives:** TS 6.0.3 (compatible, revisit); TS 7 with linting disabled (rejected).
- **Consequences:** Re-evaluate when create-next-app moves to TS 6 and typescript-eslint supports 7.
- **Date:** 2026-11-04

### D-003 — ESLint 9.39.5 (flat config), not ESLint 10
- **Reason:** `eslint-plugin-react@7.37.5`, `eslint-plugin-import@2.32.0` and
  `eslint-plugin-jsx-a11y` (bundled by `eslint-config-next`) declare peers up to ESLint 9.
- **Alternatives:** ESLint 10 with `--legacy-peer-deps` (rule crashes likely); Biome (loses
  jsx-a11y + Next rules).
- **Consequences:** npm warns that 9.x is unsupported; 17 moderate dev-only `minimatch` advisories
  accepted (see TECH_STACK.md). Upgrade as soon as the plugins support 10.
- **Date:** 2026-11-04

### D-004 — React 19.3.x pinned below 19.4
- **Reason:** `@react-three/fiber@9.8.2` peer range is `>=19 <19.4`.
- **Consequences:** Do not bump React minor without checking R3F.
- **Date:** 2026-11-04

### D-005 — Tailwind CSS 4 via `@tailwindcss/turbopack`, shadcn/ui with Radix base
- **Reason:** Matches the 16.4 template (no PostCSS); shadcn gives owned, accessible primitives
  (Dialog/Sheet) that we restyle fully. `cn` (shadcn's compiled class merger) replaces
  `clsx` + `tailwind-merge`. `shadcn` moved to devDependencies (only its CSS is consumed at build).
- **Alternatives:** Hand-rolled Radix wrappers; Base UI base.
- **Consequences:** Radius token set to 0; all shadcn colour variables mapped to NØVA tokens.
- **Date:** 2026-11-04

### D-006 — R3F as the 3D runtime; procedural garment for milestone 1
- **Reason:** React-integrated scene, declarative composition, Drei utilities. No licensed garment
  GLB is available without manual download (Sketchfab requires login), and CLO 3D work is a
  production task. A procedural garment system lets us art-direct silhouette, folds and materials now
  and is replaceable by GLB behind the same component API.
- **Alternatives:** Spline scene (less control, heavier runtime); downloading a random free model
  (licence risk, inconsistent style).
- **Consequences:** Garment realism is stylised; documented swap path in `3D_PIPELINE.md` §5.
- **Date:** 2026-11-04

### D-007 — GSAP ↔ R3F bridge through a plain `heroSignals` object
- **Reason:** GSAP owns timelines; R3F owns per-frame updates. Tweening numbers on a plain object
  avoids React re-renders and prevents two systems writing the same Three property.
- **Alternatives:** React state (re-renders at 60fps); GSAP tweening Three objects directly
  (ownership conflicts with damping/parallax).
- **Consequences:** Scene components must damp toward signal values every frame.
- **Date:** 2026-11-04

### D-008 — Lenis enabled only for fine pointers without reduced motion
- **Reason:** Smooth wheel scrolling suits the cinematic scroll; it integrates via `gsap.ticker`
  and `ScrollTrigger.update`. Touch devices already have native momentum.
- **Consequences:** Anchor links use `lenis.scrollTo` when active; native otherwise.
- **Date:** 2026-11-04

### D-009 — No Motion, Rive, TanStack Query, React Hook Form, postprocessing yet
- **Reason:** No current need (see TECH_STACK.md "Deliberately not installed").
- **Consequences:** Adding any requires a new entry.
- **Date:** 2026-11-04

### D-010 — Zustand for cart + preview state; persisted cart with `skipHydration`
- **Reason:** Cross-tree state (header, sheet, dialog, hero). `skipHydration` + manual rehydrate
  avoids SSR mismatches.
- **Date:** 2026-11-04

### D-011 — All prototype imagery = original concept renders from an in-repo studio
- **Reason:** Unsplash's search API now requires authorization and scraping is not acceptable; stock
  photos of other brands' garments would be fake merchandise. Rendering our own procedural garments
  through a dev-only `/studio` route + Playwright gives owned assets with a consistent grade, and the
  same pipeline produces the hero's static fallback poster.
- **Alternatives:** Manual Unsplash curation (still possible later, see ASSET_GUIDELINES.md §3);
  flat placeholders (fails the visual gate).
- **Consequences:** Imagery is stylised CGI; every item flagged `isConcept`. Real photography
  replaces it via data paths only.
- **Date:** 2026-11-04

### D-012 — Intro mode resolved pre-paint via inline script (`html[data-intro]`)
- **Reason:** Hiding intro elements must happen before first paint to avoid flashes; mode depends
  on `localStorage` and media queries that the server cannot know.
- **Consequences:** `suppressHydrationWarning` on `<html>`; a 4s failsafe removes the attribute if
  JS fails; no-JS users never see hidden content.
- **Date:** 2026-11-04

### D-013 — Root-level DESIGN/MOTION/ASSETS hold rules; `docs/` companions hold inventory/specs/research
- **Reason:** The brief lists both root files and `docs/DESIGN_SYSTEM.md`, `MOTION_SYSTEM.md`,
  `ASSET_GUIDELINES.md`. Splitting rules from specs avoids duplicated content drifting apart.
- **Date:** 2026-11-04

### D-014 — Exact version pinning
- **Reason:** 3D and animation libraries change behaviour in minors; reproducible visuals matter.
- **Consequences:** `.npmrc save-exact=true`; upgrades are deliberate PRs with visual review.
- **Date:** 2026-11-04

### D-015 — Vitest + Playwright (system Chrome) for tests
- **Reason:** Vitest is fast and ESM-native for logic tests; Playwright with `channel: "chrome"`
  needs no browser download locally and also drives the concept-render pipeline.
- **Consequences:** CI must install a Playwright browser or provide Chrome.
- **Date:** 2026-11-04

### D-016 — `react-hooks/immutability` disabled inside 3D folders only
- **Reason:** R3F's documented pattern mutates imperative Three.js resources (materials, uniforms,
  cameras) in `useFrame`; they are GPU resources, not React state. The React Compiler rule flags
  every such mutation.
- **Alternatives:** wrapping every resource in refs (noise, no safety gain).
- **Consequences:** scoped in `eslint.config.mjs` to `hero/scene`, `garments`, `studio`.
- **Date:** 2026-11-05

### D-017 — next-intl 4.14.9 with `[locale]` routing and `next/root-params`
- **Reason:** Persian must be a complete, routed locale. next-intl peers Next 16 / React 19, ships
  locale-aware navigation, ICU plurals and formatters, supports Next 16 `proxy.ts`, and reads the
  locale from `next/root-params` (Next ≥ 16.3) so pages stay static and `"use cache"` scopes are
  keyed by locale.
- **Alternatives:** hand-rolled typed dictionaries (no plurals/formatting/navigation helpers;
  re-implementing a solved problem).
- **Consequences:** root layout moves under `app/[locale]`; Server Actions take `locale`
  explicitly; `config/i18n.ts` becomes a thin wrapper.
- **Date:** 2026-11-07

### D-018 — Product imagery = in-code "tech-flat" placeholder system; renders become editorial
- **Reason:** No NØVA product photography exists. The brief forbids presenting renders or AI images
  as photographs, and procedural garments as the primary gallery made the store feel like a demo.
  Fashion tech-pack flats are an honest, recognisable stand-in: per-category line drawings on
  graphite, view-specific compositions, colour-tinted per variant, stamped "Placeholder".
- **Alternatives:** stock photography (licence/likeness risk, other brands' garments); more renders
  (still CGI, only four garment models).
- **Consequences:** `ProductImage.source = "placeholder"`, `url = "placeholder:{shape}/{type}"`,
  rendered by `MediaImage`. Swapping in photography changes data only. Concept renders stay as
  `editorial` images (`source: "owned"`, labelled "Concept render").
- **Date:** 2026-11-07

### D-019 — New Product / ProductVariant domain model (supersedes the milestone-1 `Product`)
- **Reason:** Stock and SKU must live on variants; six categories; compare-at prices; localised
  fields; order snapshots. The old shape (colours with media + sizes) cannot express availability.
- **Consequences:** Money stays integer minor units (refinement of the brief's `price: number`);
  every product UI is updated in the same phase; DTO → Zod → mapper pattern kept.
- **Date:** 2026-11-07

### D-020 — One browser persistence service
- **Reason:** cart, wishlist, session, customers, addresses, orders and recently viewed all need
  device persistence; scattering `localStorage` calls would be untestable and unsafe.
- **Consequences:** `src/lib/browser-store.ts` (versioned keys, Zod-validated reads, SSR-safe) is the
  only module touching `localStorage`; Zustand `persist` uses it as storage.
- **Date:** 2026-11-07

### D-021 — Multiple root layouts (`[locale]`, `studio`) + `global-not-found`
- **Reason:** `<html lang dir>` must come from the locale; the dev studio must stay outside locale
  routing and storefront chrome.
- **Consequences:** navigating between root layouts is a full page load (acceptable: studio is dev
  only). Unmatched paths outside a locale use `app/global-not-found.tsx`.
- **Date:** 2026-11-07

### D-022 — Server Actions as the client's pricing/stock authority
- **Reason:** client carts hold IDs only; prices and stock must come from the repository at quote
  and order time so order snapshots are trustworthy and mock → API is a drop-in change.
- **Consequences:** `quoteCart`, `getProductsByIds`, `searchProducts` actions; no TanStack Query yet
  (D-009 still holds — revisit if client-side caching becomes necessary).
- **Date:** 2026-11-07

### D-023 — next-intl wiring details (implements D-017)
- **Decision:** `localePrefix: "always"`; NEXT_LOCALE cookie persisted 1 year; locale from
  `next/root-params` in `src/i18n/request.ts` (explicit `locale` override for Server Actions);
  `timeZone: "UTC"`; type-safe keys via `AppConfig` (`src/types/next-intl.d.ts`, en.json is the
  source catalogue); `experimental.globalNotFound` enabled for the multi-root-layout 404.
- **Guardrails:** ESLint forbids `next/link` and `next/navigation` routing APIs outside
  `src/i18n`, the studio and the global 404; ESLint forbids `localStorage`/`sessionStorage` outside
  `browser-store.ts` (D-020). `npm run typecheck` runs `next typegen` first so route/root-param
  types exist on a fresh clone. `.gitattributes` pins LF (global `core.autocrlf` would otherwise
  break `format:check` on checkout).
- **Trade-off:** Vazirmatn is not preloaded (one root layout serves both locales; a preload would
  tax every English page).
- **Date:** 2026-11-07

### D-024 — Intro never replays after skip (audit D12)
- **Problem:** skipping during the "Calibrating" scene wait completed the timeline, then the
  scene-ready callback called `tl.play(0)` and replayed the intro — headline re-hidden, focus lost.
  Latent since milestone 1; exposed by e2e timing.
- **Fix:** `start()` only plays an incomplete timeline; `finish()` also hides the loader.
- **Date:** 2026-11-07

### D-025 — Catalogue layer built beside the milestone-1 model, then migrated
- **Decision:** the new catalogue (`types/catalog.ts`, `CatalogRepository`, `services/catalog.ts`)
  ships first, while the homepage keeps reading the milestone-1 `ProductRepository`. Phase 3 moves
  the homepage onto the catalogue and deletes `types/commerce` `Product`, `data/mock/products.ts`,
  `product-dto.ts` and `product-mapper.ts` in the same change.
- **Reason:** the brief forbids breaking working features; a big-bang swap would touch the hero, 3D
  garments, quick view and bag at once. Data order changed too: four homepage sections need
  catalogue data, so Phase 4's data layer lands before Phase 3's sections.
- **Rules worth knowing:** a size filter means *available* in that size; sold-out products stay
  listed unless `stock=1`; quick add only for one-size products with a decided, available colour;
  N-04 gets its own `gilet` placeholder silhouette (no sleeves); reviews are sample data
  (`is_sample: true`, enforced by schema) and must be labelled in UI.
- **Date:** 2026-11-07

### D-026 — Soft 404 for params outside `generateStaticParams`
- **Fact:** under Cache Components an unknown `/shop/[category]`, `/collections/[slug]` or
  `/product/[slug]` serves the partial-prerender shell (HTTP 200), then `notFound()` renders the
  localised 404 with `<meta name="robots" content="noindex">`. `dynamicParams = false` is not
  available with Cache Components. Unknown paths without dynamic data (`/en/x`) return a real 404.
- **Accepted for the prototype:** crawlers are told not to index and users see the correct page.
  With a real API, validate slugs in `src/proxy.ts` if true status codes are required.
- **Date:** 2026-11-08

### D-027 — Cart foundation moved ahead of Phase 6; intro bootstrap is homepage-only
- **Cart:** quick view and quick add need variant-aware lines, so the store (IDs + quantities,
  `nova.cart.v2`), `buildQuote`, the `quoteCart` Server Action and the drawer shipped with the
  homepage. `add()` re-checks availability, so the rule holds even if a disabled button is bypassed.
  The milestone-1 bag (`nova.bag.v1`) is migrated once and removed.
- **Intro:** the pre-paint script moved from the store layout to the homepage (it hid the header on
  every other route until the failsafe). `IntroRouteGuard` clears `html[data-intro]` when leaving
  the homepage mid-intro.
- **Header:** reappears when an item is added, so the new bag count is seen from far down a page.
- **Date:** 2026-11-08

### D-028 — Redirection: real photographs, classic store, no 3D (replaces D-018 and the Instrument concept)
- **Owner's request (2026-11-08):** the site read as a fantasy; products must not be animated or
  illustrated, real products must be used, the hero should follow the supplied reference, and the
  theme should be more classic and closer to a store, with new ideas.
- **Removed:** R3F hero, procedural garments, render studio, intro, placeholder art, concept
  renders, film slot, viewfinder corners, indices, GSAP/ScrollTrigger/SplitText, Lenis. Deps:
  `three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`, `gsap`, `@gsap/react`,
  `lenis`. CLAUDE.md rule 5 and the earlier "keep animation systems" guidance are superseded by
  this request.
- **Added:** warm light theme, Bodoni Moda + Jost (+ Noto Naskh Arabic), photographic hero with the
  wordmark behind a script-made cut-out, category tiles under the hero, Shop the Look, static
  shoppable lookbook, announcement line.
- **Catalogue:** rebuilt as 31 products named from what the photographs show. A product offers only
  colours that were photographed. Colours shared in one photo use a colour-agnostic image.
- **Photography:** Pexels sample images, licence recorded per image; see `ASSETS.md` §7 for the
  limits. **They are not NØVA's products and must be replaced before any real launch.**
- **Date:** 2026-11-08

### D-029 — Hero: centred composition with a WebGL layer around the real photograph
- **Owner's request (2026-11-08):** focus on the hero, match the reference layout, and add bold 3D
  effects. This narrows D-028: products stay real photographs; 3D is allowed as an effect around
  the hero photograph only.
- **Approach:** raw WebGL2 instead of restoring Three.js (about 7 KB instead of hundreds), loaded
  after first paint. The server-rendered hero stays the LCP and the no-WebGL experience.
- **Photo:** Pexels 7760027 is cut by its right edge, so the import script extends the skirt into a
  swept hem. This alters the sample photo and belongs to the same "replace before launch" rule.
- **Date:** 2026-11-08

### D-030 — Category section under the hero: a 3D carousel of arched photographs
- **Owner's request (2026-11-15):** redesign the section below the hero with the same inventive
  eye, using 3D and animation. A door that opens on hover was rejected as a poor fit.
- **Iteration:** a first version was a closed 3D ring. The owner liked the sliding 3D feel but
  expected more categories later and did not want a circular layout, so it became a straight
  Cover Flow row. Auto-advance and the pause button were removed at the owner's request.
- **Approach:** CSS 3D transforms plus a tiny rAF loop; no new dependency. Every 3D behaviour has
  a DOM equivalent (name links, prev / next), and reduced motion keeps a still row.
- **Boundary:** the effect frames real product photographs. This extends the scripted-visual
  exception in CLAUDE.md rule 6 from the hero to this section only.
- **Date:** 2026-11-15

### D-031 — New arrivals becomes "The Edit"
- **Pipeline:** a marketing review chose the concept (a styled edit instead of a product row); a
  senior designer specified it (one worn photograph, four pieces on the rails, symmetrical and
  flat); the owner approved it and asked for one change: restrained 3D / motion. An earlier idea,
  a swinging clothes rail, was rejected as "not clean at all"; the result is a depth tilt of the
  lead photograph and a staged arrival, nothing else (`MOTION.md`).
- **Data, not components:** the edit (look, pieces, roles, the line that introduces them) is
  `editRecord` with a Zod DTO, mapper and `getEdit`; `services/home.ts` resolves it with the pure
  rules in `features/products/lib/edit.ts`. It leads with look-04 (look-03 already sits in the
  lookbook teaser), shows only the ivory trouser as worn, and avoids the Soft Wool Coat (visible
  brand label).
- **Dates:** the date line is computed from the pieces with `Intl.DateTimeFormat.formatRange` in
  UTC and the locale's own calendar (`en-US` reads "October 15 – 22, 2026").
- **Fallback:** fewer than two qualifying pieces renders the old `ProductRail`. `ProductCard` and
  `SectionHeader` are untouched. No new dependency.
- **Date:** 2026-11-15

### D-032 — Best sellers becomes "The Turntable Stage"
- **Pipeline:** a marketing review chose the concept, a senior designer specified it, this change
  implements it. The owner asked for an innovative, animated, 3D-forward section, rejected a
  swinging clothes rail ("not clean at all") and a hover door, loved the Cover Flow and approved The
  Edit's calm layout with a gentle tilt. The owner chose the designer's **full-bleed dark ink band**:
  the first dark section of the page, a hard "lights down" after the ivory ones.
- **Honest idea, not a fake 360:** the product's own 1-3 photographs are the faces of one real 3D
  object (print, slab, prism). Turning it swings the next real photograph round; each colour is a
  face. No view is invented, stretched or recoloured; the reflection is the same photograph
  mirrored. Colour switching exists only where colours were photographed (Hoodie, Bag).
- **Honesty rules:** the order is the mock popularity score and the UI says so permanently ("Sample
  ranking", "An invented order for this prototype, not real sales"). No numbers, ranks, "#1", "sold"
  or urgency. The sample-photography caption stays under the stage.
- **Data and rules:** `selectStageProducts` (best sellers with a photograph, popularity order, at
  most 12), face building, turn maths and the quick-add decision are pure and unit-tested in
  `features/products/lib/stage.ts`; `services/home.ts` composes `stage` (null with fewer than two
  products, then the plain `ProductRail` shows). The page's single quick-view dialog receives the
  stage products. `ProductCard` and `MediaImage` are untouched.
- **Motion:** CSS 3D and one rAF loop, no WebGL, no library (`MOTION.md`). Extends the scripted-
  visual exception in CLAUDE.md rule 6 to this section.
- **Tokens:** one new colour, `stage-accent`, a lit brass for dark grounds (plain `accent` is ~3:1 on ink).
- **Date:** 2026-11-15

### D-033 — Product page: a clothes rail ported from the reference component
- **Pipeline:** the owner chose a clothes rail of real photographs for "you may also like" and
  supplied `docs/prompt/ProductRailGalleryPrompt.md`. Two interpretations were rejected (pieces spaced
  at −55°, then an overlapping "rack you flip through"): the owner asked for the reference exactly,
  with all its features. This is a port of that component: same geometry, physics, pointer and
  keyboard behaviour, autoplay, carousel and detail view.
- **Photographs, not drawings.** The reference's SVG garments are not used. Each piece is a cut-out of
  that product's own sample photograph. Side and back views are supported but not invented: with front
  photos only, a resting piece is the front photo turned away and the detail has no Back button.
- **Differences from the reference, on purpose:** tokens instead of raw colours; a drawn hanger is
  only the wooden top behind the collar; a turned front photo is shaded lightly so white stays white;
  RTL; i18n; a no-JS list; autoplay only while in view; Open product, Quick view and wishlist in the
  detail; the detail scrolls instead of clipping on a phone.
- **Exceptions to the surface rules:** the rod, brackets and hang tags are physical objects and keep
  the reference's rounded metal and soft shadows; the garment casts a soft shadow; the detail's
  backdrop is blurred. These apply to the rail only.
- **Catalogue:** n34 (black linen vest) and n35 (white linen shirt) join n32 and n33; n02 leaves the
  pool. `rail.hanger` records whether the photograph kept its hanger.
- **Motion:** one spring simulation and one rAF loop (`MOTION.md`). Extends the scripted-visual
  exception in CLAUDE.md rule 6 to this section.
- **Date:** 2026-12-07

### D-034 — Product page: the Turntable Dossier

- **Pipeline:** the owner asked for a very special product page. Chosen: "Turntable Dossier", real
  photographs only, no parallax, approved spec.
- **What:** the gallery, the details accordion and `ProductView` give way to a dossier of up to five
  chapters read beside a plate of the product's own photographs that turns on a ring as you scroll
  (`product-dossier.tsx`, `dossier-stage.tsx`, `zoom-dialog.tsx`; rules and scroll maths in
  `features/products/lib/dossier.ts`, unit-tested). `product-gallery.tsx` and `product-view.tsx` are
  removed; the 2x pointer zoom is dropped in favour of the zoom dialog.
- **Honesty.** Faces are photographs of the product (front, detail, back or worn). Where one is
  missing the face is an enlargement of the front and says so ("Cloth, enlarged x2.4"); nothing is
  invented, editorial photographs are never faces, and the sample-photography note stays on the plate.
- **Degrades:** `turntable` mode needs a wide, tall screen without reduced motion and a panel that
  fits; otherwise chapters flow with a draggable plate, turn buttons, a thumbnail strip and a sticky
  buy bar on phones. The server markup contains every chapter.
- **Motion:** CSS 3D and one rAF loop (`MOTION.md`). Extends the scripted-visual exception in CLAUDE.md
  rule 6 to this section.
- **Copy:** `Dossier` namespace in both locales; the old `ProductPage` gallery and detail keys are
  removed. The product name is `lang="en"`; the Persian type rules now leave `lang="en"` text in its
  Latin face.
- **Date:** 2026-12-19

### D-035 — Collections index: parallax header, shorter chapters
- **Pipeline:** the owner supplied `docs/prompt/ParallaxScrolling.md` for the collections page and
  asked for shorter sections, smaller images and senior-level animation.
- **Library or not.** The reference uses GSAP ScrollTrigger and Lenis. Both were removed in D-028 and
  `MOTION.md` rule 3 forbids smooth-scroll libraries, so the mechanism (four layers at 70 / 55 / 40 /
  10 % travel, scrubbed to scroll) is a native view timeline instead. Same depths, no dependency, no
  scroll hijack. Lenis' smoothing is intentionally not reproduced.
- **Layout.** Header of four layers of the collections' own photographs and the title, then the brief
  and a three-across index, then one compact chapter per collection (smaller photographs, no giant
  numeral, tighter gaps). At 1440 wide each chapter photograph goes from about 740x890 px to
  550x440 px and the gap between chapters from 10rem to 6rem; the page measures about 3,400 px tall.
- **Motion:** CSS only, see `MOTION.md`. No new exception to CLAUDE.md rule 6.
- **Date:** 2026-12-19

### D-036 — Shop and category pages: the same header, shorter
- **Pipeline:** the owner asked for `/shop` "in the same mindset" as the collections page.
- **What:** `ParallaxHeader` (`components/shared`) is the collections header's mechanism, short and
  start-aligned, with up to five real product photographs: the shop shows one piece per category (most
  popular of each), a category page its own most popular pieces. Selection is a pure, tested rule
  (`features/catalog/lib/header-images.ts`, `getShopHeaderImages` in the catalogue service); never an
  editorial photograph, never a repeat. Product cards rise as their row enters (`shop-reveal`).
  Filters, sorting, pagination, URLs and the search page's results are untouched; at 1440 wide the filters and the
  toolbar now start at about 450 px and the first row of products at about 530 px.
- **Motion:** CSS only, `MOTION.md`. No new exception to CLAUDE.md rule 6.
- **Date:** 2026-12-19

### D-037 — The shop becomes "The Index" (supersedes D-036 for `/shop`; withdrawn by D-038)
- **Why:** the owner pointed out that D-036 copied the collections header onto `/shop` without being
  asked, and that the page did not fit the site. Three parallel reviews (an audit, a design strategist,
  a 3D feasibility study) preceded the redesign; the owner chose the Index concept, a slim bar with a
  drawer for filters, and removing the parallax header from `/shop` only.
- **What:** `/shop` opens on a slim masthead and a typographic list of the catalogue with one sticky
  matted print that swings to the line in focus (`shop-masthead.tsx`, `shop-index.tsx`, `layout="index"`
  in `catalog-view.tsx`; pure rules and tests in `features/catalog/lib/index-view.ts`). Category links
  filter inside the shop through the existing `category` query key. Filters live in a drawer (the
  existing `FilterSheet`, now at every width) whose panel opens only size, colour and sections in use.
  Below 64rem, or without hover, the existing `ProductCard` grid shows under the same bar.
- **Unchanged:** query keys, `hrefFor`, sorting, pagination, `ProductCard`, quick view, the wishlist;
  `/shop/[category]` keeps the sidebar, the grid and the D-036 header; collections and search too.
- **Motion:** CSS plus one `useState`; no rAF, no new exception to CLAUDE.md rule 6 (`MOTION.md`).
- **Known, pre-existing:** every listing page streams its results inside `Suspense`, so without
  JavaScript the loading skeleton stays visible and the products sit in the hidden stream host. The
  markup is complete; the page is not usable with scripts off. Not fixed here.
- **Date:** 2026-12-19

### D-038 — The Index is withdrawn; `/shop` returns to its original layout
- **Why:** the owner rejected the Index: a typographic list shows one photograph at a time, so it did
  not read as a clothing store. A second round of three mock-ups (a size-aware floor, an editorial
  floor, a CSS 3D wall) and six motion ideas was also declined. The owner asked for a normal page close
  to the original, to be improved step by step.
- **What:** `/shop` is the page before D-036 again: `PageHeader`, the filter sidebar, the toolbar and
  the card grid (`CatalogView`, grid layout). The Index code, its messages, styles, tests and e2e spec
  were removed (reverting D-037). Product cards keep the rising entrance from D-036; `/shop/[category]`
  keeps the D-036 parallax header.
- **Lesson:** show a visual, not a description, before building; keep the nature of the page (a product
  listing) and avoid effects the visitor would not notice.
- **Date:** 2026-12-21

### D-039 — Product cards: size strip and a clearer caption
- **Why:** after D-038 the owner asked to improve the product cards, step by step. Before, a sized piece
  could only be added through quick view (quick add existed for one-size pieces only), and a single-colour
  piece showed no colour at all.
- **What:** `CardQuickAdd` (`features/products/components`): on pointer devices a size strip rises over the
  photograph; a size adds that variant (`findVariant`, `sizeOptions`, the cart's own availability check);
  sold-out sizes are disabled; Quick view moves into the strip. The caption shows name and price on one
  line and the colour name when there is one colour. The component is shared, so rails, the Edit and
  recently viewed get the same card. Touch is unchanged.
- **Motion:** CSS only, `MOTION.md`. No new exception to CLAUDE.md rule 6.
- **Date:** 2026-12-21

### D-040 — Product cards: the photograph turns over
- **Why:** the owner wanted a more creative card than D-039 while keeping the page a normal product
  listing. Earlier mock-ups were rejected, so this changes one thing the visitor sees every time: the
  card photograph.
- **What:** the cross-fade to the second photograph becomes a 3D turn (hover, pointer devices), and a
  colour change swings the new photograph in. Real photographs on both faces; no new asset. Pieces with
  a single photograph keep the old subtle scale. `data-card-turn` marks the turning element for tests.
- **Motion:** CSS only, `MOTION.md`. No new exception to CLAUDE.md rule 6.
- **Date:** 2026-12-21

### D-041 — The shop floor: "My size" and category tabs (withdrawn by D-042)
- **Why:** the owner released the design system's limits and asked for a more modern, much more
  user-friendly shop with attractive, smart effects, while the page stays a product listing.
- **What:** `SizeRuler` (`features/catalog/components`): a clothing row and a shoe row, a saved choice per
  kind (`size-preference-store`, key `nova.size.v1`, rehydrated by `StoreHydrator`, parsed by
  `parseSizePreference`, never trusted). Rules in `features/catalog/lib/size-fit.ts` (tested):
  `fitFor` answers fits, out or unknown per card and colour. Cards step back when out, and
  `CardQuickAdd` marks the saved size. "Only in M" is a server-built link to the existing `size` filter,
  so filtering stays in the URL. Category tabs are links on the existing `category` key, counted
  against the other active filters. The shop header is shorter so products start higher.
- **Not done:** a sticky bar, sorting available pieces first (the server does not know the size), a
  count of pieces in the saved size.
- **Date:** 2026-12-21

### D-042 — "My size" and the category tabs are withdrawn
- **Why:** the owner asked for the product cards to be improved, not for new features; D-041 added a
  feature (a saved size that reshapes the page) and a new bar. The card changes that came with it (cards
  stepping back, the saved size on the strip) went too.
- **What:** D-041 reverted: `SizeRuler`, `size-fit`, the size store and its storage key, the tabs, the
  messages and styles; the shop header is back to `PageHeader` defaults. The card size strip (D-039) and
  the turning photograph (D-040) stay. The Edit test now counts direct list children, because the strip
  is a list inside a card.
- **Date:** 2026-12-21

### D-043 — Product card polish (no new behaviour)
- **Why:** the owner asked for the card itself to be better, without new features, and freed the design
  system from its limits.
- **What:** a round frosted wishlist heart that is visible on dark photographs, with a one-time pop;
  light and shade on the two faces during the turn; a contact shadow; an underline that draws under the
  name; round swatches; a frosted size strip; a sold-out piece recedes. The heart is the shared
  `WishlistButton`, so it applies wherever that is used.
- **Date:** 2026-12-21

### D-044 — Product card: "bold contemporary" (supersedes the card parts of D-039, D-040, D-043)
- **Why:** the owner was not satisfied with the polished card and allowed a better, more modern design
  system, even if it replaces the project's. Three directions were mocked up; the owner chose the bold one.
- **What:** the card is a rounded tile tinted by the colour on show (`toneFor` derives a pastel from the
  swatch hex, no data change; the tint animates through a registered `@property --tone`). It tilts toward
  the mouse in real CSS 3D with parallax and a moving glare. The photograph and the name are separate
  links (no stretched overlay). Stickers overhang the photograph (New lime, Sale a round "−N%" in signal
  orange, Low stock amber, Sold out ink). The heart is a round control that fills with the signal colour
  and bursts a ring once. Quick view sits under it. A glass size tray replaces the strip: choose a size,
  then "Add to bag · M" (a size is never guessed; a one-size piece is preselected); touch opens it from a
  "+". The D-040 turn and swing are gone: hover crossfades to the second photograph and a colour change
  fades and retints.
- **Design system (card scope for now):** a neutral chassis plus lime, signal orange and amber as accents;
  Bricolage Grotesque for names and prices and Instrument Sans for labels (Vazirmatn for both in Persian);
  radii 30/22/12px, no hairlines, tone-tinted shadows. Tokens in `tokens.css` (`--nv-card-*`, `--nv-lime`,
  `--nv-flame`, `--nv-amber`), styles in `src/styles/card.css`. Rolling it out to the whole project is a
  separate decision, taken only if the owner likes the card.
- **Motion exception:** the tilt is one shared rAF loop (`features/products/lib/card-tilt.ts`) that writes
  CSS variables. It exists only for a mouse and without `prefers-reduced-motion`, sleeps when every card has
  settled, and never touches layout. CLAUDE.md rule 6 lists it.
- **Not done:** the add-to-bag flying dot (the bag sheet already confirms), a third sticker (the badge rule
  still allows two), the product-page rails and the homepage stages keep their own cards.
- **Date:** 2026-12-21

### D-045 — The "bold contemporary" design system is the whole project's
- **Why:** the owner liked the card of D-044 and asked for the same system everywhere.
- **What:** tokens first, so everything follows. Colours: chalk and ink chassis (`#F4F1EA`, `#14120E`),
  brass and oxblood replaced by a flame accent (`#C2330B` for text, `#FF4A1C` for fills and the focus
  ring), lime and amber; the Turntable Stage's accent is lime. Fonts: Bricolage Grotesque (display, names,
  prices, the wordmark) and Instrument Sans (body, labels); Vazirmatn for all Persian text. Bodoni Moda,
  Jost and Noto Naskh Arabic are removed (fewer font downloads). Radius tokens (8 to 30px) replace the
  square-corner rule; `--radius` is 0.75rem. The type scale gets heavy weights, tight tracking and gentler
  label tracking; editorial lines are no longer italic. Primitives: rounded buttons whose hover wipe is
  lime, pill badges (new lime, sale flame, low stock amber, sold out ink), rounded inputs and dialogs,
  pill filter chips whose selected state is ink, rounded photograph frames, a rounded panel footer.
- **Kept:** the layouts, the hero (its wordmark is now a heavy grotesque; the WebGL stroke that matched
  the Didone's hairlines was removed), the category carousel, the Turntable Stage, the clothes rail, The
  Edit, all behaviour.
- **Not done:** the hero's own colours, the studio backdrops and the dark Turntable band keep their
  palette; the product-page plate and rail frames keep their editorial shapes beyond rounded corners.
- **Date:** 2026-12-21

### D-046 — Homepage sections and rhythm
- **Why:** the owner found some homepage sections far too big and others still plain, not built with the
  creative mindset of the hero, the category carousel, The Edit and the Turntable Stage. A manager agent
  split the work between three workers; the manager reviewed and merged.
- **What:** (1) Featured collection: "the dealt hand", a fan of real `ProductCard`s beside one framed
  photograph (was a full-column 3/4 photograph). (2) Shop the look: a framed photograph with pins that
  pulse, a rising tilting product tile, zoom and scrim, active state shared with the mirrored list, a
  first-tap rule on touch; one small client leaf (`look-board.tsx`), pin geometry in
  `campaigns/lib/look-pins.ts` (tested). (3) Lookbook: overlapping rotated photographs that straighten and
  reveal the pieces; Brand story: a statement beside a taped print; Newsletter: a lime tile (an explicit
  exception to "accents are never a section background"); `Home.newsletter.title` now carries a
  `<mark>` rendered with `t.rich`. (4) The category carousel, The Edit (one fanned row at lg) and the
  Turntable Stage are tighter (`home-rhythm.css` scale: `rhythm-tight/base/categories/edit`; a few lines
  in `base.css` for the stage). The Stage has no pinned scroll mode; the earlier description of one was
  wrong.
- **Motion:** CSS only (scroll-driven `view()` openings behind `@supports`); no new rAF. CLAUDE.md
  rule 6 is unchanged. See `MOTION.md`.
- **Not done:** hover and touch feel on real devices, Safari and Firefox, reduced-motion rendering of the
  new sections, tablet widths of the collection and lookbook rows.
- **Date:** 2026-12-21

### D-047 — The /shop header and sidebar
- **Why:** the owner asked for the /shop header and sidebar to be improved with a creative, smart mindset.
  Still rejected: parallax header copy, The Index, anything that hides products.
- **What:** a shop-specific `ShopHeader` (the shared `PageHeader` is untouched): a count-up coin and
  "category doors", the `category` filter as real links with live counts and tinted product photographs.
  The sidebar and phone sheet are one filter tool (chips with one-tap removal, "Clear all", native
  `<details>` groups, a size grid, colour pills, a histogram price range that is a real GET form without
  JS, availability switch); the toolbar shows a large ticking count with "of N" and a share meter.
  Filters stay URL-driven. The bottom sheet uses the Radix Dialog primitive directly (`SheetContent` has
  no bottom variant).
- **Rules (`filter.ts`, services):** `facets.price` is a scale (round bounds, step, 12 buckets, widened to
  include a range already in the URL); `facets.categories` lists every category with count 0 when the other
  filters leave none; `CatalogResult.universe` (pieces in the page's scope) feeds "of N"; new
  `getCategoryDoors` and `getCatalogSize`. Tests: `shop-floor.test.ts`, `e2e/shop-floor.spec.ts`.
- **Notes:** `shop-floor.css` is unlayered, so a Tailwind utility like `lg:hidden` loses to it on the same
  element (`.sf-chips-row` states its breakpoint in CSS). Two quiet exceptions to opacity/transform only:
  the group height animation and the registered integer of the coin. Category, collection and search pages
  also get the new sidebar and toolbar.
- **Not done:** Firefox and Safari (no `::details-content`, different range thumbs), screen-reader testing,
  the no-JS price form rendered by hand, a door scrolled into view on phones.
- **Date:** 2026-12-21

### D-048 — The brand fonts are self-hosted
- **Why:** with `next/font/google`, `next dev` fetched the woff2 files from `fonts.gstatic.com` on first compile. On a
  slow or filtered network the requests timed out (192 timeouts in one dev log), the compile of `/[locale]` never
  finished and the pages answered 500 ("Can't resolve @vercel/turbopack-next/internal/font/google/font"). The
  project would not start. D-045 made this visible by switching to faces that were not yet cached.
- **What:** `src/styles/fonts.ts` uses `next/font/local` with three variable woff2 files in `src/styles/fonts/`:
  Bricolage Grotesque latin (opsz 12-96, wght 200-800), Instrument Sans latin (wght 400-700), Vazirmatn arabic
  (wght 100-900), the same subsets as before. CSS variables, `display: swap` and the Vazirmatn `preload: false` are
  unchanged, so nothing looks different. The files are SIL OFL 1.1 (`ASSETS.md` §fonts).
- **Correction (2026-12-27):** the first version shipped only the arabic file of Vazirmatn, so Latin text on Persian pages
  fell to Tahoma; `vazirmatn-latin.woff2` and the unicode-ranges restore it. Separately, `--font-display` and
  `--font-sans` reached the Arial fallback before Vazirmatn, so Persian headings set in them (/fa/shop, lookbook) showed
  Arial: `html:lang(fa)` in `tokens.css` now puts Vazirmatn first.
- **Not done:** no latin-ext or vietnamese subset.
- **Date:** 2026-12-21

### D-049 — The clothes rail gets a room
- **Why:** the owner asked for the rail to be improved. Its mechanics (D-033, a port they specified) were right;
  the setting was not: a pale ground, small pieces with empty sides, and only a quiet caption under the piece in
  front, with no way to buy it from there.
- **What:** geometry, springs, drag, swipe, keyboard and lift are unchanged. Around them: a rounded panel tinted by
  the piece in front (`toneCss`, as on the product card), an arch that slides behind it, a label under it with price,
  "Choose size" (the existing preview dialog) and "Open product", a lime price tag, a lean of up to 18° toward the
  mouse, hangers that start pushed together and spring open on first sight, pieces up to 440px instead of 400px,
  and a detail view in the same colour. Counters use the locale's digits.
- **Rules:** `bunchedStart`, `labelCentre` and `leanTurn` in `lib/rail.ts`, unit-tested. Leaving the stage downward to
  the label keeps the piece in front. No new animation loop. Styles in `rail.css`; `rail-ambient` is removed.
- **Date:** 2026-12-27

### D-050 — The site header
- **Why:** the owner asked for work on the header: clearer hierarchy, better states, a polished scroll
  behaviour, a solid phone menu, in the D-045 system.
- **What:** `SiteHeader` is now an async Server Component (cached `getCategoryDoors`, `getCollections`,
  `getCatalogSize`); `HeaderShell` is the only client part of the frame, `PrimaryNav` and `NavPanels` hold the
  nav and its panels, `navigation/lib/current.ts` (tested) decides the current nav item. Design and
  behaviour: `DESIGN.md` §6 and `MOTION.md`. `Wordmark` now wraps the Ø in `.wm-o`. A new `Header` message
  namespace (`menuNavigate` and `menuSettings` are currently unused). Styles: `src/styles/header.css`.
- **Rules kept:** every link and function (search, bag sheet, locale switch with its query, skip link,
  notice) works; no new rAF; the shop sidebar's sticky offset follows the header (`--nv-stick-top`).
- **Exceptions:** the sidebar's `top`/`max-height` transition (see `MOTION.md`); the panels are not
  mounted until first opened, because otherwise every category and collection link exists twice in the DOM.
- **Not done:** Safari and Firefox (`backdrop-filter`, `:has()`, `@property` transitions), real touch, screen
  readers, tablet widths 768–1023 (the phone menu applies), contrast over every hero frame.
- **Date:** 2026-12-27

### D-051 — The Turntable Stage joins the rest of the page
- **Why:** the owner said "Now on stage" did not look like the rest of the project: it was the one dark band left
  from before D-045.
- **What:** the ink band becomes a rounded panel tinted by the piece on stage (`toneCss`), with an arch behind the
  print, a paper frame, a pale plinth, a solid category word, a display-size title, a lime "On stage" sticker and an ink
  "See all" tile. The mirrored reflection and the `stage-accent` token are removed. Behaviour, copy and markup order are
  unchanged. Styles: `stage.css` over the `stage-*` utilities.
- **Date:** 2026-12-27

### D-052 — Product page: the Falling Photograph
- **Why:** the owner asked for a stepped structure: the first photograph is shown, then falls and sits in another
  frame, turning softly in 3D, at least three steps down, with a different photograph on each step.
- **What:** supersedes the Turntable Dossier's plate (D-034). Chapters, purchase logic, zoom, size guide and phone buy
  bar stay; the pinned prism, its drag and its arrow keys go. Four moulds, three falls; see `DESIGN.md` and `MOTION.md`.
- **Chosen:** scroll picks the step and time runs the fall, instead of tying the fall to the scroll position: a card
  tied to the scroll can be left standing edge-on, and does not feel like it is falling.
- **Limit:** most sample products have one or two photographs, so their remaining steps are captioned enlargements of
  the front photograph. Real extra photographs replace them without a code change.
- **Date:** 2026-12-27

### D-053 — The falling photograph follows the hand
- **Why:** the owner found the fall far behind the scroll, all falls alike, and wanted no prepared frames and no text
  under the photographs.
- **What:** the card's place is now tied to the scroll (D-052 ran it on its own clock); a pause lets it finish the fall.
  Three manners: flip, somersault, spiral. Moulds, treads, numerals and the "View n of 4 · enlarged ×k" captions are
  removed. The sample-photography note stays; enlargements are no longer labelled, at the owner's request.
- **Date:** 2026-12-27

### D-054 — The falling photograph is a sheet of paper
- **Why:** the owner asked for the most natural and professional version of the animation. The print was a stiff
  board that followed the scroll with plain easing.
- **What:** springs instead of easing, a sheet that bends (12 strips on one curve), light and gloss that follow its
  angle, a shadow of its own, and a landing that rocks to rest. The loop moved from `product-dossier.tsx` into
  `use-falling-photo.ts`.
- **Chosen:** CSS 3D strips instead of WebGL: the photographs stay real `next/image` elements, and the page needs no
  3D library.
- **Date:** 2026-12-28

### D-055 — Reviews are folded notes
- **Why:** the owner asked for an inventive, animated 3D reviews section. It was a plain list of cards, and only
  four of the 35 products had any reviews.
- **What:** each review is a sheet folded in three. Closed notes lie in a pile; the one being read lifts off, turns
  to the reader and unfolds. Average, stars and spread stand beside it. See `DESIGN.md` and `MOTION.md`.
- **Data:** at least three sample reviews per product, still `is_sample`, labelled in the UI and absent from JSON-LD.
  `author` now holds only a letter; the UI adds "Sample reviewer" in the page's language.
- **Chosen:** CSS transitions between two states instead of a script loop: they can be interrupted at any point and
  need no entry in rule 6.
- **Also fixed:** the phone buy bar was inside the dossier's isolated panel, so later sections covered it.
- **Date:** 2026-12-28

### D-056 — Reviews lie in a fan, like the lookbook
- **Why:** the owner wanted the reviews shown in the manner of the homepage lookbook, without copying it.
- **Owner's choices:** keep the folded notes and combine them with the fan; product photograph plus text on each card;
  part of the text at rest and all of it on hover; average, stars and spread stay as they are.
- **What:** supersedes the 3D pile of D-055, with its previous/next buttons and sideways pull: every card is in view, so
  nothing has to be turned. Data, summary and labels are unchanged; a review that names a colour now stands on that
  colour's photograph where one exists.
- **Limit:** most products have one or two photographs, so the other cards show enlargements of them.
- **Date:** 2026-12-28

### D-057 — The footer: NØVA stands up
- **Why:** the owner asked for work on the footer, which was plain lists and a flat wordmark. Asked first, they chose
  the 3D letters over hanging garment tags and photographs inside the letters, the light ground, and the same content.
- **What:** new layout with the same links and texts; "Back to top" moves to the last line. Styles in `footer.css`,
  the letters in `standing-letters.tsx` (the only client part).
- **Chosen:** stacked glyphs in CSS 3D instead of WebGL: the brand's own font, sharp at any size, no library.
- **Date:** 2026-12-28
