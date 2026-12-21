import type { Metadata } from "next";
import Form from "next/form";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { type Locale, isLocale } from "@/config/i18n";
import { CatalogBody } from "@/features/catalog/components/catalog-view";
import { parseCatalogQuery, type SearchParamsInput } from "@/features/catalog/lib/query";
import { categoryNav } from "@/features/navigation/config";
import { Link } from "@/i18n/navigation";
import { localizedAlternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/search">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Search" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: localizedAlternates(locale, "/search"),
    // Result pages are unbounded and thin: keep them out of the index.
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage({ params, searchParams }: PageProps<"/[locale]/search">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Search" });
  return (
    <div className="pb-section">
      <PageHeader title={t("title")} description={t("description")} />
      <Suspense fallback={<SearchForm locale={locale} query="" />}>
        <SearchBody locale={locale} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SearchBody({
  locale,
  searchParams,
}: {
  locale: Locale;
  searchParams: Promise<SearchParamsInput>;
}) {
  const query = parseCatalogQuery(await searchParams);
  const [t, tCategory] = await Promise.all([
    getTranslations({ locale, namespace: "Search" }),
    getTranslations({ locale, namespace: "Categories" }),
  ]);

  return (
    <>
      <SearchForm locale={locale} query={query.q} />
      {query.q ? (
        <>
          <h2 className="nv-grid mb-6 type-heading">{t("resultsFor", { query: query.q })}</h2>
          <CatalogBody locale={locale} basePath="/search" query={query} />
        </>
      ) : (
        <div className="nv-grid gap-y-4">
          <h2 className="col-span-full type-heading">{t("prompt")}</h2>
          <p className="col-span-full type-label text-muted-foreground">{t("browse")}</p>
          <ul className="col-span-full flex flex-wrap gap-2" role="list">
            {categoryNav.map((item) => (
              <li key={item.category}>
                <Link
                  href={item.href}
                  className="inline-flex h-11 items-center rounded-full border border-border-strong px-4 type-label transition-colors hover:border-foreground"
                >
                  {tCategory(item.category)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

async function SearchForm({ locale, query }: { locale: Locale; query: string }) {
  const t = await getTranslations({ locale, namespace: "Search" });
  return (
    <Form action={`/${locale}/search`} role="search" className="nv-grid mb-10">
      <div className="col-span-full flex gap-2 lg:col-span-8">
        <label htmlFor="search-q" className="sr-only">
          {t("label")}
        </label>
        <Input
          key={query}
          id="search-q"
          name="q"
          type="search"
          defaultValue={query}
          placeholder={t("placeholder")}
          autoComplete="off"
        />
        <Button type="submit">{t("submit")}</Button>
      </div>
    </Form>
  );
}
