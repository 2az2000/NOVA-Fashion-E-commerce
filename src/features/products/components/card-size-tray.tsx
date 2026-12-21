"use client";

import { CheckIcon, XIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { useCartStore } from "@/features/cart/store/cart-store";
import { findVariant, sizeOptions } from "@/features/catalog/lib/availability";
import type { Product, ProductVariant } from "@/types/catalog";

const CONFIRMATION_MS = 1500;

/**
 * The glass size tray over the bottom of a card's photograph (D-044). Choose a size, then "Add to
 * bag · M": a size is always chosen on purpose, never guessed. A one-size piece has its only size
 * preselected. Sold-out sizes are disabled and the cart re-checks stock on add.
 *
 * Pointer devices raise the tray on hover or focus (CSS); touch opens it from the "+" (`open`).
 * Mount it with `key={colorId}`: a different colour is a different set of variants.
 */
export function CardSizeTray({
  product,
  colorId,
  oneSizeVariant,
  onClose,
}: {
  product: Product;
  colorId: string;
  /** The only variant of a one-size piece in this colour, when it can be bought. */
  oneSizeVariant: ProductVariant | null;
  onClose: () => void;
}) {
  const t = useTranslations("Product");
  const format = useFormatter();
  const add = useCartStore((state) => state.add);
  const [size, setSize] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [nudge, setNudge] = useState(false);

  useEffect(() => {
    if (!done) return;
    const timer = window.setTimeout(() => {
      setDone(false);
      setSize(null);
      onClose();
    }, CONFIRMATION_MS);
    return () => window.clearTimeout(timer);
  }, [done, onClose]);

  const oneSize = product.sizes.length === 0;
  const options = sizeOptions(product, colorId);
  const variant = oneSize
    ? oneSizeVariant
    : size
      ? (findVariant(product, colorId, size) ?? null)
      : null;
  const soldOut = oneSize ? !oneSizeVariant : options.every((option) => !option.available);
  const display = (value: string) => (/^\d+$/.test(value) ? format.number(Number(value)) : value);

  const onAdd = () => {
    if (!variant) {
      setNudge(false);
      // Restart the animation when it is triggered twice in a row.
      requestAnimationFrame(() => setNudge(true));
      return;
    }
    if (add(product, variant)) setDone(true);
  };

  const label = soldOut
    ? t("soldOut")
    : done
      ? t("added")
      : !variant
        ? t("selectSize")
        : oneSize
          ? t("addToBag")
          : t("addToBagSize", { size: display(variant.size ?? "") });

  return (
    <div
      role="group"
      aria-label={t("chooseSize", { name: product.name })}
      data-card-tray
      className="pc-tray"
    >
      <div className="pc-tray-head">
        <span aria-hidden="true">{oneSize ? t("oneSize") : t("size")}</span>
        <button
          type="button"
          aria-label={t("closeSizes")}
          onClick={onClose}
          className="pc-tray-close"
        >
          <XIcon aria-hidden="true" />
        </button>
      </div>

      {oneSize ? null : (
        <ul
          className="pc-sizes"
          aria-label={t("size")}
          data-nudge={nudge ? "true" : undefined}
          onAnimationEnd={() => setNudge(false)}
        >
          {options.map(({ size: option, available }) => (
            <li key={option}>
              <button
                type="button"
                className="pc-size"
                disabled={!available}
                aria-pressed={size === option}
                aria-label={available ? undefined : t("sizeSoldOut", { size: option })}
                onClick={() => setSize(option)}
              >
                {display(option)}
              </button>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        className="pc-add"
        disabled={soldOut}
        data-empty={!variant && !soldOut ? "true" : undefined}
        data-done={done ? "true" : undefined}
        onClick={onAdd}
      >
        {done ? <CheckIcon aria-hidden="true" /> : null}
        <span>{label}</span>
      </button>
    </div>
  );
}
