"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { FrameCorners } from "@/components/shared/frame-corners";
import { MediaImage } from "@/components/shared/media-image";
import { Price } from "@/components/shared/price";
import { TechLabel } from "@/components/shared/tech-label";
import { Button, ButtonArrow, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useCartStore } from "@/features/cart/store/cart-store";
import {
  defaultColorId,
  effectivePrice,
  findVariant,
  isVariantAvailable,
} from "@/features/catalog/lib/availability";
import { galleryImages } from "@/features/catalog/lib/gallery";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/catalog";

import { usePreviewStore } from "../store/preview-store";
import { VariantPicker } from "./variant-picker";

/** Shows "only N left" at or below this per-variant stock. */
const LOW_VARIANT_STOCK = 3;

/** Quick view (FR-3). One instance per page; opened through the preview store. */
export function ProductPreviewDialog({ products }: { products: Product[] }) {
  const t = useTranslations("Product");
  const slug = usePreviewStore((state) => state.slug);
  const initialColor = usePreviewStore((state) => state.colorId);
  const close = usePreviewStore((state) => state.close);
  const product = products.find((p) => p.slug === slug) ?? null;

  return (
    <Dialog open={product !== null} onOpenChange={(open) => (open ? undefined : close())}>
      <DialogContent
        className="max-w-5xl"
        closeLabel={t("closePreview")}
        onCloseAutoFocus={(event) => {
          // No Radix trigger (opened from hero, cards, lookbook): return focus manually (D2).
          const opener = usePreviewStore.getState().opener;
          if (opener?.isConnected) {
            event.preventDefault();
            opener.focus();
          }
        }}
      >
        {product ? (
          // Keyed so selections reset when a different product opens.
          <PreviewBody
            key={`${product.slug}:${initialColor}`}
            product={product}
            initialColor={initialColor}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function PreviewBody({ product, initialColor }: { product: Product; initialColor: string | null }) {
  const t = useTranslations("Product");
  const tCategory = useTranslations("Categories");
  const tMedia = useTranslations("Media");
  const add = useCartStore((state) => state.add);
  const openBag = useCartStore((state) => state.setOpen);
  const close = usePreviewStore((state) => state.close);

  const [colorId, setColorId] = useState(
    () => defaultColorId(product, initialColor ?? undefined) ?? "",
  );
  const [size, setSize] = useState<string | null>(null);
  const [imageIndex, setImageIndex] = useState(0);
  const [added, setAdded] = useState(false);

  const color = product.colors.find((c) => c.id === colorId);
  const gallery = galleryImages(product, colorId).filter((image) => image.type !== "editorial");
  const image = gallery[imageIndex] ?? gallery[0];
  const oneSize = product.sizes.length === 0;
  const variant =
    oneSize || size ? findVariant(product, colorId, oneSize ? null : size) : undefined;
  const available = variant ? isVariantAvailable(product, variant) : false;
  const price = effectivePrice(product, variant);

  const label = !variant ? t("selectSize") : !available ? t("soldOut") : t("addToBag");

  return (
    <div className="grid md:grid-cols-2">
      <div className="group/frame relative aspect-[4/5] bg-panel md:aspect-auto md:min-h-[36rem]">
        {image ? (
          <MediaImage
            image={image}
            tint={color?.hex}
            sizes="(min-width: 768px) 512px, 100vw"
            quality={90}
          />
        ) : null}
        <FrameCorners className="m-4" />
        {gallery.length > 1 ? (
          <div
            className="absolute inset-x-0 top-0 z-10 flex flex-wrap gap-1 p-4"
            role="group"
            aria-label={t("views")}
          >
            {gallery.map((item, i) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={i === imageIndex}
                onClick={() => setImageIndex(i)}
                className={cn(
                  "h-9 border bg-background/60 px-3 type-label transition-colors",
                  i === imageIndex
                    ? "border-accent text-foreground"
                    : "border-border-strong text-muted-foreground hover:text-foreground",
                )}
              >
                {tMedia(`views.${item.type}`)}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-8 p-6 md:p-10">
        <div className="space-y-4 pe-10">
          <TechLabel index={product.code}>{tCategory(product.category)}</TechLabel>
          <DialogTitle className="type-display-lg">{product.name}</DialogTitle>
          <Price price={price} compareAt={product.compareAtPrice} size="lg" />
          <DialogDescription>{product.description}</DialogDescription>
        </div>

        <VariantPicker
          product={product}
          colorId={colorId}
          size={size}
          onColorChange={(id) => {
            setColorId(id);
            setImageIndex(0);
            setAdded(false);
          }}
          onSizeChange={(next) => {
            setSize(next);
            setAdded(false);
          }}
        />

        <div className="mt-auto flex flex-col gap-3">
          {variant && available && variant.stock <= LOW_VARIANT_STOCK ? (
            <p className="type-label text-accent">{t("lowStockNote", { count: variant.stock })}</p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button
              className="flex-1"
              disabled={!variant || !available}
              onClick={() => {
                if (variant) setAdded(add(product, variant));
              }}
            >
              {label}
            </Button>
            {added ? (
              <Button
                variant="outline"
                onClick={() => {
                  close();
                  openBag(true);
                }}
              >
                {t("viewBag")} <ButtonArrow />
              </Button>
            ) : null}
          </div>
          <p className="min-h-4 type-label text-accent" role="status">
            {added ? t("addedToBag") : ""}
          </p>
          <Link
            href={{ pathname: `/product/${product.slug}`, query: { color: colorId } }}
            onClick={close}
            className={cn(buttonVariants({ variant: "link", size: "inline" }), "self-start")}
          >
            {t("viewDetails")} <ButtonArrow />
          </Link>
        </div>
      </div>
    </div>
  );
}
