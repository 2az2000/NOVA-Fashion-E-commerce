import { XIcon } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { buttonVariants } from "@/components/ui/button";
import { type Locale } from "@/config/i18n";
import type { CatalogResult } from "@/features/catalog/lib/filter";
import { categoryLinkQuery, isCategoryCurrent } from "@/features/catalog/lib/index-view";
import {
  activeFilterCount,
  type CatalogQuery,
  emptyQuery,
  parseCatalogQuery,
  type SearchParamsInput,
  serializeCatalogQuery,
  sortOptions,
  toggleFacet,
} from "@/features/catalog/lib/query";
import { ProductCard } from "@/features/products/components/product-card";
import { ProductPreviewDialog } from "@/features/products/components/product-preview-dialog";
import { Link } from "@/i18n/navigation";
import { queryCatalog } from "@/services/catalog";
import { type ProductCategory, productCategories } from "@/types/catalog";

import { FilterPanel } from "./filter-panel";
import { FilterSheet } from "./filter-sheet";
import { ShopIndex } from "./shop-index";
import { SortSelect } from "./sort-select";

export interface CatalogViewProps {
  locale: Locale;
  searchParams: Promise<SearchParamsInput>;
  /** Locale-free path of the page, e.g. `/shop/hoodies`. */
  basePath: string;
  scope?: { category?: ProductCategory; collection?: string };
  /** `index` is the shop's typographic Index (D-037); the default is the sidebar and grid. */
  layout?: "grid" | "index";
}

/** Listing with URL-driven filters. The heading is static; results stream (FR-3). */
export function CatalogView(props: CatalogViewProps) {
  return (
    <Suspense fallback={<CatalogSkeleton locale={props.locale} />}>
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
  layout = "grid",
  query,
}: Omit<CatalogViewProps, "searchParams"> & { query: CatalogQuery }) {
  const result = await queryCatalog(locale, query, scope);
  const t = await getTranslations({ locale, namespace: "Catalog" });

  const omit: (keyof CatalogQuery)[] = [
    ...(scope.category ? (["categories"] as const) : []),
    ...(scope.collection ? (["collections"] as const) : []),
  ];
  const hrefFor = (next: CatalogQuery) => `${basePath}${serializeCatalogQuery(next, omit)}`;
  const filterCount = activeFilterCount(query);
  const resultsLabel = t("results", { count: result.total });

  const panel = (
    <FilterPanel
      locale={locale}
      query={query}
      facets={result.facets}
      hrefFor={hrefFor}
      hide={{ categories: Boolean(scope.category), collections: Boolean(scope.collection) }}
      compact={layout === "index"}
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

  if (layout === "index") {
    const tCategory = await getTranslations({ locale, namespace: "Categories" });
    const categoryNames = Object.fromEntries(productCategories.map((c) => [c, tCategory(c)]));
    const filterSheet = (
      <FilterSheet
        triggerLabel={
          filterCount > 0 ? t("filters.openCount", { count: filterCount }) : t("filters.open")
        }
        title={t("filters.title")}
        description={t("filters.description")}
        closeLabel={t("filters.close")}
        showLabel={t("filters.show", { results: resultsLabel })}
      >
        {panel}
      </FilterSheet>
    );
    const cards = (
      <ul className="grid grid-cols-2 gap-x-[var(--nv-gutter)] gap-y-12 md:grid-cols-3" role="list">
        {result.items.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} sizes="(min-width: 768px) 30vw, 50vw" />
          </li>
        ))}
      </ul>
    );
    return (
      <div className="shop-scope">
        <div className="shop-bar">
          <div className="nv-grid">
            <div className="col-span-full flex flex-col gap-3 py-3 md:flex-row md:items-center md:justify-between md:gap-8">
              <nav
                aria-label={t("index.categories")}
                className="-mx-(--nv-margin) [scrollbar-width:none] overflow-x-auto px-(--nv-margin)"
              >
                <ul className="flex gap-6 whitespace-nowrap" role="list">
                  {[null, ...productCategories].map((category) => (
                    <li key={category ?? "all"}>
                      <Link
                        href={hrefFor(categoryLinkQuery(query, category))}
                        scroll={false}
                        aria-current={isCategoryCurrent(query, category) ? "page" : undefined}
                        className="shop-cat type-label"
                      >
                        {category ? categoryNames[category] : t("index.all")}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="flex shrink-0 flex-col gap-3 md:flex-row md:items-center">
                <p className="type-label text-muted-foreground md:me-2" role="status">
                  {resultsLabel}
                </p>
                <div className="flex items-center gap-3">
                  <SortSelect
                    className="max-md:flex-1"
                    label={t("sort.label")}
                    value={result.sort}
                    options={sorts}
                  />
                  {filterSheet}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="nv-grid gap-y-6 pt-6">
          <div className="col-span-full empty:hidden">
            <ActiveFilters
              locale={locale}
              query={query}
              result={result}
              hrefFor={hrefFor}
              scope={scope}
            />
          </div>
          {result.items.length === 0 ? (
            <div className="col-span-full">
              <EmptyState locale={locale} clearHref={hrefFor({ ...emptyQuery, q: query.q })} />
            </div>
          ) : (
            <>
              <div className="col-span-full shop-grid-only">{cards}</div>
              <div className="col-span-full shop-index-only">
                <ShopIndex products={result.items} categoryNames={categoryNames} />
              </div>
              <div className="col-span-full">
                <Pagination locale={locale} query={query} result={result} hrefFor={hrefFor} />
              </div>
              <ProductPreviewDialog products={result.items} />
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="nv-grid gap-y-8">
      <aside
        className="col-span-full hidden lg:col-span-3 lg:block"
        aria-label={t("filters.title")}
      >
        <div
          className="sticky top-[calc(var(--nv-header-h)+1.5rem)] max-h-[calc(100svh-var(--nv-header-h)-3rem)] overflow-y-auto overscroll-contain pe-4"
          data-lenis-prevent
        >
          {panel}
        </div>
      </aside>

      <div className="col-span-full flex flex-col gap-6 lg:col-span-9">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <p className="type-label text-muted-foreground" role="status">
            {resultsLabel}
          </p>
          <div className="flex items-center gap-3">
            <FilterSheet
              className="lg:hidden"
              triggerLabel={
                filterCount > 0 ? t("filters.openCount", { count: filterCount }) : t("filters.open")
              }
              title={t("filters.title")}
              description={t("filters.description")}
              closeLabel={t("filters.close")}
              showLabel={t("filters.show", { results: resultsLabel })}
            >
              {panel}
            </FilterSheet>
            <SortSelect label={t("sort.label")} value={result.sort} options={sorts} />
          </div>
        </div>

        <ActiveFilters
          locale={locale}
          query={query}
          result={result}
          hrefFor={hrefFor}
          scope={scope}
        />

        {result.items.length === 0 ? (
          <EmptyState locale={locale} clearHref={hrefFor({ ...emptyQuery, q: query.q })} />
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
  );
}

async function ActiveFilters({
  locale,
  query,
  result,
  hrefFor,
  scope,
}: {
  locale: Locale;
  query: CatalogQuery;
  result: CatalogResult;
  hrefFor: (next: CatalogQuery) => string;
  scope: NonNullable<CatalogViewProps["scope"]>;
}) {
  const t = await getTranslations({ locale, namespace: "Catalog.filters" });
  const tCategory = await getTranslations({ locale, namespace: "Categories" });
  const format = await getFormatter({ locale });
  const { facets } = result;

  const chips: { key: string; label: string; href: string }[] = [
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
    ...query.colors.map((value) => ({
      key: `color-${value}`,
      label: facets.colors.find((color) => color.value === value)?.name ?? value,
      href: hrefFor(toggleFacet(query, "colors", value)),
    })),
    ...(scope.collection
      ? []
      : query.collections.map((value) => ({
          key: `collection-${value}`,
          label: facets.collections.find((c) => c.value === value)?.name ?? value,
          href: hrefFor(toggleFacet(query, "collections", value)),
        }))),
  ];

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    const money = (value: number) =>
      format.number(value, { style: "currency", currency: "USD", maximumFractionDigits: 0 });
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
  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t("active")}>
      {chips.map((chip) => (
        <Link
          key={chip.key}
          href={chip.href}
          scroll={false}
          aria-label={t("remove", { label: chip.label })}
          className="inline-flex h-9 items-center gap-2 border border-border-strong px-3 type-label transition-colors hover:border-foreground"
        >
          {chip.label}
          <XIcon aria-hidden="true" strokeWidth={1.5} className="size-3" />
        </Link>
      ))}
      <Link
        href={hrefFor({ ...emptyQuery, q: query.q, sort: query.sort })}
        scroll={false}
        className="inline-flex h-9 items-center px-2 type-label text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        {t("clear")}
      </Link>
    </div>
  );
}

async function EmptyState({ locale, clearHref }: { locale: Locale; clearHref: string }) {
  const t = await getTranslations({ locale, namespace: "Catalog.empty" });
  return (
    <div className="flex flex-col items-start gap-5 border border-border bg-panel p-8 md:p-12">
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
    "inline-flex h-11 min-w-11 items-center justify-center border px-3 type-label transition-colors";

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
          className={`${cell} ${page === result.page ? "border-accent text-foreground" : "border-border-strong text-muted-foreground hover:border-foreground"}`}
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

async function CatalogSkeleton({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "Catalog" });
  return (
    <div className="nv-grid gap-y-8" aria-busy="true">
      <p className="sr-only" role="status">
        {t("loading")}
      </p>
      <div className="col-span-full hidden lg:col-span-3 lg:block" />
      <ul
        aria-hidden="true"
        className="col-span-full grid grid-cols-2 gap-x-[var(--nv-gutter)] gap-y-12 md:grid-cols-3 lg:col-span-9"
      >
        {Array.from({ length: 6 }, (_, i) => (
          <li key={i} className="flex flex-col gap-3">
            <div className="aspect-[4/5] bg-panel" />
            <div className="h-4 w-2/3 bg-panel" />
          </li>
        ))}
      </ul>
    </div>
  );
}
