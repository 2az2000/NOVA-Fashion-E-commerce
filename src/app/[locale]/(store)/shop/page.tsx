import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";

import { isLocale } from "@/config/i18n";
import { CatalogView } from "@/features/catalog/components/catalog-view";
import { ShopMasthead } from "@/features/catalog/components/shop-masthead";
import { isListed } from "@/features/catalog/lib/filter";
import { localizedAlternates } from "@/lib/seo";
import { getAllProducts } from "@/services/catalog";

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
  const [t, products, format] = await Promise.all([
    getTranslations({ locale, namespace: "Catalog.shop" }),
    getAllProducts(locale),
    getFormatter({ locale }),
  ]);
  return (
    <div className="pb-section">
      <ShopMasthead
        kicker={t("kicker")}
        title={t("title")}
        description={t("description")}
        count={format.number(products.filter(isListed).length)}
      />
      <CatalogView locale={locale} searchParams={searchParams} basePath="/shop" layout="index" />
    </div>
  );
}
