"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import type * as React from "react";

import { Price } from "@/components/shared/price";
import { TechLabel } from "@/components/shared/tech-label";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/features/cart/store/cart-store";
import {
  defaultColorId,
  effectivePrice,
  findVariant,
  isVariantAvailable,
} from "@/features/catalog/lib/availability";
import { getProductBadges } from "@/features/catalog/lib/badges";
import { galleryImages } from "@/features/catalog/lib/gallery";
import { WishlistButton } from "@/features/wishlist/components/wishlist-button";
import type { Product, SizeGuide } from "@/types/catalog";

import { recordRecentlyViewed } from "../lib/recently-viewed";
import { ProductBadgeLabel } from "./product-card";
import { ProductGallery } from "./product-gallery";
import { SizeGuideDialog } from "./size-guide-dialog";
import { VariantPicker } from "./variant-picker";

/** Shows "only N left" at or below this per-variant stock. */
const LOW_VARIANT_STOCK = 3;

/**
 * Product page purchase surface (FR-3): gallery and buy box share the selected colour. The page
 * stays static; `?color=` is read after hydration and kept in sync with replaceState.
 */
export function ProductView({
  product,
  sizeGuide,
  details,
}: {
  product: Product;
  sizeGuide: SizeGuide | null;
  /** Server-rendered accordion shown under the buy box. */
  details: React.ReactNode;
}) {
  const t = useTranslations("Product");
  const tCategory = useTranslations("Categories");
  const tPage = useTranslations("ProductPage");
  const add = useCartStore((state) => state.add);
  const openBag = useCartStore((state) => state.setOpen);
  const [colorId, setColorId] = useState(() => defaultColorId(product) ?? "");
  const [size, setSize] = useState<string | null>(null);

  useEffect(() => {
    recordRecentlyViewed(product.id);
    const requested = new URLSearchParams(window.location.search).get("color");
    if (requested && product.colors.some((color) => color.id === requested)) {
      // One-time, post-hydration read of the URL; the server page is static.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setColorId(requested);
    }
  }, [product]);

  const changeColor = (id: string) => {
    setColorId(id);
    const url = new URL(window.location.href);
    url.searchParams.set("color", id);
    window.history.replaceState(null, "", url);
  };

  const color = product.colors.find((c) => c.id === colorId);
  const images = galleryImages(product, colorId);
  const oneSize = product.sizes.length === 0;
  const variant =
    oneSize || size ? findVariant(product, colorId, oneSize ? null : size) : undefined;
  const available = variant ? isVariantAvailable(product, variant) : false;
  const badges = getProductBadges(product);
  const label = !variant ? t("selectSize") : !available ? t("soldOut") : t("addToBag");

  return (
    <div className="nv-grid gap-y-8">
      <div className="col-span-full lg:col-span-7">
        <ProductGallery
          key={colorId}
          images={images}
          tint={color?.hex}
          productName={product.name}
        />
      </div>

      <div className="col-span-full lg:col-span-5 lg:ps-8">
        <div className="flex flex-col gap-7 lg:sticky lg:top-[calc(var(--nv-header-h)+1.5rem)]">
          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-4">
              <TechLabel index={product.code}>{tCategory(product.category)}</TechLabel>
              <WishlistButton
                productId={product.id}
                productName={product.name}
                colorId={colorId}
                className="-me-3 -mt-3"
              />
            </div>
            <h1 className="type-display-lg">{product.name}</h1>
            {product.subtitle ? <p className="text-muted-foreground">{product.subtitle}</p> : null}
            <Price
              price={effectivePrice(product, variant)}
              compareAt={product.compareAtPrice}
              size="lg"
            />
            {badges.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {badges.map((badge) => (
                  <ProductBadgeLabel key={badge.kind} badge={badge} />
                ))}
              </div>
            ) : null}
          </div>

          <VariantPicker
            product={product}
            colorId={colorId}
            size={size}
            onColorChange={changeColor}
            onSizeChange={setSize}
          />

          <div className="flex flex-col gap-3">
            {sizeGuide && !oneSize ? (
              <div>
                <SizeGuideDialog guide={sizeGuide} />
              </div>
            ) : null}
            {variant && available && variant.stock <= LOW_VARIANT_STOCK ? (
              <p className="type-label text-accent">
                {t("lowStockNote", { count: variant.stock })}
              </p>
            ) : null}
            <Button
              className="w-full"
              disabled={!variant || !available}
              onClick={() => {
                if (variant && add(product, variant)) openBag(true);
              }}
            >
              {label}
            </Button>
            {variant ? (
              <p className="type-micro text-subtle-foreground">
                {tPage("skuLabel")} <span dir="ltr">{variant.sku}</span>
              </p>
            ) : null}
          </div>

          {details}
        </div>
      </div>
    </div>
  );
}
