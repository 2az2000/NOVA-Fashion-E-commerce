import { Reveal } from "@/components/shared/reveal";
import { SectionHeader } from "@/components/shared/section-header";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Product } from "@/types/catalog";

import { ProductCard } from "./product-card";
import { StaggeredGrid } from "./staggered-grid";

/**
 * Homepage product rail (New arrivals, Best sellers): section header, staggered card grid
 * (MOTION_SYSTEM.md §3 "Featured cards") and a route CTA. Server component; cards are leaves.
 */
export function ProductRail({
  id,
  index,
  kicker,
  title,
  products,
  cta,
  tone = "base",
}: {
  id: string;
  index: string;
  kicker: string;
  title: string;
  products: Product[];
  cta: { href: string; label: string };
  tone?: "base" | "alt";
}) {
  if (products.length === 0) return null;
  return (
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      className={
        tone === "alt"
          ? "relative bg-background-alt py-section outline-none"
          : "relative py-section outline-none"
      }
    >
      <Reveal>
        <SectionHeader
          id={`${id}-title`}
          index={index}
          kicker={kicker}
          title={[title]}
          size="lg"
          meta={
            <Link href={cta.href} className={buttonVariants({ variant: "outline" })}>
              {cta.label} <ButtonArrow />
            </Link>
          }
        />
      </Reveal>
      <StaggeredGrid className="nv-grid mt-12 gap-y-12 lg:mt-20">
        {products.slice(0, 4).map((product) => (
          <li key={product.id} data-card className="col-span-2 md:col-span-4 lg:col-span-3">
            <ProductCard product={product} />
          </li>
        ))}
      </StaggeredGrid>
    </section>
  );
}
