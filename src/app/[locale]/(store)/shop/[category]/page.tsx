import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { PageHeader } from "@/components/shared/page-header";
import { isLocale } from "@/config/i18n";
import { CatalogView } from "@/features/catalog/components/catalog-view";
import { localizedAlternates } from "@/lib/seo";
import { type ProductCategory, productCategories } from "@/types/catalog";

const isCategory = (value: string): value is ProductCategory =>
  (productCategories as readonly string[]).includes(value);

export function generateStaticParams() {
  return productCategories.map((category) => ({ category }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/shop/[category]">): Promise<Metadata> {
  const { locale, category } = await params;
  if (!isLocale(locale) || !isCategory(category)) return {};
  const [t, tCategory] = await Promise.all([
    getTranslations({ locale, namespace: "Catalog" }),
    getTranslations({ locale, namespace: "Categories" }),
  ]);
  const name = tCategory(category);
  return {
    title: name,
    description: t("categoryDescription", { category: name }),
    alternates: localizedAlternates(locale, `/shop/${category}`),
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: PageProps<"/[locale]/shop/[category]">) {
  const { locale, category } = await params;
  if (!isLocale(locale) || !isCategory(category)) notFound();
  const [t, tCategory] = await Promise.all([
    getTranslations({ locale, namespace: "Catalog" }),
    getTranslations({ locale, namespace: "Categories" }),
  ]);
  const name = tCategory(category);
  return (
    <div className="pb-section">
      <PageHeader
        kicker={t("categoryKicker")}
        title={name}
        description={t("categoryDescription", { category: name })}
      />
      <CatalogView
        locale={locale}
        searchParams={searchParams}
        basePath={`/shop/${category}`}
        scope={{ category }}
      />
    </div>
  );
}
