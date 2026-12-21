"use client";

import { useFormatter, useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import type { ProductColor } from "@/types/catalog";

const MAX_VISIBLE = 5;

/**
 * Toggle-button swatches (28px targets, 16px chips), max five then "+N" (DESIGN.md §9).
 * Selected = accent outline + aria-pressed. Swatch colours are catalogue data, not tokens.
 */
export function ColorSwatches({
  colors,
  selected,
  onSelect,
  productName,
  className,
}: {
  colors: ProductColor[];
  selected: string;
  onSelect: (id: string) => void;
  productName: string;
  className?: string;
}) {
  const t = useTranslations("Product");
  const format = useFormatter();
  const visible = colors.slice(0, MAX_VISIBLE);
  const hidden = colors.length - visible.length;
  if (colors.length < 2) return null;

  return (
    <ul
      className={cn("relative z-20 flex items-center gap-1", className)}
      aria-label={t("colorsLabel", { name: productName })}
    >
      {visible.map((color) => {
        const active = color.id === selected;
        return (
          <li key={color.id}>
            <button
              type="button"
              aria-pressed={active}
              aria-label={t("colorLabel", { color: color.name })}
              title={color.name}
              onClick={() => onSelect(color.id)}
              className="group/swatch inline-flex size-7 items-center justify-center"
            >
              <span
                className={cn(
                  "size-4 rounded-full outline outline-offset-2 transition-[outline-color] duration-150",
                  active
                    ? "outline-accent"
                    : "outline-border-strong group-hover/swatch:outline-foreground",
                )}
                style={{ backgroundColor: color.hex }}
              />
            </button>
          </li>
        );
      })}
      {hidden > 0 ? (
        <li className="type-micro text-muted-foreground">
          <span aria-hidden="true">{t("moreColors", { count: format.number(hidden) })}</span>
          <span className="sr-only">{t("moreColorsLabel", { count: hidden })}</span>
        </li>
      ) : null}
    </ul>
  );
}
