# NØVA — Claude Code instructions

NØVA is a premium unisex fashion brand. This repo is its **Hybrid Immersive Commerce** storefront
prototype: a real-feeling bilingual (English LTR / Persian RTL) store — catalog, product pages,
cart, wishlist, checkout and account simulation — with an immersive brand layer (cinematic 3D hero,
editorial motion). **Commerce first, immersive experience second.** It must feel like a fashion
brand, never like a template or a Three.js demo.

Prototype boundaries (always disclosed in UI): mock data, simulated auth and orders stored on the
device, **payment disabled**, placeholder product imagery (no real photography exists).

## Stack (pinned — see `docs/TECH_STACK.md` before changing any version)

Next.js 16.4 (App Router, Turbopack, Cache Components, `proxy.ts`) · React 19.3 · TypeScript 5.9
strict · Tailwind CSS 4.3 · shadcn/ui (Radix) · next-intl 4 · Three.js r187 · R3F 9 · Drei 10 ·
GSAP 3.15 + ScrollTrigger + SplitText · Lenis · Zustand 5 · Zod 4 · Vitest · Playwright.

## Commands

```bash
npm run dev          # dev server (Turbopack). Port 3000 may be taken locally → npm run dev -- -p 3200
npm run check        # typecheck + lint + format:check + unit tests  (run before finishing any task)
npm run build        # production build
npm run test:e2e     # Playwright against a production server on :3100 (reuses a running one)
node scripts/render-concepts.mjs   # re-render editorial concept imagery (needs dev server; STUDIO_URL)
```

URLs: `/en/...`, `/fa/...`. Home query flags: `?intro=1|0` (force/skip intro), `?tier=static|low|medium|high`.

## Where things live

- `src/app/[locale]/` — routes only (thin): `(store)` chrome, `(checkout)` chrome. `src/app/studio` =
  dev-only render studio with its own root layout.
- `src/i18n/`, `src/proxy.ts`, `src/messages/{en,fa}.json` — localisation (`docs/I18N.md`).
- `src/features/<feature>/` — catalog, products, cart, wishlist, checkout, account, search,
  navigation, content, hero, garments, studio, collections, campaigns, newsletter.
- `src/services/` — server business rules over repositories. `src/data/` — mock DTOs, Zod schemas,
  mappers, repositories. UI consumes `src/types/` domain models only.
- `src/lib/browser-store.ts` — the **only** module that touches `localStorage`.
- `src/components/{ui,layout,shared}` — primitives, chrome, brand primitives.

## Non-negotiable rules

1. **Read before building.** Matching doc + skill (`.claude/skills/*`): design → `DESIGN.md` +
   `creative-art-direction`; commerce data/flows → `docs/DATA_MODEL.md` + `commerce-domain`;
   strings/RTL → `docs/I18N.md` + `i18n-rtl`; 3D → `docs/3D_PIPELINE.md` + `threejs-r3f`; motion →
   `MOTION.md` + `gsap-motion`; layout → `responsive-design`; shipping → `performance-optimization`,
   `accessibility`, `testing-qa`.
2. **No literal UI strings.** Everything user-facing comes from messages (both locales, same change).
3. **Tokens only.** No raw hex or arbitrary px in components (catalogue swatch data excepted).
4. **Business rules live in services / `features/*/lib`**, never in components. Stock and SKU live on
   variants; unavailable variants can never be added; order items are purchase-time snapshots.
5. **3D is an enhancement and a brand moment.** Never the product gallery; the site works without
   WebGL; every 3D interaction has a DOM equivalent.
6. **One owner per animated property** (GSAP ↔ R3F via `heroSignals`); reveals use opacity, never
   `visibility`; respect `prefers-reduced-motion`; always clean up.
7. **Server Components by default**; `"use client"` at interactive leaves; Server Actions take
   `locale` explicitly.
8. **Never fake assets or claims.** Placeholders say so; renders say "Concept render"; no payment
   wording implies a charge.
9. **Evolve, don't restart.** This is an existing codebase (`docs/EXISTING_PROJECT_AUDIT.md`):
   check usages before changing shared components; log foundational changes in
   `docs/DECISION_LOG.md`; keep `docs/IMPLEMENTATION_ROADMAP.md` current.

## Key documents

`AGENTS.md` · `DESIGN.md` · `MOTION.md` · `ASSETS.md` · `docs/README.md` (index) ·
`docs/IMPLEMENTATION_ROADMAP.md` (status) · `docs/EXISTING_PROJECT_AUDIT.md`.
