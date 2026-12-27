# NØVA — Claude Code instructions

NØVA is a premium unisex fashion brand. This repo is its storefront prototype: a real-feeling bilingual (English LTR / Persian RTL) store —
catalog, product pages, cart, wishlist, checkout and account simulation — built on real photography
and a bold contemporary design (D-045). **It must look and work like a real fashion store.**

Prototype boundaries (always disclosed in UI): mock data, simulated auth and orders stored on the
device, **payment disabled**, sample stock photography (not NØVA's own products, see `ASSETS.md` §7).

## Stack (pinned — see `docs/TECH_STACK.md` before changing any version)

Next.js 16.4 (App Router, Turbopack, Cache Components, `proxy.ts`) · React 19.3 · TypeScript 5.9
strict · Tailwind CSS 4.3 · shadcn/ui (Radix) · next-intl 4 · Zustand 5 · Zod 4 · Vitest · Playwright.

## Commands

```bash
npm run dev          # dev server (Turbopack). Port 3000 may be taken locally → npm run dev -- -p 3200
npm run check        # typecheck + lint + format:check + unit tests  (run before finishing any task)
npm run build        # production build
npm run test:e2e     # Playwright against a production server on :3100 (reuses a running one)
node scripts/import-photos.mjs     # re-download and crop the sample photography
```

URLs: `/en/...`, `/fa/...`.

## Where things live

- `src/app/[locale]/` — routes only (thin): `(store)` chrome, `(checkout)` chrome.
- `src/i18n/`, `src/proxy.ts`, `src/messages/{en,fa}.json` — localisation (`docs/I18N.md`).
- `src/features/<feature>/` — catalog, products, cart, wishlist, checkout, account, search,
  navigation, content, hero, collections, campaigns, newsletter.
- `src/services/` — server business rules over repositories. `src/data/` — mock DTOs, Zod schemas,
  mappers, repositories. UI consumes `src/types/` domain models only.
- `src/lib/browser-store.ts` — the **only** module that touches `localStorage`.
- `src/components/{ui,layout,shared}` — primitives, chrome, brand primitives.

## Non-negotiable rules

1. **Read before building.** Matching doc + skill (`.claude/skills/*`): design → `DESIGN.md` +
   `creative-art-direction`; commerce data/flows → `docs/DATA_MODEL.md` + `commerce-domain`;
   strings/RTL → `docs/I18N.md` + `i18n-rtl`; motion → `MOTION.md`; layout → `responsive-design`; shipping → `performance-optimization`,
   `accessibility`, `testing-qa`.
2. **No literal UI strings.** Everything user-facing comes from messages (both locales, same change).
3. **Tokens only.** No raw hex or arbitrary px in components (catalogue swatch data excepted).
4. **Business rules live in services / `features/*/lib`**, never in components. Stock and SKU live on
   variants; unavailable variants can never be added; order items are purchase-time snapshots.
5. **Real photographs only.** Product imagery is never illustrated, 3D or AI-generated. No visible
   third-party logos; a product offers only colours that were photographed (`ASSETS.md` §7). The
   hero's WebGL layer is an effect around a real photograph, never a stand-in for one (D-029).
6. **Motion is CSS-first and quiet, except the hero's WebGL layer, the category carousel, the Turntable Stage, the clothes rail, the product page's falling photograph and the product card's mouse tilt**
   (`MOTION.md`; The Edit's arrival and tilt are CSS and one small rAF; the Turntable Stage, the
   clothes rail and the falling photograph are CSS 3D plus one rAF loop each, no WebGL; the card tilt is one shared rAF loop writing CSS variables); opacity and transform, never `visibility`;
   respect `prefers-reduced-motion`.
7. **Server Components by default**; `"use client"` at interactive leaves; Server Actions take
   `locale` explicitly.
8. **Never fake assets or claims.** Sample photography is disclosed in the UI; no payment wording
   implies a charge.
9. **Evolve, don't restart.** This is an existing codebase (`docs/EXISTING_PROJECT_AUDIT.md`):
   check usages before changing shared components; log foundational changes in
   `docs/DECISION_LOG.md`; keep `docs/IMPLEMENTATION_ROADMAP.md` current.

## Key documents

`AGENTS.md` · `DESIGN.md` · `MOTION.md` · `ASSETS.md` · `docs/README.md` (index) ·
`docs/IMPLEMENTATION_ROADMAP.md` (status) · `docs/EXISTING_PROJECT_AUDIT.md`.
