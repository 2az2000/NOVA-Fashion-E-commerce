---
name: frontend-architecture
description: Use when creating or moving files, adding a feature module, deciding Server vs Client Components, adding data/repositories, domain types, stores, or integrating a backend in the NØVA Next.js app. Enforces feature-oriented structure, data boundaries and TypeScript standards.
---

# NØVA frontend architecture

## Scope
File placement, module boundaries, server/client split, data access, domain types, client state,
future backend integration. Not visual design (→ `creative-art-direction`) or 3D (→ `threejs-r3f`).

## Read first
`docs/ARCHITECTURE.md` (structure, data flow, state table) · `AGENTS.md` (rules) ·
`docs/CODING_STANDARDS.md` (patterns).

## Workflow
1. **Locate the feature.** Does the work belong to an existing `src/features/<name>`? If it spans
   two features, put shared pure logic in `src/lib` and shared UI primitives in `src/components/shared`.
   New feature folder only when it has its own UI + logic.
2. **Decide the boundary.** Start as a Server Component. Add `"use client"` only to the leaf that
   needs state/effects/refs/browser APIs/handlers. Pass serialisable domain data as props.
3. **Data.** Need new data? (a) add/extend the domain type in `src/types`, (b) add DTO fields to the
   Zod schema in `src/data/schemas`, (c) map in `src/data/mappers`, (d) expose via a repository
   method in `src/data/repositories/types.ts` + mock implementation, (e) load in the route or in
   `src/data/homepage.ts` (`"use cache"`). Components never import `src/data/mock`.
4. **State.** Local first. Zustand store only if ≥ 2 distant components need it — file
   `features/<name>/store/<name>-store.ts`, hook `use<Name>Store`, selectors at call sites.
5. **Types.** Discriminated unions for modes; `unknown` + Zod at boundaries; explicit return types on
   exported functions; no `any`, no unchecked `!`.
6. **Validate.** `npm run check`. Add/extend unit tests for any mapper, schema or pure rule.

## Milestone 2 structure
- Routes live under `src/app/[locale]/` (`(store)` / `(checkout)` groups); the dev studio has its
  own root layout. Server business rules go in `src/services/`; client-callable data access goes
  through Server Actions in `features/<f>/actions.ts` (explicit `locale` argument).
- Device persistence only through `src/lib/browser-store.ts`. Commerce specifics: skill
  `commerce-domain`; strings/links: skill `i18n-rtl`.

## Rules
- Routes (`src/app`) stay thin: load data, compose sections, export metadata.
- A feature may import another feature's components, hooks and stores (e.g. quick view → cart
  store), but never its private `lib/` helpers; shared rules move to `src/services` or `src/lib`.
  (`garments` exposes builders to `hero` and `studio` via `features/garments/index.ts`.)
- Environment variables are read only through `src/config/env.ts`.
- Browser storage only through `src/lib/browser-store.ts` (built on the low-level `src/lib/storage.ts`).
- New dependency ⇒ entry in `docs/DECISION_LOG.md` + `docs/TECH_STACK.md` row.
- Backend integration = new repository implementation + factory branch; UI untouched.

## Quality checklist
- [ ] File in the right folder, kebab-case, named export
- [ ] `"use client"` only where required; no server-only code in client files
- [ ] UI consumes domain types; no mock imports outside `src/data`
- [ ] Zod at every external boundary; tests for mappers/rules
- [ ] No circular feature imports; no `../../..` paths
- [ ] Docs updated if structure or a decision changed
