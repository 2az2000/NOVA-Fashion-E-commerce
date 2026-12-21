"use client";

import { useFormatter, useTranslations } from "next-intl";

import type { ProductColor } from "@/types/catalog";

const MAX_VISIBLE = 5;

/**
 * The card's colour dots (D-044): round, with the chosen colour's name set beside them. Choosing one
 * recolours the whole card (tint and photograph). Swatch colours are catalogue data, not tokens.
 */
export function CardSwatches({
  colors,
  selected,
  onSelect,
  productName,
}: {
  colors: ProductColor[];
  selected: string;
  onSelect: (id: string) => void;
  productName: string;
}) {
  const t = useTranslations("Product");
  const format = useFormatter();
  const visible = colors.slice(0, MAX_VISIBLE);
  const hidden = colors.length - visible.length;
  const current = colors.find((color) => color.id === selected);

  return (
    <ul className="pc-colours" aria-label={t("colorsLabel", { name: productName })}>
      {current ? (
        <li aria-hidden="true" className="pc-colour-name">
          {current.name}
        </li>
      ) : null}
      {visible.map((color) => (
        <li key={color.id}>
          <button
            type="button"
            className="pc-dot"
            style={{ "--c": color.hex } as React.CSSProperties}
            aria-pressed={color.id === selected}
            aria-label={t("colorLabel", { color: color.name })}
            title={color.name}
            onClick={() => onSelect(color.id)}
          />
        </li>
      ))}
      {hidden > 0 ? (
        <li className="pc-colour-name">
          <span aria-hidden="true">{t("moreColors", { count: format.number(hidden) })}</span>
          <span className="sr-only">{t("moreColorsLabel", { count: hidden })}</span>
        </li>
      ) : null}
    </ul>
  );
}
