import { getFormatter, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import type * as React from "react";

import { buttonVariants } from "@/components/ui/button";
import { type Locale } from "@/config/i18n";
import type { CatalogResult } from "@/features/catalog/lib/filter";
import {
  activeFilterCount,
  type CatalogQuery,
  emptyQuery,
  parseCatalogQuery,
  type SearchParamsInput,
  serializeCatalogQuery,
  sortOptions,
} from "@/features/catalog/lib/query";
import { ProductCard } from "@/features/products/components/product-card";
import { ProductPreviewDialog } from "@/features/products/components/product-preview-dialog";
import { Link } from "@/i18n/navigation";
import { getCategoryDoors, queryCatalog } from "@/services/catalog";
import type { ProductCategory } from "@/types/catalog";

import { CategoryDoors } from "./category-doors";
import { FilterChips, getActiveChips } from "./filter-chips";
import { FilterPanel } from "./filter-panel";
import { FilterSheet } from "./filter-sheet";
import { SortSelect } from "./sort-select";

export interface CatalogViewProps {
  locale: Locale;
  searchParams: Promise<SearchParamsInput>;
  /** Locale-free path of the page, e.g. `/shop/hoodies`. */
  basePath: string;
  scope?: { category?: ProductCategory; collection?: string };
  /** The shop's header strip of category doors (D-046); only `/shop` has it. */
  doors?: boolean;
}

/** Listing with URL-driven filters. The heading is static; results stream (FR-3). */
export function CatalogView(props: CatalogViewProps) {
  return (
    <Suspense fallback={<CatalogSkeleton locale={props.locale} doors={props.doors} />}>
      <CatalogResults {...props} />
    </Suspense>
  );
}

async function CatalogResults({ searchParams, ...props }: CatalogViewProps) {
  return <CatalogBody {...props} query={parseCatalogQuery(await searchParams)} />;
}

/** Already-parsed variant, used by the search page. */
export async function CatalogBody({
  locale,
  basePath,
  scope = {},
  query,
  doors = false,
}: Omit<CatalogViewProps, "searchParams"> & { query: CatalogQuery }) {
  const result = await queryCatalog(locale, query, scope);
  const t = await getTranslations({ locale, namespace: "Catalog" });

  const omit: (keyof CatalogQuery)[] = [
    ...(scope.category ? (["categories"] as const) : []),
    ...(scope.collection ? (["collections"] as const) : []),
  ];
  const hrefFor = (next: CatalogQuery) => `${basePath}${serializeCatalogQuery(next, omit)}`;
  const filterCount = activeFilterCount(query);
  const format = await getFormatter({ locale });
  const clearHref = hrefFor({ ...emptyQuery, q: query.q, sort: query.sort });
  const chips = await getActiveChips({ locale, query, facets: result.facets, hrefFor, scope });
  const doorData = doors && !scope.category ? await getCategoryDoors(locale) : [];
  const filtered = result.total !== result.universe;
  const share = result.universe > 0 ? result.total / result.universe : 0;
  const resultsLabel = t("results", { count: result.total });

  const panel = (variant: "rail" | "sheet") => (
    <FilterPanel
      locale={locale}
      query={query}
      facets={result.facets}
      hrefFor={hrefFor}
      hide={{ categories: Boolean(scope.category), collections: Boolean(scope.collection) }}
      chips={chips}
      clearHref={clearHref}
      basePath={basePath}
      variant={variant}
    />
  );

  const sorts = [
    ...(query.q
      ? [
          {
            value: "relevance",
            label: t("sort.relevance"),
            href: hrefFor({ ...query, sort: null, page: 1 }),
          },
        ]
      : []),
    ...sortOptions.map((value) => ({
      value,
      label: t(`sort.${value}`),
      href: hrefFor({ ...query, sort: value, page: 1 }),
    })),
  ];

  return (
    <div className="flex flex-col gap-8 lg:gap-10">
      {doorData.length > 0 ? (
        <CategoryDoors
          locale={locale}
          doors={doorData}
          query={query}
          facets={result.facets}
          hrefFor={hrefFor}
        />
      ) : null}

      <div className="nv-grid gap-y-8">
        <aside
          className="col-span-full hidden lg:col-span-3 lg:block"
          aria-label={t("filters.title")}
        >
          <div className="sf-rail" data-lenis-prevent>
            {panel("rail")}
          </div>
        </aside>

        <div className="col-span-full flex flex-col gap-5 lg:col-span-9">
          <div className="sf-toolbar">
            <p className="sf-result" role="status">
              <span key={result.total} className="sf-tick">
                {format.number(result.total)}
              </span>{" "}
              <span>{t("resultsUnit", { count: result.total })}</span>
              {filtered ? (
                <span className="sf-result-of">{t("resultsOf", { total: result.universe })}</span>
              ) : null}
            </p>
            <div className="sf-toolbar-tools">
              <FilterSheet
                className="sf-trigger lg:hidden"
                triggerLabel={t("filters.open")}
                activeCount={filterCount > 0 ? format.number(filterCount) : null}
                title={t("filters.title")}
                description={t("filters.description")}
                closeLabel={t("filters.close")}
                showLabel={t("filters.show", { results: resultsLabel })}
              >
                {panel("sheet")}
              </FilterSheet>
              <SortSelect label={t("sort.label")} value={result.sort} options={sorts} />
            </div>
            <div
              role="img"
              aria-label={t("resultsShare", { count: result.total, total: result.universe })}
              className="sf-meter"
            >
              <span style={{ "--share": share } as React.CSSProperties} />
            </div>
          </div>

          <FilterChips locale={locale} chips={chips} className="sf-chips-row lg:hidden" />

          {result.items.length === 0 ? (
            <EmptyState locale={locale} clearHref={clearHref} />
          ) : (
            <>
              <ul
                className="grid grid-cols-2 gap-x-[var(--nv-gutter)] gap-y-12 md:grid-cols-3"
                role="list"
              >
                {result.items.map((product) => (
                  <li key={product.id} className="shop-reveal">
                    <ProductCard
                      product={product}
                      sizes="(min-width: 1024px) 24vw, (min-width: 768px) 30vw, 50vw"
                    />
                  </li>
                ))}
              </ul>
              <Pagination locale={locale} query={query} result={result} hrefFor={hrefFor} />
              <ProductPreviewDialog products={result.items} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

async function EmptyState({ locale, clearHref }: { locale: Locale; clearHref: string }) {
  const t = await getTranslations({ locale, namespace: "Catalog.empty" });
  return (
    <div className="flex flex-col items-start gap-5 rounded-2xl border border-border bg-panel p-8 md:p-12">
      <h2 className="type-heading">{t("title")}</h2>
      <p className="max-w-copy text-muted-foreground">{t("body")}</p>
      <Link href={clearHref} className={buttonVariants({ variant: "outline" })}>
        {t("clear")}
      </Link>
    </div>
  );
}

async function Pagination({
  locale,
  query,
  result,
  hrefFor,
}: {
  locale: Locale;
  query: CatalogQuery;
  result: CatalogResult;
  hrefFor: (next: CatalogQuery) => string;
}) {
  if (result.pageCount <= 1) return null;
  const t = await getTranslations({ locale, namespace: "Catalog.pagination" });
  const format = await getFormatter({ locale });
  const pages = Array.from({ length: result.pageCount }, (_, i) => i + 1);
  const cell =
    "inline-flex h-11 min-w-11 items-center justify-center rounded-full border px-3 type-label transition-colors";

  return (
    <nav aria-label={t("label")} className="flex flex-wrap items-center justify-center gap-2 pt-4">
      {result.page > 1 ? (
        <Link
          href={hrefFor({ ...query, page: result.page - 1 })}
          aria-label={t("previous")}
          className={`${cell} border-border-strong hover:border-foreground`}
        >
          <span aria-hidden="true" className="inline-block rtl:-scale-x-100">
            ←
          </span>
        </Link>
      ) : null}
      {pages.map((page) => (
        <Link
          key={page}
          href={hrefFor({ ...query, page })}
          aria-label={t("page", { page: format.number(page) })}
          aria-current={page === result.page ? "page" : undefined}
          className={`${cell} ${page === result.page ? "border-foreground bg-foreground text-background" : "border-border-strong text-muted-foreground hover:border-foreground"}`}
        >
          {format.number(page)}
        </Link>
      ))}
      {result.page < result.pageCount ? (
        <Link
          href={hrefFor({ ...query, page: result.page + 1 })}
          aria-label={t("next")}
          className={`${cell} border-border-strong hover:border-foreground`}
        >
          <span aria-hidden="true" className="inline-block rtl:-scale-x-100">
            →
          </span>
        </Link>
      ) : null}
    </nav>
  );
}

async function CatalogSkeleton({ locale, doors }: { locale: Locale; doors?: boolean }) {
  const t = await getTranslations({ locale, namespace: "Catalog" });
  return (
    <div className="flex flex-col gap-8 lg:gap-10" aria-busy="true">
      <p className="sr-only" role="status">
        {t("loading")}
      </p>
      {doors ? <div aria-hidden="true" className="sf-doors-skeleton" /> : null}
      <div className="nv-grid gap-y-8">
        <div className="col-span-full hidden lg:col-span-3 lg:block" />
        <ul
          aria-hidden="true"
          className="col-span-full grid grid-cols-2 gap-x-[var(--nv-gutter)] gap-y-12 md:grid-cols-3 lg:col-span-9"
        >
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i} className="flex flex-col gap-3">
              <div className="aspect-[4/5] rounded-xl bg-panel" />
              <div className="h-4 w-2/3 rounded-full bg-panel" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
