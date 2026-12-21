import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { PageHeader } from "@/components/shared/page-header";
import { isLocale } from "@/config/i18n";
import { CatalogView } from "@/features/catalog/components/catalog-view";
import { localizedAlternates } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Catalog.shop" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: localizedAlternates(locale, "/shop"),
  };
}

export default async function ShopPage({ params, searchParams }: PageProps<"/[locale]/shop">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Catalog.shop" });
  return (
    <div className="pb-section">
      <PageHeader
        kicker={t("kicker")}
        title={t("title")}
        description={t("description")}
        className="pt-[calc(var(--nv-header-h)+clamp(1.5rem,3vw,2.5rem))] pb-6 lg:pb-8"
      />
      <CatalogView locale={locale} searchParams={searchParams} basePath="/shop" />
    </div>
  );
}
