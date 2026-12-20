import { getFormatter, getTranslations } from "next-intl/server";
import type * as React from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { Locale } from "@/config/i18n";
import type { CatalogFacets } from "@/features/catalog/lib/filter";
import { type CatalogQuery, toggleFacet } from "@/features/catalog/lib/query";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const PRICE_PRESETS: { min?: number; max?: number }[] = [
  { max: 100 },
  { min: 100, max: 250 },
  { min: 250, max: 400 },
  { min: 400 },
];

/**
 * Facets as real links (FR-3): filters work without JS, are shareable and are crawlable-safe
 * through the canonical on each page. `aria-current` marks applied values; empty values are inert.
 */
export async function FilterPanel({
  locale,
  query,
  facets,
  hrefFor,
  hide,
  compact = false,
}: {
  locale: Locale;
  query: CatalogQuery;
  facets: CatalogFacets;
  hrefFor: (next: CatalogQuery) => string;
  hide: { categories: boolean; collections: boolean };
  /** Panel in a drawer: open only the sections in use, plus size and colour. */
  compact?: boolean;
}) {
  const t = await getTranslations({ locale, namespace: "Catalog.filters" });
  const tCategory = await getTranslations({ locale, namespace: "Categories" });
  const format = await getFormatter({ locale });
  const money = (value: number) =>
    format.number(value, { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  const priceLabel = (preset: { min?: number; max?: number }) =>
    preset.min !== undefined && preset.max !== undefined
      ? t("priceRange", { min: money(preset.min), max: money(preset.max) })
      : preset.max !== undefined
        ? t("priceUnder", { amount: money(preset.max) })
        : t("priceOver", { amount: money(preset.min ?? 0) });

  const sections = ["size", "color", "price", "availability"];
  if (!hide.categories) sections.unshift("category");
  if (!hide.collections) sections.push("collection");

  const inUse: Record<string, boolean> = {
    category: query.categories.length > 0,
    size: query.sizes.length > 0,
    color: query.colors.length > 0,
    price: query.minPrice !== undefined || query.maxPrice !== undefined,
    availability: query.inStock,
    collection: query.collections.length > 0,
  };
  const open = compact
    ? sections.filter((name) => inUse[name] || name === "size" || name === "color")
    : sections;

  return (
    <Accordion type="multiple" defaultValue={open}>
      {hide.categories ? null : (
        <AccordionItem value="category">
          <AccordionTrigger>{t("category")}</AccordionTrigger>
          <AccordionContent>
            <FacetList>
              {facets.categories.map((facet) => (
                <FacetOption
                  key={facet.value}
                  href={hrefFor(toggleFacet(query, "categories", facet.value))}
                  active={query.categories.includes(facet.value)}
                  count={format.number(facet.count)}
                  empty={facet.count === 0}
                >
                  {tCategory(facet.value)}
                </FacetOption>
              ))}
            </FacetList>
          </AccordionContent>
        </AccordionItem>
      )}

      {facets.sizes.length > 0 ? (
        <AccordionItem value="size">
          <AccordionTrigger>{t("size")}</AccordionTrigger>
          <AccordionContent>
            <ul className="flex flex-wrap gap-2" role="list">
              {facets.sizes.map((facet) => {
                const active = query.sizes.includes(facet.value);
                const inert = facet.count === 0 && !active;
                const className = cn(
                  "inline-flex h-11 min-w-11 items-center justify-center border px-2 type-label transition-colors",
                  active ? "border-accent text-foreground" : "border-border-strong",
                  inert ? "text-subtle-foreground line-through" : "hover:border-foreground",
                );
                return (
                  <li key={facet.value}>
                    {inert ? (
                      <span dir="ltr" aria-disabled="true" className={className}>
                        {facet.value}
                      </span>
                    ) : (
                      <Link
                        dir="ltr"
                        href={hrefFor(toggleFacet(query, "sizes", facet.value))}
                        scroll={false}
                        aria-current={active ? "true" : undefined}
                        className={className}
                      >
                        {facet.value}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </AccordionContent>
        </AccordionItem>
      ) : null}

      <AccordionItem value="color">
        <AccordionTrigger>{t("color")}</AccordionTrigger>
        <AccordionContent>
          <FacetList>
            {facets.colors.map((facet) => (
              <FacetOption
                key={facet.value}
                href={hrefFor(toggleFacet(query, "colors", facet.value))}
                active={query.colors.includes(facet.value)}
                count={format.number(facet.count)}
                empty={facet.count === 0}
                swatch={facet.hex}
              >
                {facet.name}
              </FacetOption>
            ))}
          </FacetList>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="price">
        <AccordionTrigger>{t("price")}</AccordionTrigger>
        <AccordionContent>
          <FacetList>
            {PRICE_PRESETS.map((preset) => {
              const active = query.minPrice === preset.min && query.maxPrice === preset.max;
              return (
                <FacetOption
                  key={`${preset.min}-${preset.max}`}
                  href={hrefFor({
                    ...query,
                    minPrice: active ? undefined : preset.min,
                    maxPrice: active ? undefined : preset.max,
                    page: 1,
                  })}
                  active={active}
                >
                  {priceLabel(preset)}
                </FacetOption>
              );
            })}
          </FacetList>
        </AccordionContent>
      </AccordionItem>

      {hide.collections ? null : (
        <AccordionItem value="collection">
          <AccordionTrigger>{t("collection")}</AccordionTrigger>
          <AccordionContent>
            <FacetList>
              {facets.collections.map((facet) => (
                <FacetOption
                  key={facet.value}
                  href={hrefFor(toggleFacet(query, "collections", facet.value))}
                  active={query.collections.includes(facet.value)}
                  count={format.number(facet.count)}
                  empty={facet.count === 0}
                >
                  {facet.name}
                </FacetOption>
              ))}
            </FacetList>
          </AccordionContent>
        </AccordionItem>
      )}

      <AccordionItem value="availability">
        <AccordionTrigger>{t("availability")}</AccordionTrigger>
        <AccordionContent>
          <FacetList>
            <FacetOption
              href={hrefFor({ ...query, inStock: !query.inStock, page: 1 })}
              active={query.inStock}
              count={format.number(facets.inStock)}
            >
              {t("inStock")}
            </FacetOption>
          </FacetList>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

function FacetList({ children }: { children: React.ReactNode }) {
  return (
    <ul className="flex flex-col" role="list">
      {children}
    </ul>
  );
}

function FacetOption({
  href,
  active,
  count,
  empty = false,
  swatch,
  children,
}: {
  href: string;
  active: boolean;
  count?: string;
  empty?: boolean;
  swatch?: string;
  children: React.ReactNode;
}) {
  const inert = empty && !active;
  const body = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex size-4 shrink-0 items-center justify-center border",
          active ? "border-foreground" : "border-border-strong",
        )}
      >
        {active ? <span className="size-2 bg-foreground" /> : null}
      </span>
      {swatch ? (
        <span aria-hidden="true" className="size-3 shrink-0" style={{ backgroundColor: swatch }} />
      ) : null}
      <span className="min-w-0 flex-1 type-label">{children}</span>
      {count ? <span className="type-micro text-subtle-foreground">{count}</span> : null}
    </>
  );
  const className = cn("flex min-h-11 items-center gap-3", inert && "text-subtle-foreground");
  return (
    <li>
      {inert ? (
        <span aria-disabled="true" className={className}>
          {body}
        </span>
      ) : (
        <Link
          href={href}
          scroll={false}
          aria-current={active ? "true" : undefined}
          className={cn(className, "transition-colors hover:text-accent")}
        >
          {body}
        </Link>
      )}
    </li>
  );
}
