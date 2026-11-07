# Tech stack

Versions verified against the npm registry and official docs on **2026-11-04** (Node 22.23.1,
npm 10.9.8). All versions are pinned exactly (`.npmrc save-exact=true`); upgrades are deliberate and
logged in `DECISION_LOG.md`.

## Runtime dependencies

| Package | Version | Why | Compatibility notes |
| --- | --- | --- | --- |
| next | 16.4.5 | App Router, Turbopack, Cache Components, `next/image`, `next/font` | Node ≥ 20.9; includes Nov 2026 security release |
| react / react-dom | 19.3.1 | Required by Next 16.4 | R3F 9.8 peer: `>=19 <19.4` → stay on 19.3.x |
| three | 0.187.0 | WebGL renderer | Drei peer `>=0.159`, R3F `>=0.156` |
| @react-three/fiber | 9.8.2 | React renderer for Three | React 19 line |
| @react-three/drei | 10.7.9 | `Environment`/`Lightformer`, `PerformanceMonitor`, `AdaptiveDpr` | Peer fiber ^9 |
| gsap | 3.15.1 | Timelines, ScrollTrigger, SplitText (all plugins free since 3.13) | — |
| @gsap/react | 2.1.2 | `useGSAP` lifecycle-safe hook | Peer gsap ^3.12.5 |
| lenis | 1.3.27 | Wheel smoothing synced to `gsap.ticker` | Desktop + no reduced motion only |
| zustand | 5.0.16 | Cart + preview client state | — |
| zod | 4.6.7 | DTO, env and form validation | — |
| next-intl | 4.14.9 | Locale routing (`src/proxy.ts`), messages, ICU plurals, `Intl` formatting; added 2026-11-07 (D-017) | Peers next ^16, react ^19. Locale via `next/root-params` (default in Next 16.4). Brings `use-intl`, `intl-messageformat`, `@formatjs/*`, `negotiator`; plus `@swc/core` + `@parcel/watcher` for its optional message extractor (build-time only, platform binaries are optional deps). +8 KB gz initial JS |
| radix-ui | 1.8.1 | Dialog/Sheet primitives (via shadcn) | Unified Radix package |
| class-variance-authority | 0.7.1 | Button/label variants | — |
| cn | 0.5.2 | Class merging (shadcn's compiled clsx + tailwind-merge replacement) | Official shadcn-ui package |
| tw-animate-css | 1.4.0 | CSS-only enter/exit keyframes for Radix dialogs | CSS, no JS |
| lucide-react | 1.68.0 | Icon set | Stroke 1.5 |

## Dev dependencies

| Package | Version | Why / notes |
| --- | --- | --- |
| typescript | 5.9.3 | See D-002: TS 7 breaks `typescript-eslint` (`<6.1.0`); the official Next 16.4.5 template still targets TS 5 |
| tailwindcss + @tailwindcss/turbopack | 4.3.4 | Tailwind v4 via the Turbopack loader (the create-next-app 16.4 default; no PostCSS config) |
| eslint | 9.39.5 | See D-003: `eslint-plugin-react`, `-import`, `-jsx-a11y` (inside `eslint-config-next`) do not support ESLint 10 yet. npm flags 9.x as unsupported — revisit when the plugins ship ESLint 10 support |
| eslint-config-next | 16.4.5 | Flat config: core-web-vitals + typescript |
| eslint-config-prettier | 10.1.8 | Disables stylistic rules that conflict with Prettier |
| prettier + prettier-plugin-tailwindcss | 3.9.10 / 0.8.1 | Formatting + class sorting |
| shadcn | 4.23.0 | CLI + `shadcn/tailwind.css` (custom variants used by generated components). Dev-only: CSS resolves at build |
| vitest | 5.1.0 | Unit tests (Node environment, no DOM needed for logic tests) |
| @playwright/test | 1.64.1 | E2E smoke tests against installed Chrome (`channel: "chrome"`), no browser download |
| @types/node / react / react-dom / three | 22.20.5 / 19.3.0 / 19.3.0 / 0.187.0 | Types |

## Deliberately not installed

| Candidate | Reason |
| --- | --- |
| `motion` (Framer Motion) | GSAP + CSS cover every current need; a second animation runtime risks property conflicts (MOTION.md §2) |
| Rive | No vector-animation asset exists yet |
| TanStack Query | No client-side async server data yet (repositories are called in Server Components) |
| React Hook Form | The only form (newsletter) is one field; native form + Zod is enough. Add with checkout/account |
| @react-three/postprocessing | Bloom/DOF cost too much on mobile; glow is faked with additive emissive geometry |
| Spline runtime | Hero is custom R3F; Spline stays an option for isolated future scenes |
| @t3-oss/env-nextjs | A 20-line Zod schema (`src/config/env.ts`) covers current env needs |
| Docker / backend | Out of scope for the frontend prototype |

## Known advisories

`npm audit` reports 17 *moderate* findings, all one advisory (GHSA-g3hv-75wg-m249, `minimatch < 11.0.1`
ReDoS) inside the dev-only ESLint toolchain. Not shipped to users; inputs are our own glob patterns.
The fix requires minimatch 11, which ESLint 9's plugins cannot consume. Accepted risk; re-check on every
ESLint upgrade.

## Browser support

Next 16 baseline: Chrome/Edge/Firefox 111+, Safari 16.4+. WebGL 2 required for the 3D hero; everything
else degrades to the static poster.
