---
name: commerce-domain
description: Use for any NØVA product, variant, stock, pricing, catalog filter/sort/search, cart, wishlist, coupon, checkout, order or account-simulation work — domain models, mock data, repositories, services, Server Actions and browser persistence. Enforces variant-level stock/SKU, purchase-time snapshots and the mock→API boundary.
---

# NØVA commerce domain

## Read first
`docs/DATA_MODEL.md` (shapes + rules) · `docs/ROUTES_AND_FLOWS.md` (flows F1–F7) ·
`docs/ARCHITECTURE.md` §2 (layers) · `docs/PRODUCT_REQUIREMENTS.md` FR-3…FR-7.

## Workflow
1. **Model first.** Domain type in `src/types/*`; DTO + Zod in `src/data/schemas`; mapper resolves
   `{ en, fa }` → string for the requested locale; repository method takes `locale`.
2. **Rules in pure functions** (`src/features/<f>/lib/*.ts`) with Vitest tests — availability,
   pricing, filtering, sorting, search, quotes, order creation. Services (`src/services`) compose
   repositories + rules for Server Components; Server Actions expose them to client leaves.
3. **Client persistence** only via `src/lib/browser-store.ts` (versioned key, Zod-validated read).
   Zustand stores use it as `persist` storage with `skipHydration`.
4. **Prices from the server.** Client state holds IDs + quantities; `quoteCart` re-prices and
   clamps to stock. Orders are created from a fresh quote and store snapshots.
5. **URL is state** for filters/sort/search: parse with the shared Zod schema, never trust raw params.
6. Run `npm run check`; add/extend e2e for any changed flow.

## Rules
- Stock/SKU belong to `ProductVariant`; `size: null` = one size. Availability = `status === "active"
  && stock > 0`. Never allow adding an unavailable variant (UI disabled **and** rule-enforced).
- Money = integer minor units; never floats; currency formatting via `lib/format` with the locale.
- Product names are Latin proper nouns in both locales; everything else is translated.
- No payment wording that implies a charge; orders carry `payment: "not_charged"`.
- Mock → API swap must only touch `src/data` (repositories/factory) and, for device-persisted
  entities, the store adapters.

## Quality checklist
- [ ] Types + schema + mapper + repository updated together; mock data still validates
- [ ] Rules unit-tested (edge cases: sold out, low stock, one-size, coupon thresholds)
- [ ] No business logic in components; no direct `localStorage`
- [ ] Both locales return translated content
- [ ] Order items are snapshots (do not re-read catalog for history)
