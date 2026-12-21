import { XIcon } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import type { Locale } from "@/config/i18n";
import type { CatalogFacets } from "@/features/catalog/lib/filter";
import { type CatalogQuery, toggleFacet } from "@/features/catalog/lib/query";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export interface ActiveChip {
  key: string;
  label: string;
  href: string;
  /** Swatch hex for colour chips (catalogue data). */
  swatch?: string;
}

/** The filters currently on, as removable chips: each one is a link that drops just that value. */
export async function getActiveChips({
  locale,
  query,
  facets,
  hrefFor,
  scope,
}: {
  locale: Locale;
  query: CatalogQuery;
  facets: CatalogFacets;
  hrefFor: (next: CatalogQuery) => string;
  scope: { category?: unknown; collection?: unknown };
}): Promise<ActiveChip[]> {
  const t = await getTranslations({ locale, namespace: "Catalog.filters" });
  const tCategory = await getTranslations({ locale, namespace: "Categories" });
  const format = await getFormatter({ locale });
  const money = (value: number) =>
    format.number(value, { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  const chips: ActiveChip[] = [
    ...(scope.category
      ? []
      : query.categories.map((value) => ({
          key: `category-${value}`,
          label: tCategory(value),
          href: hrefFor(toggleFacet(query, "categories", value)),
        }))),
    ...query.sizes.map((value) => ({
      key: `size-${value}`,
      label: value,
      href: hrefFor(toggleFacet(query, "sizes", value)),
    })),
    ...query.colors.map((value) => {
      const color = facets.colors.find((candidate) => candidate.value === value);
      return {
        key: `color-${value}`,
        label: color?.name ?? value,
        href: hrefFor(toggleFacet(query, "colors", value)),
        swatch: color?.hex,
      };
    }),
    ...(scope.collection
      ? []
      : query.collections.map((value) => ({
          key: `collection-${value}`,
          label: facets.collections.find((c) => c.value === value)?.name ?? value,
          href: hrefFor(toggleFacet(query, "collections", value)),
        }))),
  ];

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    chips.push({
      key: "price",
      label:
        query.minPrice !== undefined && query.maxPrice !== undefined
          ? t("priceRange", { min: money(query.minPrice), max: money(query.maxPrice) })
          : query.maxPrice !== undefined
            ? t("priceUnder", { amount: money(query.maxPrice) })
            : t("priceOver", { amount: money(query.minPrice ?? 0) }),
      href: hrefFor({ ...query, minPrice: undefined, maxPrice: undefined, page: 1 }),
    });
  }
  if (query.inStock) {
    chips.push({
      key: "stock",
      label: t("inStock"),
      href: hrefFor({ ...query, inStock: false, page: 1 }),
    });
  }
  return chips;
}

/** One removable chip per active filter; the chips pop in as they are added. */
export async function FilterChips({
  locale,
  chips,
  className,
}: {
  locale: Locale;
  chips: ActiveChip[];
  className?: string;
}) {
  if (chips.length === 0) return null;
  const t = await getTranslations({ locale, namespace: "Catalog.filters" });
  return (
    <ul className={cn("sf-chips", className)} role="list" aria-label={t("active")}>
      {chips.map((chip) => (
        <li key={chip.key} className="sf-chip-item">
          <Link
            href={chip.href}
            scroll={false}
            aria-label={t("remove", { label: chip.label })}
            className="sf-chip"
          >
            {chip.swatch ? (
              <span
                aria-hidden="true"
                className="sf-chip-dot"
                style={{ backgroundColor: chip.swatch }}
              />
            ) : null}
            <span className="sf-chip-label">{chip.label}</span>
            <span aria-hidden="true" className="sf-chip-x">
              <XIcon strokeWidth={2} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
