import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { isLocale } from "@/config/i18n";
import { CatalogView } from "@/features/catalog/components/catalog-view";
import { ShopHeader } from "@/features/catalog/components/shop-header";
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
  return (
    <div className="pb-section">
      <ShopHeader locale={locale} />
      <CatalogView locale={locale} searchParams={searchParams} basePath="/shop" doors />
    </div>
  );
}
