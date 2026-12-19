import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { ParallaxHeader } from "@/components/shared/parallax-header";
import { isLocale } from "@/config/i18n";
import { CatalogView } from "@/features/catalog/components/catalog-view";
import { localizedAlternates } from "@/lib/seo";
import { getShopHeaderImages } from "@/services/catalog";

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
  const [t, images] = await Promise.all([
    getTranslations({ locale, namespace: "Catalog.shop" }),
    getShopHeaderImages(locale),
  ]);
  return (
    <div className="pb-section">
      <ParallaxHeader
        kicker={t("kicker")}
        title={t("title")}
        description={t("description")}
        images={images}
      />
      <CatalogView locale={locale} searchParams={searchParams} basePath="/shop" />
    </div>
  );
}
