import { Reveal } from "@/components/shared/reveal";
import { SectionHeader } from "@/components/shared/section-header";
import { TechLabel } from "@/components/shared/tech-label";
import { padIndex } from "@/lib/format";
import type { Product } from "@/types/commerce";

import { ProductCard } from "./product-card";
import { StaggeredGrid } from "./staggered-grid";

/** Ø2 — Specimens: the lab lineup (ART_DIRECTION.md section treatments). */
export function FeaturedProducts({ products }: { products: Product[] }) {
  return (
    <section
      id="featured"
      tabIndex={-1}
      aria-labelledby="featured-title"
      className="relative bg-background-alt py-section outline-none"
    >
      <Reveal>
        <SectionHeader
          id="featured-title"
          index="Ø2"
          kicker="Shop — Chapter 01"
          title={["Specimens"]}
          size="lg"
          meta={
            <div className="flex flex-col gap-3 lg:items-end lg:text-end">
              <TechLabel tone="foreground">
                {padIndex(products.length)} objects catalogued
              </TechLabel>
              <p className="max-w-copy text-muted-foreground">
                Each garment is coded, measured and scanned before release. Select a specimen to
                inspect it.
              </p>
            </div>
          }
        />
      </Reveal>
      <StaggeredGrid className="nv-grid mt-16 gap-y-14 lg:mt-24">
        {products.map((product) => (
          <li key={product.id} data-card className="col-span-2 md:col-span-4 lg:col-span-3">
            <ProductCard product={product} />
          </li>
        ))}
      </StaggeredGrid>
    </section>
  );
}
