import { SectionHeader } from "@/components/shared/section-header";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Product } from "@/types/catalog";

import { ProductCard } from "./product-card";

/** Homepage product row (New arrivals, Best sellers). Server component; cards are leaves. */
export function ProductRail({
  id,
  kicker,
  title,
  products,
  cta,
  tone = "base",
}: {
  id: string;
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
      <SectionHeader
        id={`${id}-title`}
        kicker={kicker}
        title={title}
        meta={
          <Link href={cta.href} className={buttonVariants({ variant: "link", size: "inline" })}>
            {cta.label} <ButtonArrow />
          </Link>
        }
      />
      <ul className="nv-grid mt-8 gap-y-10 lg:mt-12" role="list">
        {products.slice(0, 4).map((product) => (
          <li key={product.id} className="col-span-2 md:col-span-4 lg:col-span-3">
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
