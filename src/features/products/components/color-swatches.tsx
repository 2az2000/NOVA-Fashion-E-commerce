"use client";

import { cn } from "@/lib/utils";
import type { ColorwayId, ProductColor } from "@/types/commerce";

/** Toggle-button swatches (24px targets, 16px chips). Selected = cyan outline + aria-pressed. */
export function ColorSwatches({
  colors,
  selected,
  onSelect,
  productName,
  className,
}: {
  colors: ProductColor[];
  selected: ColorwayId;
  onSelect: (id: ColorwayId) => void;
  productName: string;
  className?: string;
}) {
  return (
    <ul
      className={cn("relative z-20 flex items-center gap-1", className)}
      aria-label={`${productName} colours`}
    >
      {colors.map((color) => {
        const active = color.id === selected;
        return (
          <li key={color.id}>
            <button
              type="button"
              aria-pressed={active}
              aria-label={`Colour: ${color.name}`}
              title={color.name}
              onClick={() => onSelect(color.id)}
              className="group/swatch inline-flex size-7 items-center justify-center"
            >
              <span
                className={cn(
                  "size-4 outline outline-1 outline-offset-2 transition-[outline-color] duration-150",
                  active
                    ? "outline-accent"
                    : "outline-border-strong group-hover/swatch:outline-foreground",
                )}
                // Swatch colour is catalogue data, not a design token.
                style={{ backgroundColor: color.swatchHex }}
              />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
