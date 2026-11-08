"use client";

import { useId } from "react";
import { useTranslations } from "next-intl";

import { isColorAvailable, sizeOptions } from "@/features/catalog/lib/availability";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/catalog";

/**
 * Colour chips + size squares (DESIGN.md §9 "Variant picker"). Native radios: arrow keys work,
 * labels are real. Unavailable options are line-through + aria-disabled but stay selectable and
 * focusable, so users learn *why* (the add button then reads "Sold out").
 */
export function VariantPicker({
  product,
  colorId,
  size,
  onColorChange,
  onSizeChange,
}: {
  product: Product;
  colorId: string;
  size: string | null;
  onColorChange: (colorId: string) => void;
  onSizeChange: (size: string) => void;
}) {
  const t = useTranslations("Product");
  const id = useId();
  const color = product.colors.find((c) => c.id === colorId);

  return (
    <div className="flex flex-col gap-6">
      <fieldset>
        <legend className="mb-3 type-label text-muted-foreground">
          {t("colour")} — <span className="text-foreground">{color?.name}</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {product.colors.map((c) => {
            const available = isColorAvailable(product, c.id);
            return (
              <label key={c.id} className="group/opt relative cursor-pointer">
                <input
                  type="radio"
                  name={`${id}-color`}
                  value={c.id}
                  checked={c.id === colorId}
                  aria-disabled={!available || undefined}
                  onChange={() => onColorChange(c.id)}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "inline-flex h-11 items-center gap-2 border border-border-strong px-3 type-label transition-colors",
                    "group-hover/opt:border-foreground peer-checked:border-accent",
                    "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
                    !available && "text-muted-foreground line-through",
                  )}
                >
                  <span aria-hidden="true" className="size-3" style={{ backgroundColor: c.hex }} />
                  {c.name}
                  {!available ? <span className="sr-only"> — {t("soldOut")}</span> : null}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {product.sizes.length > 0 ? (
        <fieldset>
          <legend className="mb-3 type-label text-muted-foreground">
            {t("size")}
            {size ? (
              <>
                {" "}
                — <span className="text-foreground">{size}</span>
              </>
            ) : null}
          </legend>
          <div className="flex flex-wrap gap-2">
            {sizeOptions(product, colorId).map((option) => (
              <label key={option.size} className="relative cursor-pointer">
                <input
                  type="radio"
                  name={`${id}-size`}
                  value={option.size}
                  checked={option.size === size}
                  aria-disabled={!option.available || undefined}
                  onChange={() => onSizeChange(option.size)}
                  className="peer sr-only"
                />
                <span
                  dir="ltr"
                  className={cn(
                    "inline-flex h-11 min-w-11 items-center justify-center border border-border-strong px-2 type-label transition-colors",
                    "peer-checked:border-accent peer-checked:text-foreground hover:border-foreground",
                    "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
                    option.available ? "text-foreground" : "text-subtle-foreground line-through",
                  )}
                >
                  {option.size}
                </span>
                {!option.available ? (
                  <span className="sr-only">{t("sizeSoldOut", { size: option.size })}</span>
                ) : null}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
    </div>
  );
}
