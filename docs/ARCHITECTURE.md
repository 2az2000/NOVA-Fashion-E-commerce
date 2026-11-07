# Architecture

Routes: `ROUTES_AND_FLOWS.md`. Data shapes: `DATA_MODEL.md`. i18n: `I18N.md`. Audit of the
pre-commerce codebase: `EXISTING_PROJECT_AUDIT.md`.

## 1. Shape of the app

```
src/
├── proxy.ts                     next-intl locale negotiation (Next 16 proxy)
├── i18n/                        routing, navigation helpers, request config
├── messages/{en,fa}.json        UI strings
├── app/
│   ├── [locale]/layout.tsx      ROOT layout: <html lang dir>, fonts, NextIntlClientProvider
│   ├── [locale]/(store)/…       storefront chrome (header, footer, cart drawer, search overlay)
│   ├── [locale]/(checkout)/…    focused chrome for /checkout*
│   ├── [locale]/not-found.tsx, error.tsx, loading.tsx
│   ├── studio/layout.tsx        ROOT layout for the dev-only render studio
│   └── global-not-found.tsx     404 outside any locale
├── components/{ui,layout,shared}  primitives, chrome, brand primitives (unchanged roles)
├── features/
│   ├── hero, garments, studio   3D hero + procedural garments + concept-render studio (kept)
│   ├── catalog                  filters/sort/search (pure lib + URL schema), listing UI, category explorer
│   ├── products                 card, quick view, PDP gallery, variant picker, size guide, recently viewed
│   ├── cart                     cart store, drawer, cart page, quote Server Action
│   ├── wishlist                 store + page
│   ├── checkout                 steps, Zod schemas, place-order flow
│   ├── account                  session/customer/address/order stores, auth simulation, pages
│   ├── collections, campaigns   editorial spread, lookbook (kept)
│   ├── navigation, search       header nav config, full-screen menu, search overlay
│   ├── content                  brand/info pages (about, faq, shipping, returns, contact)
│   └── newsletter
├── services/                    server-side business services over repositories (catalog, home, pricing)
├── data/                        mock DTOs → Zod schemas → mappers → repositories (+ factory)
├── lib/                         format, browser-store, device, motion, seo
├── config/                      site, env, i18n wrapper, motion tokens, quality tiers
├── types/                       domain models (catalog, commerce, account, content)
└── styles/                      tokens.css, base.css
```

## 2. Layers and boundaries

```
UI (Server Components) ──► services/ (pure business rules, locale-aware) ──► data/repositories (interfaces)
UI (Client leaves) ──► Server Actions (features/*/actions.ts) ──► services/ ──► repositories
Client stores (Zustand) ──► lib/browser-store.ts (only place touching localStorage)
```

- **Repositories** fetch and map (DTO → domain, locale resolution). No business rules.
- **Services** hold rules: filtering, sorting, search, availability, pricing/quotes, related
  products, home composition. Pure functions live in `features/*/lib` when also needed on the
  client (e.g. availability, filter param parsing) and are re-used by services.
- **Server Actions** are the client's only door to repository data (`quoteCart`,
  `getProductsByIds`, `searchProducts`). They take `locale` explicitly.
- **Client stores** (cart, wishlist, session, customers, addresses, orders, recently viewed) persist
  through `browser-store` with versioned keys and Zod-validated reads.
- Mock → API: implement repository interfaces (`createApi…Repository`) and branch in the factory;
  services, actions and UI are unchanged. Client-persisted entities (orders, customers) move behind
  repositories with the same shapes.

## 3. Rendering model

Cache Components + Partial Prefetching. Static where possible: home, PDP (`generateStaticParams`),
categories, collections, info pages. `searchParams`-driven pages (`/shop`, `/search`) render a static
shell and stream results inside `<Suspense>`. Locale comes from `next/root-params`, so `"use cache"`
scopes are keyed by locale automatically. Client-only data (cart, wishlist, account) renders static
shells with skeletons and hydrates from stores.

## 4. State

| State | Where |
| --- | --- |
| Hero animation values | `features/hero/lib/hero-signals.ts` (module object, read in `useFrame`) |
| Intro mode | `html[data-intro]` set pre-paint (home only) |
| Cart, wishlist, recently viewed | Zustand + `persist` (`skipHydration`) via browser-store |
| Session / customers / addresses / orders | Zustand stores in `features/account/store` |
| Quick view / search overlay / menu open | small Zustand UI stores or local state |
| Filters, sort, search query | **URL** (`searchParams`) — parsed by a Zod schema |

## 5. 3D architecture (unchanged, role narrowed)

The R3F hero (`features/hero/scene`) and procedural garments (`features/garments`) power the home
hero and the studio that produces editorial/campaign imagery. They are never the product gallery.
Lazy chunk, capability-gated tiers, poster fallback — see `3D_PIPELINE.md`.

## 6. SEO

`lib/seo.ts` builds metadata per route: localised title/description, canonical, `alternates.
languages` (hreflang en/fa + x-default), Open Graph. `app/sitemap.ts`, `app/robots.ts`, Product
JSON-LD on PDPs. The studio is `noindex` and 404 in production.
