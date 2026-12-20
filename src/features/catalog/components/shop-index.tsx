"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";

import { MediaImage } from "@/components/shared/media-image";
import { Price } from "@/components/shared/price";
import { TechLabel } from "@/components/shared/tech-label";
import { defaultColorId } from "@/features/catalog/lib/availability";
import { getProductBadges } from "@/features/catalog/lib/badges";
import { cardImages } from "@/features/catalog/lib/gallery";
import { clampActive, plateState } from "@/features/catalog/lib/index-view";
import { ProductBadgeLabel } from "@/features/products/components/product-card";
import { usePreviewStore } from "@/features/products/store/preview-store";
import { WishlistButton } from "@/features/wishlist/components/wishlist-button";
import { Link } from "@/i18n/navigation";
import type { Product } from "@/types/catalog";

/**
 * The shop as a typographic index (D-037, DESIGN.md "The Index"): one line per product, and one tall
 * print beside the list that swings to the photograph of whichever line is pointed at or focused.
 * Rows are plain links, so the list is complete without this component's state; the print stack is
 * decorative (`aria-hidden`) and only ever shows real product photographs. Pointer devices only:
 * below the `shop-index-only` breakpoint, or without hover, the ordinary product grid is shown.
 */
export function ShopIndex({
  products,
  categoryNames,
}: {
  products: Product[];
  /** Localised category names by id. */
  categoryNames: Record<string, string>;
}) {
  const t = useTranslations("Catalog.index");
  const tProduct = useTranslations("Product");
  const tMedia = useTranslations("Media");
  const openPreview = usePreviewStore((state) => state.open);
  const format = useFormatter();
  const [pointed, setActive] = useState(0);
  const count = products.length;
  // The state outlives a filter change, so a shorter list must pull the focus back inside it.
  const active = clampActive(pointed, count);

  const plates = products.map((product) => {
    const colorId = defaultColorId(product);
    return { product, colorId, image: cardImages(product, colorId).primary };
  });

  return (
    <div className="grid grid-cols-12 gap-x-(--nv-gutter)">
      <ol
        aria-label={t("label")}
        role="list"
        className="col-span-7 border-t border-border-strong xl:col-span-7"
      >
        {plates.map(({ product, colorId }, i) => {
          const badges = getProductBadges(product);
          const on = i === active;
          return (
            <li
              key={product.id}
              data-active={on}
              onPointerEnter={() => setActive(i)}
              onFocusCapture={() => setActive(i)}
              className="shop-row shop-row-in"
            >
              <article className="relative grid grid-cols-[3.25rem_minmax(0,1fr)_auto_auto] items-baseline gap-x-5 py-4">
                <span dir="ltr" className="type-label text-subtle-foreground tabular-nums">
                  {product.code}
                </span>
                <div className="shop-row-name flex min-w-0 flex-col gap-1">
                  <h3 lang="en" className="type-heading">
                    <Link
                      href={{
                        pathname: `/product/${product.slug}`,
                        query:
                          colorId && colorId !== product.colors[0]?.id ? { color: colorId } : {},
                      }}
                      className="outline-none after:absolute after:inset-0 after:z-10 focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent"
                    >
                      {product.name}
                    </Link>
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <TechLabel>{categoryNames[product.category] ?? product.category}</TechLabel>
                    {badges.map((badge) => (
                      <ProductBadgeLabel key={badge.kind} badge={badge} />
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <ul aria-hidden="true" className="flex items-center gap-1">
                    {product.colors.map((color) => (
                      <li
                        key={color.id}
                        className="size-3 outline outline-offset-1 outline-border-strong"
                        style={{ backgroundColor: color.hex }}
                      />
                    ))}
                  </ul>
                  <span className="sr-only">
                    {format.list(product.colors.map((color) => color.name))}
                  </span>
                  <Price price={product.price} compareAt={product.compareAtPrice} size="sm" />
                </div>
                <div className="relative z-20 flex items-center">
                  <button
                    type="button"
                    aria-label={tProduct("quickViewLabel", { name: product.name })}
                    onClick={() => openPreview(product.slug, colorId)}
                    className="inline-flex h-11 items-center px-2 type-label text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:text-foreground focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
                  >
                    {tProduct("quickView")}
                  </button>
                  <WishlistButton
                    productId={product.id}
                    productName={product.name}
                    colorId={colorId}
                  />
                </div>
              </article>
            </li>
          );
        })}
      </ol>

      <aside aria-hidden="true" className="col-span-5 xl:col-span-4 xl:col-start-9">
        <div className="shop-plates">
          <div className="shop-plates-stage">
            {plates.map(({ product, image }, i) =>
              image ? (
                <figure key={product.id} data-state={plateState(i, active)} className="shop-plate">
                  <div className="shop-plate-print">
                    <div className="absolute inset-3 overflow-hidden bg-panel">
                      <MediaImage
                        image={{ ...image, alt: "" }}
                        sizes="(min-width: 1280px) 30vw, 38vw"
                        priority={i === 0}
                      />
                    </div>
                  </div>
                </figure>
              ) : null,
            )}
          </div>
          <p className="mt-5 flex flex-col gap-1.5">
            <TechLabel tone="foreground">{t("plate", { n: active + 1, total: count })}</TechLabel>
            <TechLabel>{tMedia("sample")}</TechLabel>
          </p>
        </div>
      </aside>
    </div>
  );
}
