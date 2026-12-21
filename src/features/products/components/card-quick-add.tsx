"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { useCartStore } from "@/features/cart/store/cart-store";
import { findVariant, sizeOptions } from "@/features/catalog/lib/availability";
import { cn } from "@/lib/utils";
import type { Product, ProductVariant } from "@/types/catalog";

import { usePreviewStore } from "../store/preview-store";

const CONFIRMATION_MS = 2200;

/**
 * The size strip that rises over the bottom of a card's photograph on pointer devices: choose a size
 * and it goes straight to the bag. A one-size piece gets a single Add button; a piece whose choice is
 * not decided here is never added blindly. Sold-out sizes are disabled, and the cart re-checks stock.
 * Mount it with `key={colorId}`: a different colour is a different set of variants, so its confirmation
 * starts again. Touch keeps the card as a link (the corner Add for one-size pieces stays in `ProductCard`).
 */
export function CardQuickAdd({
  product,
  colorId,
  colorName,
  oneSizeVariant,
  yourSize,
}: {
  product: Product;
  colorId: string;
  colorName: string;
  /** The only variant of a one-size piece in this colour, when it can be bought. */
  oneSizeVariant: ProductVariant | null;
  /** The visitor's saved size for this piece, offered first. */
  yourSize: string | null;
}) {
  const t = useTranslations("Product");
  const add = useCartStore((state) => state.add);
  const openPreview = usePreviewStore((state) => state.open);
  const [done, setDone] = useState<string | null>(null);

  useEffect(() => {
    if (done === null) return;
    const timer = window.setTimeout(() => setDone(null), CONFIRMATION_MS);
    return () => window.clearTimeout(timer);
  }, [done]);

  const oneSize = product.sizes.length === 0;
  const choose = (variant: ProductVariant | undefined) => {
    if (variant && add(product, variant)) setDone(variant.size ?? variant.id);
  };

  return (
    <div
      className={cn(
        "absolute inset-x-0 bottom-0 z-20 hidden flex-col gap-2 bg-background/95 p-2.5 pt-2",
        "translate-y-2 opacity-0 transition-[transform,opacity] duration-300 ease-out-soft",
        "group-focus-within/card:translate-y-0 group-focus-within/card:opacity-100",
        "[@media(hover:hover)]:flex [@media(hover:hover)]:group-hover/card:translate-y-0",
        "[@media(hover:hover)]:group-hover/card:opacity-100",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="type-label text-muted-foreground" aria-hidden="true">
          {done !== null ? t("added") : t("addToBag")}
        </p>
        <button
          type="button"
          aria-label={t("quickViewLabel", { name: product.name })}
          onClick={() => openPreview(product.slug, colorId)}
          className="type-label underline underline-offset-4 outline-none hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {t("quickView")}
        </button>
      </div>

      {oneSize ? (
        <button
          type="button"
          disabled={!oneSizeVariant}
          aria-label={
            oneSizeVariant
              ? t("quickAddLabel", { name: product.name, color: colorName })
              : t("soldOut")
          }
          onClick={() => choose(oneSizeVariant ?? undefined)}
          className="h-9 border border-border-strong type-label transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:text-subtle-foreground disabled:line-through disabled:hover:bg-transparent disabled:hover:text-subtle-foreground"
        >
          {done !== null ? t("added") : oneSizeVariant ? t("quickAdd") : t("soldOut")}
        </button>
      ) : (
        <ul className="grid auto-cols-fr grid-flow-col gap-1" aria-label={t("size")}>
          {sizeOptions(product, colorId).map(({ size, available }) => (
            <li key={size}>
              <button
                type="button"
                disabled={!available}
                aria-label={
                  available
                    ? t("quickAddSizeLabel", { name: product.name, color: colorName, size })
                    : t("sizeSoldOut", { size })
                }
                onClick={() => choose(findVariant(product, colorId, size))}
                className={cn(
                  "h-9 w-full border type-label transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  done === size
                    ? "border-foreground bg-foreground text-background"
                    : size === yourSize
                      ? "border-accent text-foreground hover:bg-foreground hover:text-background"
                      : "border-border-strong hover:bg-foreground hover:text-background",
                  "disabled:border-border disabled:text-subtle-foreground disabled:line-through disabled:hover:bg-transparent disabled:hover:text-subtle-foreground",
                )}
              >
                {size}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
