import { useTranslations } from "next-intl";
import type { CSSProperties } from "react";

import { MediaImage } from "@/components/shared/media-image";
import { TechLabel } from "@/components/shared/tech-label";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { ProductCard } from "@/features/products/components/product-card";
import { Link } from "@/i18n/navigation";
import type { Collection, Product } from "@/types/catalog";

/**
 * Featured collection (D-046): the story and its call to action on one side; on the other one framed
 * photograph and the collection's real product cards dealt like a hand. The deck opens as the stage
 * scrolls into view, a card lifts and straightens under the pointer or focus while its neighbours part,
 * and the photograph steps aside. Touch and narrow screens get a swipeable row (photograph first).
 * Every card is the shop's own `ProductCard`, so quick view, wishlist and the size tray all still work.
 */
export function CollectionShowcase({
  collection,
  products,
}: {
  collection: Collection;
  products: Product[];
}) {
  const t = useTranslations("Home.collection");
  const href = `/collections/${collection.slug}`;
  const shown = products.slice(0, 4);
  return (
    <section
      id="collection"
      tabIndex={-1}
      aria-labelledby="collection-title"
      className="cs relative overflow-hidden bg-background-alt outline-none"
    >
      <div className="nv-grid items-center gap-y-6">
        <div className="cs-copy col-span-full xl:col-span-4">
          <div className="flex items-center gap-3">
            <TechLabel as="p">{collection.season ?? t("label")}</TechLabel>
            {collection.chapter ? (
              <span className="cs-chapter" dir="ltr">
                {collection.chapter}
              </span>
            ) : null}
          </div>
          <h2 id="collection-title" className="type-display-lg">
            {collection.name}
          </h2>
          <p className="max-w-statement type-editorial">{collection.statement}</p>
          <p className="max-w-copy text-muted-foreground">{collection.description}</p>
          {collection.specs.length > 0 ? (
            <dl className="cs-specs">
              {collection.specs.map((spec) => (
                <div key={spec.label}>
                  <dt>{spec.label}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          <Link href={href} className={buttonVariants({ variant: "signal" })}>
            {t("cta", { collection: collection.name })} <ButtonArrow />
          </Link>
        </div>

        <div className="cs-stage col-span-full xl:col-span-8" data-count={shown.length}>
          <Link
            href={href}
            aria-label={t("cta", { collection: collection.name })}
            className="cs-photo"
          >
            <span className="cs-frame">
              <MediaImage
                image={collection.heroImage}
                sizes="(min-width: 1280px) 22rem, 70vw"
                className="cs-img"
              />
            </span>
            <span className="cs-tag" aria-hidden="true">
              {t("pieces", { count: shown.length })}
            </span>
          </Link>
          {shown.length > 0 ? (
            <ul className="cs-cards" role="list" aria-label={t("list")}>
              {shown.map((product, i) => (
                <li key={product.id} className="cs-slot" style={{ "--i": i } as CSSProperties}>
                  <div className="cs-lift">
                    <ProductCard product={product} sizes="(min-width: 1280px) 16rem, 70vw" />
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}
