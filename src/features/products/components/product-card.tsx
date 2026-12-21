"use client";

import { MaximizeIcon, PlusIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";

import { Badge } from "@/components/shared/badge";
import { MediaImage } from "@/components/shared/media-image";
import { getIntlLocale } from "@/config/i18n";
import {
  defaultColorId,
  getProductAvailability,
  getQuickAddVariant,
} from "@/features/catalog/lib/availability";
import { getProductBadges, type ProductBadge } from "@/features/catalog/lib/badges";
import { cardImages } from "@/features/catalog/lib/gallery";
import { toneCss } from "@/features/catalog/lib/tone";
import { WishlistButton } from "@/features/wishlist/components/wishlist-button";
import { Link } from "@/i18n/navigation";
import { formatMoney } from "@/lib/format";
import type { Product } from "@/types/catalog";

import { attachCardTilt } from "../lib/card-tilt";
import { usePreviewStore } from "../store/preview-store";
import { CardSizeTray } from "./card-size-tray";
import { CardSwatches } from "./card-swatches";

export const CARD_SIZES = "(min-width: 1024px) 23vw, (min-width: 768px) 30vw, 50vw";

/** How long the outgoing photograph fades before the new colour's photograph appears. */
const SWAP_MS = 170;

/**
 * Commerce product card (DESIGN.md §9, D-044): a rounded tile tinted by the colour on show, tilting
 * toward the pointer in real CSS 3D (`card-tilt.ts`). The photograph and the name are separate links
 * to the product page; the heart, quick view, colour dots and size tray (`CardSizeTray`) are controls
 * floating in front. Hover shows the second photograph and the tray; touch opens the tray from "+".
 * Choosing another colour recolours the tile and swaps the photograph.
 */
export function ProductCard({ product, sizes = CARD_SIZES }: { product: Product; sizes?: string }) {
  const t = useTranslations("Product");
  const tCategories = useTranslations("Categories");
  const openPreview = usePreviewStore((state) => state.open);
  const cardRef = useRef<HTMLElement>(null);
  const swapTimer = useRef<number | undefined>(undefined);
  const [colorId, setColorId] = useState(() => defaultColorId(product) ?? "");
  // The photograph lags the colour by one short fade, so the swap reads as a change of print.
  const [shownId, setShownId] = useState(colorId);
  const [swapping, setSwapping] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const element = cardRef.current;
    return element ? attachCardTilt(element) : undefined;
  }, []);
  useEffect(() => () => window.clearTimeout(swapTimer.current), []);

  const closeTray = useCallback(() => setOpen(false), []);
  const chooseColor = (id: string) => {
    if (id === colorId) return;
    setColorId(id);
    setSwapping(true);
    window.clearTimeout(swapTimer.current);
    swapTimer.current = window.setTimeout(() => {
      setShownId(id);
      setSwapping(false);
    }, SWAP_MS);
  };

  const color = product.colors.find((c) => c.id === colorId) ?? product.colors[0];
  const { primary, secondary } = cardImages(product, shownId);
  const badges = getProductBadges(product);
  const soldOut = getProductAvailability(product) === "sold_out";
  const href = {
    pathname: `/product/${product.slug}`,
    query: colorId && colorId !== product.colors[0]?.id ? { color: colorId } : {},
  };

  return (
    <article
      ref={cardRef}
      className="pc"
      data-open={open ? "true" : undefined}
      data-sold-out={soldOut ? "true" : undefined}
      style={color ? ({ "--tone": toneCss(color.hex) } as React.CSSProperties) : undefined}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <div className="pc-tilt">
        <div className="pc-media">
          {badges.length > 0 ? (
            <ul className="pc-stickers">
              {badges.map((badge) => (
                <li key={badge.kind}>
                  <ProductSticker badge={badge} />
                </li>
              ))}
            </ul>
          ) : null}

          <div className="pc-ctl">
            <WishlistButton
              variant="card"
              productId={product.id}
              productName={product.name}
              colorId={colorId}
            />
            <button
              type="button"
              className="pc-round pc-quickview"
              aria-label={t("quickViewLabel", { name: product.name })}
              onClick={() => openPreview(product.slug, colorId)}
            >
              <MaximizeIcon aria-hidden="true" />
            </button>
          </div>

          <div className="pc-stage" data-swap={swapping ? "true" : undefined}>
            <Link href={href} tabIndex={-1} aria-hidden="true" className="pc-photo">
              <div className="pc-img pc-img-a">
                {primary ? <MediaImage image={{ ...primary, alt: "" }} sizes={sizes} /> : null}
              </div>
              {secondary ? (
                <div className="pc-img pc-img-b">
                  <MediaImage image={{ ...secondary, alt: "" }} sizes={sizes} />
                </div>
              ) : null}
            </Link>
            <span aria-hidden="true" className="pc-glare" />
            {secondary ? (
              <span aria-hidden="true" className="pc-pager">
                <i />
                <i />
              </span>
            ) : null}
          </div>

          {soldOut ? null : (
            <>
              <button
                type="button"
                className="pc-plus"
                aria-label={t("chooseSize", { name: product.name })}
                onClick={() => setOpen(true)}
              >
                <PlusIcon aria-hidden="true" />
              </button>
              <CardSizeTray
                key={colorId}
                product={product}
                colorId={colorId}
                oneSizeVariant={getQuickAddVariant(product, colorId)}
                onClose={closeTray}
              />
            </>
          )}
        </div>

        <div className="pc-cap">
          <p className="pc-cat">{tCategories(product.category)}</p>
          <h3 className="pc-title">
            <Link href={href} className="pc-name">
              {product.name}
            </Link>
          </h3>
          <div className="pc-row">
            <CardPrice product={product} />
            {product.colors.length > 1 ? (
              <CardSwatches
                colors={product.colors}
                selected={colorId}
                onSelect={chooseColor}
                productName={product.name}
              />
            ) : color ? (
              <p className="pc-colour-name">{color.name}</p>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}

function CardPrice({ product }: { product: Product }) {
  const t = useTranslations("Price");
  const intl = getIntlLocale(useLocale());
  const price = product.price;
  const compareAt = product.compareAtPrice;
  const discounted =
    compareAt !== undefined &&
    compareAt.currency === price.currency &&
    compareAt.amountMinor > price.amountMinor;
  return (
    <p className="pc-price" data-sale={discounted ? "true" : undefined}>
      {discounted ? <span className="sr-only">{t("now")} </span> : null}
      <span data-price>{formatMoney(price, intl)}</span>
      {discounted ? (
        <>
          <span className="sr-only"> {t("was")} </span>
          <s>{formatMoney(compareAt, intl)}</s>
        </>
      ) : null}
    </p>
  );
}

function ProductSticker({ badge }: { badge: ProductBadge }) {
  const t = useTranslations("Badges");
  if (badge.kind === "sale") {
    return (
      <span className="pc-sticker" data-kind="sale">
        <span aria-hidden="true" dir="ltr">
          {t("saleShort", { percent: badge.percent })}
        </span>
        <span className="sr-only">{t("sale", { percent: badge.percent })}</span>
      </span>
    );
  }
  return (
    <span className="pc-sticker" data-kind={badge.kind}>
      {t(badge.kind)}
    </span>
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
