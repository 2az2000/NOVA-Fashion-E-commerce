# Coding standards

The short rules are in `../AGENTS.md`. This file shows the patterns.

## 1. Server/client split

```tsx
// features/products/components/featured-products.tsx — Server Component (no directive)
export function FeaturedProducts({ products }: { products: Product[] }) {
  return (
    <section aria-labelledby="featured-title">
      <h2 id="featured-title">…</h2>
      <ul>{products.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}</ul>
    </section>
  );
}

// features/products/components/product-card.tsx — client leaf
"use client";
export function ProductCard({ product }: { product: Product }) { /* swatch state, open preview */ }
```

Props crossing the boundary are plain data (domain types are serialisable by design: no Dates, no
class instances, no functions).

## 2. Repository access

```ts
// app/page.tsx
import { getHomepageContent } from "@/data/homepage";
export default async function HomePage() {
  const content = await getHomepageContent(); // "use cache" inside
  return <Hero feature={content.heroProduct} />;
}
```

Never `import { products } from "@/data/mock/products"` outside `src/data`.

## 3. GSAP in React

```tsx
"use client";
import { gsap, useGSAP } from "@/lib/motion/gsap"; // plugins registered once there

export function Reveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-reveal]", { yPercent: 110, duration: motion.duration.slow, ease: motion.ease.outSoft,
        stagger: motion.stagger.line, scrollTrigger: { trigger: ref.current, start: "top 80%", once: true } });
    });
  }, { scope: ref });
  return <div ref={ref}>{children}</div>;
}
```

## 4. R3F per-frame updates

```tsx
const target = useMemo(() => new THREE.Vector3(), []); // allocate once
useFrame((state, delta) => {
  const s = heroSignals;                                // plain object, no React state
  target.set(s.pointer.x * 0.45, 0.15 + s.pointer.y * 0.25, 8.6);
  state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, target.x, 3, delta);
});
```

Geometry/material lifecycle:

```tsx
const geometry = useMemo(() => buildTopGeometry(spec, segments), [spec, segments]);
useEffect(() => () => geometry.dispose(), [geometry]);
```

## 5. Styling

- Tailwind utilities with semantic tokens: `bg-background text-foreground border-border`.
- Variants with `cva` in the component file; merge with `cn()` from `@/lib/utils`.
- Logical properties: `ps-4` not `pl-4`, `start-0` not `left-0`, `text-start`.
- Repeated compositions become components, not `@apply` classes. `@apply` only in `base.css` for
  the type scale and grid.
- No inline `style` except dynamic values (CSS variables set from JS, aspect ratios from data).

## 6. Errors and storage

```ts
import { safeStorage } from "@/lib/storage";
const seen = safeStorage.get("nova.intro.v1"); // never throws; returns null on SSR/blocked storage
```

## 7. Imports and files

- Path alias `@/` only; no `../../..` beyond one level.
- One component per file (small private helpers allowed). Files < 250 lines; split scene parts.
- Order: React/Next → third-party → `@/` modules → relative → styles (Prettier does not sort; keep
  it tidy by hand).

## 8. Comments

Explain *why* (constraints, maths, browser quirks), not *what*. Every magic number in 3D code that
encodes art direction is named (`const HEM_FOLD_DEPTH = 0.035`).

## 9. Git conventions

- Branches: `main` (stable), `feat/<scope>`, `fix/<scope>`, `docs/<scope>`.
- Commits: Conventional Commits — `feat(hero): add scan phase`, `fix(cart): persist quantities`,
  `docs(decisions): log D-014`, `chore(deps): …`, `perf(scene): instance monoliths`.
- One logical change per commit; `npm run check` passes before committing.
- Never commit `.env*` (except `.env.example`), build output, or asset masters.
