import { useTranslations } from "next-intl";

import { MediaImage } from "@/components/shared/media-image";
import { TechLabel } from "@/components/shared/tech-label";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { ProductCard } from "@/features/products/components/product-card";
import { Link } from "@/i18n/navigation";
import type { Collection, Product } from "@/types/catalog";

/** Featured collection: a tall photograph beside its story and two pieces to buy. */
export function CollectionShowcase({
  collection,
  products,
}: {
  collection: Collection;
  products: Product[];
}) {
  const t = useTranslations("Home.collection");
  const href = `/collections/${collection.slug}`;
  return (
    <section
      id="collection"
      tabIndex={-1}
      aria-labelledby="collection-title"
      className="relative bg-background-alt py-section outline-none"
    >
      <div className="nv-grid gap-y-10">
        <Link
          href={href}
          aria-label={t("cta", { collection: collection.name })}
          className="group relative col-span-full block aspect-[3/4] overflow-hidden rounded-2xl bg-panel md:col-span-4 lg:col-span-6"
        >
          <MediaImage
            image={collection.heroImage}
            sizes="(min-width: 1024px) 50vw, (min-width: 768px) 50vw, 100vw"
            className="transition-transform duration-700 ease-out-expo group-hover:scale-[1.02]"
          />
        </Link>

        <div className="col-span-full flex flex-col justify-between gap-10 md:col-span-4 lg:col-span-5 lg:col-start-8">
          <div className="flex flex-col items-start gap-5">
            <TechLabel as="p">{collection.season ?? t("label")}</TechLabel>
            <h2 id="collection-title" className="type-display-xl">
              {collection.name}
            </h2>
            <p className="max-w-statement type-editorial">{collection.statement}</p>
            <p className="max-w-copy text-muted-foreground">{collection.description}</p>
            <Link href={href} className={buttonVariants({ variant: "signal" })}>
              {t("cta", { collection: collection.name })} <ButtonArrow />
            </Link>
          </div>

          {products.length > 0 ? (
            <ul className="grid grid-cols-2 gap-x-[var(--nv-gutter)]" role="list">
              {products.slice(0, 2).map((product) => (
                <li key={product.id}>
                  <ProductCard
                    product={product}
                    sizes="(min-width: 1024px) 20vw, (min-width: 768px) 25vw, 50vw"
                  />
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}
