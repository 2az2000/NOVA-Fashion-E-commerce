"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { Badge } from "@/components/shared/badge";
import { MediaImage } from "@/components/shared/media-image";
import { Price } from "@/components/shared/price";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/features/cart/store/cart-store";
import {
  defaultColorId,
  getProductAvailability,
  getQuickAddVariant,
} from "@/features/catalog/lib/availability";
import { getProductBadges, type ProductBadge } from "@/features/catalog/lib/badges";
import { cardImages } from "@/features/catalog/lib/gallery";
import { WishlistButton } from "@/features/wishlist/components/wishlist-button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/catalog";

import { CardQuickAdd } from "./card-quick-add";
import { ColorSwatches } from "./color-swatches";

export const CARD_SIZES = "(min-width: 1024px) 23vw, (min-width: 768px) 30vw, 50vw";

/**
 * Commerce product card (DESIGN.md §9). The name is a link stretched over the card (one primary
 * target → the product page); wishlist, swatches, quick view and quick add sit above it. The
 * photograph is a two-sided print: on pointer devices hover turns it over (CSS 3D) to the second
 * photograph and raises the size strip (`CardQuickAdd`), and choosing another colour swings the new
 * photograph in. Touch keeps the corner Add for one-size pieces only.
 */
export function ProductCard({ product, sizes = CARD_SIZES }: { product: Product; sizes?: string }) {
  const t = useTranslations("Product");
  const add = useCartStore((state) => state.add);
  const [colorId, setColorId] = useState(() => defaultColorId(product) ?? "");
  const [added, setAdded] = useState(false);
  const [recoloured, setRecoloured] = useState(false);

  const color = product.colors.find((c) => c.id === colorId) ?? product.colors[0];
  const { primary, secondary } = cardImages(product, colorId);
  const badges = getProductBadges(product);
  const soldOut = getProductAvailability(product) === "sold_out";
  const quickAdd = getQuickAddVariant(product, colorId);
  const href = {
    pathname: `/product/${product.slug}`,
    query: colorId && colorId !== product.colors[0]?.id ? { color: colorId } : {},
  };

  return (
    <article className="group/card relative flex flex-col gap-3 [@media(hover:hover)]:hover:z-20">
      <div className="relative aspect-[4/5]">
        <span
          aria-hidden="true"
          className="absolute inset-x-6 -bottom-2 h-6 bg-foreground/35 opacity-0 blur-xl transition-opacity duration-500 ease-out-soft [@media(hover:hover)]:group-hover/card:opacity-100"
        />
        {/* The perspective lives on its own layer so the overlays below stay in the card's stacking context, above the stretched link. */}
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-500 [perspective:90rem]",
            soldOut && "opacity-60",
          )}
        >
          <div
            key={colorId}
            className={cn(
              "relative size-full [transform-style:preserve-3d]",
              recoloured && "card-swing",
            )}
          >
            <div
              data-card-turn
              className={cn(
                "relative size-full transition-transform duration-700 ease-in-out-nv [transform-style:preserve-3d]",
                secondary && "[@media(hover:hover)]:group-hover/card:[transform:rotateY(180deg)]",
              )}
            >
              <div className="absolute inset-0 overflow-hidden bg-panel [backface-visibility:hidden]">
                {primary ? (
                  <MediaImage
                    image={primary}
                    sizes={sizes}
                    className={cn(
                      !secondary &&
                        "transition-transform duration-700 ease-out-expo group-hover/card:scale-[1.02]",
                    )}
                  />
                ) : null}
                {secondary ? (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-foreground/35 opacity-0 transition-opacity duration-700 ease-in-out-nv [@media(hover:hover)]:group-hover/card:opacity-100"
                  />
                ) : null}
              </div>
              {secondary ? (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 [transform:rotateY(180deg)] overflow-hidden bg-panel [backface-visibility:hidden]"
                >
                  <MediaImage image={{ ...secondary, alt: "" }} sizes={sizes} />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-foreground/35 transition-opacity duration-700 ease-in-out-nv [@media(hover:hover)]:group-hover/card:opacity-0"
                  />
                </div>
              ) : null}
            </div>
          </div>
        </div>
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
          className="absolute end-2 top-2 z-30 size-10 rounded-full bg-background/75 backdrop-blur-sm hover:bg-background"
        />
        {quickAdd ? (
          <Button
            variant="ghost"
            size="sm"
            aria-label={t("quickAddLabel", { name: product.name, color: color?.name ?? "" })}
            onClick={() => setAdded(add(product, quickAdd))}
            className="absolute end-2 bottom-2 z-20 bg-background hover:bg-surface-raised [@media(hover:hover)]:hidden"
          >
            {added ? t("added") : t("quickAdd")}
          </Button>
        ) : null}
        <CardQuickAdd
          key={colorId}
          product={product}
          colorId={colorId}
          colorName={color?.name ?? ""}
          oneSizeVariant={quickAdd}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="type-product">
            <Link
              href={href}
              className="outline-none after:absolute after:inset-0 after:z-10 focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent"
            >
              <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_0.0625rem] bg-bottom-left bg-no-repeat pb-0.5 transition-[background-size] duration-500 ease-out-expo group-hover/card:bg-[length:100%_0.0625rem] rtl:bg-bottom-right">
                {product.name}
              </span>
            </Link>
          </h3>
          <Price
            price={product.price}
            compareAt={product.compareAtPrice}
            size="sm"
            className="shrink-0"
          />
        </div>
        {product.colors.length > 1 ? (
          <div className="relative z-20 -my-1">
            <ColorSwatches
              colors={product.colors}
              selected={colorId}
              onSelect={(id) => {
                setColorId(id);
                setAdded(false);
                setRecoloured(true);
              }}
              productName={product.name}
            />
          </div>
        ) : color ? (
          <p className="text-xs text-muted-foreground">{color.name}</p>
        ) : null}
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
