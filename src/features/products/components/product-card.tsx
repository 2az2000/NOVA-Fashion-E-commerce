"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { Badge } from "@/components/shared/badge";
import { MediaImage } from "@/components/shared/media-image";
import { Price } from "@/components/shared/price";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/features/cart/store/cart-store";
import { defaultColorId, getQuickAddVariant } from "@/features/catalog/lib/availability";
import { getProductBadges, type ProductBadge } from "@/features/catalog/lib/badges";
import { cardImages } from "@/features/catalog/lib/gallery";
import { WishlistButton } from "@/features/wishlist/components/wishlist-button";
import { Link } from "@/i18n/navigation";
import type { Product } from "@/types/catalog";

import { usePreviewStore } from "../store/preview-store";
import { ColorSwatches } from "./color-swatches";

export const CARD_SIZES = "(min-width: 1024px) 23vw, (min-width: 768px) 30vw, 50vw";

/**
 * Commerce product card (DESIGN.md §9). The name is a link stretched over the card (one primary
 * target → the product page); wishlist, swatches, quick view and quick add sit above it. Hover
 * (pointer devices) wipes in the back view behind a scan line. Actions live below the image so
 * the placeholder "photography pending" stamp is never covered.
 */
export function ProductCard({ product, sizes = CARD_SIZES }: { product: Product; sizes?: string }) {
  const t = useTranslations("Product");
  const tCategory = useTranslations("Categories");
  const openPreview = usePreviewStore((state) => state.open);
  const add = useCartStore((state) => state.add);
  const [colorId, setColorId] = useState(() => defaultColorId(product) ?? "");
  const [added, setAdded] = useState(false);

  const color = product.colors.find((c) => c.id === colorId) ?? product.colors[0];
  const { primary, secondary } = cardImages(product, colorId);
  const badges = getProductBadges(product);
  const quickAdd = getQuickAddVariant(product, colorId);
  const href = {
    pathname: `/product/${product.slug}`,
    query: colorId && colorId !== product.colors[0]?.id ? { color: colorId } : {},
  };

  return (
    <article className="group/card relative flex flex-col gap-3">
      <div className="relative aspect-[4/5] overflow-hidden bg-panel">
        {primary ? (
          <MediaImage
            image={primary}
            tint={color?.hex}
            sizes={sizes}
            className="transition-transform duration-700 ease-out-expo group-hover/card:scale-[1.02]"
          />
        ) : null}
        {secondary ? (
          <div
            aria-hidden="true"
            className="absolute inset-0 transition-[clip-path] duration-700 ease-out-expo [clip-path:inset(0_0_100%_0)] [@media(hover:hover)]:group-hover/card:[clip-path:inset(0_0_0%_0)]"
          >
            <MediaImage image={secondary} tint={color?.hex} sizes={sizes} />
          </div>
        ) : null}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-accent opacity-0 transition-[top,opacity] duration-700 ease-out-expo [@media(hover:hover)]:group-hover/card:top-full [@media(hover:hover)]:group-hover/card:opacity-100"
        />
        {badges.length > 0 ? (
          <div className="absolute start-3 top-3 z-20 flex flex-wrap gap-1">
            {badges.map((badge) => (
              <ProductBadgeLabel key={badge.kind} badge={badge} />
            ))}
          </div>
        ) : null}
        <WishlistButton
          productId={product.id}
          productName={product.name}
          colorId={colorId}
          className="absolute end-1 top-1 z-30"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="type-product">
            <Link
              href={href}
              className="outline-none after:absolute after:inset-0 after:z-10 focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent"
            >
              {product.name}
            </Link>
          </h3>
          <Price
            price={product.price}
            compareAt={product.compareAtPrice}
            size="sm"
            className="shrink-0 justify-end"
          />
        </div>
        <p className="type-label text-muted-foreground">
          {tCategory(product.category)} <span aria-hidden="true">/</span> {color?.name}
        </p>
        <div className="relative z-20 flex min-h-11 flex-wrap items-center justify-between gap-x-3">
          <ColorSwatches
            colors={product.colors}
            selected={colorId}
            onSelect={(id) => {
              setColorId(id);
              setAdded(false);
            }}
            productName={product.name}
          />
          <div className="ms-auto flex items-center gap-1">
            <Button
              variant="link"
              size="inline"
              aria-label={t("quickViewLabel", { name: product.name })}
              onClick={() => openPreview(product.slug, colorId)}
            >
              {t("quickView")}
            </Button>
            {quickAdd ? (
              <Button
                variant="ghost"
                size="sm"
                aria-label={t("quickAddLabel", { name: product.name, color: color?.name ?? "" })}
                onClick={() => setAdded(add(product, quickAdd))}
              >
                {added ? t("added") : t("quickAdd")}
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProductBadgeLabel({ badge }: { badge: ProductBadge }) {
  const t = useTranslations("Badges");
  switch (badge.kind) {
    case "sale":
      return <Badge tone="sale">{t("sale", { percent: badge.percent })}</Badge>;
    case "soldOut":
      return <Badge tone="soldOut">{t("soldOut")}</Badge>;
    case "new":
      return <Badge tone="new">{t("new")}</Badge>;
    case "lowStock":
      return <Badge tone="lowStock">{t("lowStock")}</Badge>;
  }
}
