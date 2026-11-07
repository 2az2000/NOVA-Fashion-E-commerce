# Testing strategy

## Layers

| Layer | Tool | Scope | Command |
| --- | --- | --- | --- |
| Static | TypeScript strict, ESLint (next core-web-vitals + typescript + jsx-a11y), Prettier | Everything | `npm run typecheck`, `npm run lint`, `npm run format:check` |
| Unit | Vitest (node env) | Mappers, schemas, money formatting, quality-tier resolution, intro-mode resolution, cart store logic, geometry builders (vertex counts, bounds, no NaN) | `npm run test` |
| E2E smoke | Playwright + installed Chrome | Homepage renders; skip intro; hotspot opens preview via keyboard and returns focus; add to bag updates count; no-WebGL fallback shows poster; reduced motion shows final state immediately | `npm run test:e2e` |
| Visual | Playwright screenshots (manual review) | 1440×900, 1024×768, 390×844 at hero, collection, products, lookbook, footer | `npm run test:e2e -- --grep @visual` |
| Performance | Lighthouse + Chrome profiler | Per milestone, see `PERFORMANCE_GUIDELINES.md` §3 | manual |
| Accessibility | jsx-a11y + Playwright keyboard flows + manual NVDA pass | Per milestone | manual + e2e |

## What must be tested

- Every mapper/schema: valid record → domain; invalid record → descriptive error.
- Every pure function that encodes a product rule (money formatting, cart totals, tier resolution).
- Every user-critical flow in `PRODUCT_REQUIREMENTS.md` §3.
- 3D builders: geometry is finite (no `NaN`), bounding box within expected dimensions — prevents
  silent visual breakage when tuning parameters.

## What is not unit tested

Visual output of shaders and compositions — reviewed by humans with Playwright screenshots and the
Art Direction checklist.

## Conventions

- Unit tests colocated: `foo.ts` → `foo.test.ts`.
- E2E in `e2e/`, one spec per flow group, tagged `@visual` for screenshot-only specs.
- E2E uses `?intro=0` unless the test is about the intro.
- No snapshot tests of markup.

## CI (when a remote exists)

`npm ci` → `npm run check` → `npm run build` → `npx playwright install chromium` (CI has no Chrome)
→ `npm run test:e2e` with `PW_CHANNEL=chromium`.

## Milestone 2 coverage plan

| Layer | New coverage |
| --- | --- |
| Unit | availability rules, filter/sort/search + URL param schema, cart quote (stock clamp, coupons, shipping), order snapshot creation, checkout schemas, browser-store versioning, locale formatting |
| E2E (both locales) | every sitemap route returns 200 in en/fa; language switch keeps path; RTL `dir`; shop filters + sort + search via URL; PDP unavailable variant cannot be added; cart + wishlist survive reload; checkout validation → order → success → account order history; mobile project |
| Baseline note | Milestone-1 suite failures found on 2026-11-07 (D1, D2) are product defects; fixed in Phase 2 |
