import { CheckIcon, ChevronDownIcon, XIcon } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import type * as React from "react";

import type { Locale } from "@/config/i18n";
import type { CatalogFacets } from "@/features/catalog/lib/filter";
import { activeFilterCount, type CatalogQuery, toggleFacet } from "@/features/catalog/lib/query";
import { toneCss } from "@/features/catalog/lib/tone";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import { type ActiveChip, FilterChips } from "./filter-chips";
import { PriceRange } from "./price-range";

const index = (i: number) => ({ "--i": i }) as React.CSSProperties;

/**
 * The filter tool (D-047): a status line with a prominent "Clear all", the filters that are on as
 * removable chips, then rounded groups that open and close (native details, so they work without
 * JavaScript). Every option is a real link (FR-3): filters work without JS, are shareable and are
 * crawlable-safe through the canonical on each page. `aria-current` marks applied values; options
 * with nothing behind them are inert. `variant="sheet"` drops the title (the sheet has its own).
 */
export async function FilterPanel({
  locale,
  query,
  facets,
  hrefFor,
  hide,
  chips,
  clearHref,
  basePath,
  variant = "rail",
}: {
  locale: Locale;
  query: CatalogQuery;
  facets: CatalogFacets;
  hrefFor: (next: CatalogQuery) => string;
  hide: { categories: boolean; collections: boolean };
  chips: ActiveChip[];
  clearHref: string;
  /** Locale-free path of the page, for the price form. */
  basePath: string;
  variant?: "rail" | "sheet";
}) {
  const t = await getTranslations({ locale, namespace: "Catalog.filters" });
  const tCategory = await getTranslations({ locale, namespace: "Categories" });
  const format = await getFormatter({ locale });
  const num = (n: number) => format.number(n);
  const active = activeFilterCount(query);
  const priceActive = query.minPrice !== undefined || query.maxPrice !== undefined;
  const priceBase = hrefFor({ ...query, minPrice: undefined, maxPrice: undefined, page: 1 });
  const hidden = Object.fromEntries(new URLSearchParams(priceBase.split("?")[1] ?? ""));
  const sizeMax = Math.max(1, ...facets.sizes.map((facet) => facet.count));

  return (
    <div className="sf-panel" data-variant={variant}>
      <div className="sf-top">
        {variant === "rail" ? (
          <h2 className="sf-top-title">
            {t("title")}
            {active > 0 ? (
              <span key={active} className="sf-top-count" aria-hidden="true">
                {format.number(active)}
              </span>
            ) : null}
          </h2>
        ) : null}
        <p className="sf-top-status" role="status">
          {active > 0 ? t("activeCount", { count: active }) : t("noneActive")}
        </p>
        {active > 0 ? (
          <Link href={clearHref} scroll={false} className="sf-clear">
            <XIcon aria-hidden="true" strokeWidth={2} />
            {t("clear")}
          </Link>
        ) : null}
      </div>

      <FilterChips locale={locale} chips={chips} className="sf-chips-rail" />

      <div className="sf-groups">
        {hide.categories ? null : (
          <Group
            title={t("category")}
            active={query.categories.length}
            groupActive={(count) => t("groupActive", { count })}
            format={num}
          >
            <OptionList>
              {facets.categories.map((facet, i) => (
                <Row
                  key={facet.value}
                  i={i}
                  href={hrefFor(toggleFacet(query, "categories", facet.value))}
                  active={query.categories.includes(facet.value)}
                  count={format.number(facet.count)}
                  empty={facet.count === 0}
                >
                  {tCategory(facet.value)}
                </Row>
              ))}
            </OptionList>
          </Group>
        )}

        {facets.sizes.length > 0 ? (
          <Group
            title={t("size")}
            active={query.sizes.length}
            groupActive={(count) => t("groupActive", { count })}
            format={num}
          >
            <ul className="sf-sizes" role="list" dir="ltr">
              {facets.sizes.map((facet, i) => {
                const on = query.sizes.includes(facet.value);
                const inert = facet.count === 0 && !on;
                const body = (
                  <>
                    <span className="sf-size-l">{facet.value}</span>
                    <span aria-hidden="true" className="sf-size-n">
                      {format.number(facet.count)}
                    </span>
                    <span
                      aria-hidden="true"
                      className="sf-size-bar"
                      style={{ "--r": facet.count / sizeMax } as React.CSSProperties}
                    />
                  </>
                );
                // Letter sizes and numeric (shoe) sizes each start their own row.
                const breaks =
                  /^\d/.test(facet.value) && i > 0 && !/^\d/.test(facets.sizes[i - 1]?.value ?? "");
                return (
                  <li
                    key={facet.value}
                    className="sf-opt"
                    style={index(i)}
                    data-break={breaks ? "true" : undefined}
                  >
                    {inert ? (
                      <span dir="ltr" aria-disabled="true" className="sf-size" data-inert="true">
                        {body}
                      </span>
                    ) : (
                      <Link
                        dir="ltr"
                        href={hrefFor(toggleFacet(query, "sizes", facet.value))}
                        scroll={false}
                        aria-current={on ? "true" : undefined}
                        className="sf-size"
                        data-on={on ? "true" : undefined}
                      >
                        {body}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </Group>
        ) : null}

        <Group
          title={t("color")}
          active={query.colors.length}
          groupActive={(count) => t("groupActive", { count })}
          format={num}
        >
          <ul className="sf-swatches" role="list">
            {facets.colors.map((facet, i) => {
              const on = query.colors.includes(facet.value);
              const inert = facet.count === 0 && !on;
              const body = (
                <>
                  <span
                    aria-hidden="true"
                    className="sf-dot"
                    style={{ backgroundColor: facet.hex }}
                  >
                    {on ? <CheckIcon strokeWidth={3} /> : null}
                  </span>
                  <span className="sf-sw-name">{facet.name}</span>
                  <span className="sf-sw-n">{format.number(facet.count)}</span>
                </>
              );
              const style = { ...index(i), "--tone": toneCss(facet.hex) } as React.CSSProperties;
              return (
                <li key={facet.value} className="sf-opt" style={style}>
                  {inert ? (
                    <span aria-disabled="true" className="sf-sw" data-inert="true">
                      {body}
                    </span>
                  ) : (
                    <Link
                      href={hrefFor(toggleFacet(query, "colors", facet.value))}
                      scroll={false}
                      aria-current={on ? "true" : undefined}
                      className="sf-sw"
                      data-on={on ? "true" : undefined}
                    >
                      {body}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </Group>

        {facets.price.buckets.length > 0 || priceActive ? (
          <Group
            title={t("price")}
            active={priceActive ? 1 : 0}
            groupActive={(count) => t("groupActive", { count })}
            format={num}
          >
            <PriceRange
              key={`${query.minPrice ?? ""}-${query.maxPrice ?? ""}-${facets.price.min}-${facets.price.max}`}
              scale={facets.price}
              value={{ min: query.minPrice, max: query.maxPrice }}
              baseHref={priceBase}
              action={`/${locale}${basePath}`}
              hidden={hidden}
            />
          </Group>
        ) : null}

        {hide.collections ? null : (
          <Group
            title={t("collection")}
            active={query.collections.length}
            groupActive={(count) => t("groupActive", { count })}
            format={num}
          >
            <OptionList>
              {facets.collections.map((facet, i) => (
                <Row
                  key={facet.value}
                  i={i}
                  href={hrefFor(toggleFacet(query, "collections", facet.value))}
                  active={query.collections.includes(facet.value)}
                  count={format.number(facet.count)}
                  empty={facet.count === 0}
                >
                  {facet.name}
                </Row>
              ))}
            </OptionList>
          </Group>
        )}

        <Group
          title={t("availability")}
          active={query.inStock ? 1 : 0}
          groupActive={(count) => t("groupActive", { count })}
          format={num}
        >
          <OptionList>
            <Row
              i={0}
              toggle
              href={hrefFor({ ...query, inStock: !query.inStock, page: 1 })}
              active={query.inStock}
              count={format.number(facets.inStock)}
            >
              {t("inStock")}
            </Row>
          </OptionList>
        </Group>
      </div>
    </div>
  );
}

/** A rounded, collapsible group. Native details: toggles without JS and keeps its state across filter changes. */
function Group({
  title,
  active,
  groupActive,
  format,
  children,
}: {
  title: string;
  active: number;
  groupActive: (count: string) => string;
  format: (n: number) => string;
  children: React.ReactNode;
}) {
  return (
    <details open className="sf-group">
      <summary className="sf-sum">
        <span className="sf-sum-title">{title}</span>
        {active > 0 ? (
          <span key={active} className="sf-sum-badge">
            <span aria-hidden="true">{format(active)}</span>
            <span className="sr-only">{groupActive(format(active))}</span>
          </span>
        ) : null}
        <span aria-hidden="true" className="sf-sum-icon">
          <ChevronDownIcon strokeWidth={2.25} />
        </span>
      </summary>
      <div className="sf-body">{children}</div>
    </details>
  );
}

function OptionList({ children }: { children: React.ReactNode }) {
  return (
    <ul className="sf-rows" role="list">
      {children}
    </ul>
  );
}

function Row({
  i,
  href,
  active,
  count,
  empty = false,
  toggle = false,
  children,
}: {
  i: number;
  href: string;
  active: boolean;
  count?: string;
  empty?: boolean;
  /** Draws a switch instead of a tick. */
  toggle?: boolean;
  children: React.ReactNode;
}) {
  const inert = empty && !active;
  const body = (
    <>
      <span aria-hidden="true" className={cn("sf-mark", toggle && "sf-mark-switch")}>
        {toggle ? <span className="sf-knob" /> : active ? <CheckIcon strokeWidth={3} /> : null}
      </span>
      <span className="sf-row-label">{children}</span>
      {count ? <span className="sf-row-n">{count}</span> : null}
    </>
  );
  return (
    <li className="sf-opt" style={index(i)}>
      {inert ? (
        <span aria-disabled="true" className="sf-row" data-inert="true">
          {body}
        </span>
      ) : (
        <Link
          href={href}
          scroll={false}
          aria-current={active ? "true" : undefined}
          className="sf-row"
          data-on={active ? "true" : undefined}
        >
          {body}
        </Link>
      )}
    </li>
  );
}
