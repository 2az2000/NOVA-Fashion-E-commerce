<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# NØVA — Engineering rules

These rules apply to every contributor, human or agent. Detailed conventions and examples live in
`docs/CODING_STANDARDS.md`; architecture rationale in `docs/ARCHITECTURE.md`.

## Component boundaries

- **Routes are thin.** `src/app/**/page.tsx` fetches through repositories and composes feature
  sections. No business logic, no styling systems, no mock imports in routes.
- **Features own their UI + logic.** `src/features/<name>/{components,lib,store,scene,actions.ts}`.
  A feature may import from `@/components`, `@/lib`, `@/config`, `@/types`, `@/hooks`, `@/services`
  and another feature's components, hooks and stores — never another feature's private `lib/`
  helpers. Shared 3D garment code lives in `features/garments` (hero + studio).
- **Business rules** live in `src/services` (server) and `features/*/lib` (pure, tested) — never in
  components. All user-facing strings come from `src/messages` (both locales).
- **Server first.** Components are Server Components unless they need state, effects, refs, browser
  APIs or event handlers. Put `"use client"` on the smallest interactive leaf, pass serialisable props.
- **Presentation ≠ data.** Components receive domain types (`Product`, `Collection`…) via props.
  They never import from `src/data/mock`.
- **3D stays in the scene.** Three.js objects are created inside R3F components or pure builders in
  `features/garments/geometry`. DOM components never touch Three objects.

## Naming

| Thing | Convention | Example |
| --- | --- | --- |
| Files & folders | kebab-case | `product-card.tsx`, `hero-signals.ts` |
| React components | PascalCase named export | `export function ProductCard()` |
| Hooks | `use` + camelCase | `usePrefersReducedMotion` |
| Zustand stores | `use<Name>Store` in `store/<name>-store.ts` | `useCartStore` |
| Types / interfaces | PascalCase, no `I` prefix | `ProductRepository` |
| Constants | camelCase objects, SCREAMING_CASE only for true literals | `motion.duration.base` |
| CSS tokens | `--nv-<group>-<name>` raw, semantic via `@theme` | `--color-surface` |
| Assets | see `ASSETS.md` | `n01-void-shell-parka_void_front.jpg` |

Default exports only where Next.js requires them (pages, layouts, route files).

## TypeScript

- `strict` plus `noUncheckedIndexedAccess`; no `any` (use `unknown` + narrowing); no non-null `!`
  unless guarded by an invariant comment.
- Domain types in `src/types`; runtime validation with Zod at every boundary (DTO → domain mapping,
  env, form input). Infer types from schemas where the schema is the source of truth.
- Prefer discriminated unions over boolean flags for modes (`IntroMode = "full" | "quick" | "static"`).
- Exported functions declare return types when they are part of a module's public API.

## Data management

- Device persistence only through `src/lib/browser-store.ts`; client components reach repository
  data only through Server Actions (explicit `locale`).
- Access data only through repository interfaces (`src/data/repositories/types.ts`). The factory in
  `src/data/repositories/index.ts` decides the implementation (mock today, API later).
- Mock records use a backend-like DTO shape (snake_case, minor-unit money) and are validated with Zod
  and mapped to domain models — this keeps the UI ready for a real API.
- Client state: React state first; Zustand only for cross-tree state (cart, product preview).
  No server state in Zustand. TanStack Query is introduced only when client-side async data exists.

## Accessibility (minimum bar — see `docs/ACCESSIBILITY.md`)

Semantic landmarks and headings; every control is a real `<button>`/`<a>`; visible focus ring
(`--color-ring`); 4.5:1 text contrast; dialogs via Radix; keyboard parity for all 3D interactions;
`prefers-reduced-motion` honoured; images have meaningful `alt` or `alt=""` if decorative.

## Error handling

- Repositories throw typed errors (`DataSourceError`); routes let `error.tsx` boundaries handle them.
- The 3D canvas is wrapped in an error boundary that falls back to the static poster — a WebGL crash
  must never blank the page.
- `localStorage`/`sessionStorage` access goes through `src/lib/storage.ts` (try/catch, SSR-safe).
- Never swallow errors silently; in development log with context, in production degrade gracefully.

## Testing expectations

- Pure logic (mappers, formatters, quality-tier resolution, stores) has Vitest unit tests colocated
  as `*.test.ts`.
- User-critical flows (hero renders, skip intro, product preview via keyboard, no-WebGL fallback)
  are covered by Playwright smoke tests in `e2e/`.
- `npm run check` must pass before a task is considered done; `npm run build` before a milestone.

## Performance expectations

Budgets live in `docs/PERFORMANCE_GUIDELINES.md`. In short: the 3D bundle is code-split and never in
the critical path; no new dependency without a decision-log entry; images go through `next/image`;
no React state updates inside `useFrame`; geometry/material instances are memoised and disposed;
render loop pauses when the hero is off-screen.
