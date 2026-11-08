import { useLocale, useTranslations } from "next-intl";

import { getIntlLocale } from "@/config/i18n";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Money } from "@/types/commerce";

export interface PriceProps {
  price: Money;
  /** Original price when discounted; ignored unless higher than `price`. */
  compareAt?: Money;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE = { sm: "type-label", md: "type-product", lg: "type-heading" } as const;

/**
 * Price (DESIGN.md §9): tabular, locale digits. A discount shows the compare-at price struck
 * through in muted text with sr-only "Was/Now" — never a red sale price (the Sale badge signals).
 */
export function Price({ price, compareAt, size = "md", className }: PriceProps) {
  const t = useTranslations("Price");
  const intl = getIntlLocale(useLocale());
  const discounted =
    compareAt !== undefined &&
    compareAt.currency === price.currency &&
    compareAt.amountMinor > price.amountMinor;

  return (
    <p
      className={cn(
        "inline-flex flex-wrap items-baseline gap-x-2",
        // Tabular digits align columns; at display sizes they just space Persian numerals apart.
        size !== "lg" && "tabular-nums",
        SIZE[size],
        className,
      )}
    >
      {discounted ? <span className="sr-only">{t("now")} </span> : null}
      <span>{formatMoney(price, intl)}</span>
      {discounted ? (
        <>
          <span className="sr-only"> {t("was")} </span>
          <s className="text-muted-foreground decoration-1">{formatMoney(compareAt, intl)}</s>
        </>
      ) : null}
    </p>
  );
}
