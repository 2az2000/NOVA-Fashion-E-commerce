import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { isLocale } from "@/config/i18n";
import { CampaignLookbook } from "@/features/campaigns/components/campaign-lookbook";
import { ProductPreviewDialog } from "@/features/products/components/product-preview-dialog";
import { localizedAlternates } from "@/lib/seo";
import { getLookbook } from "@/services/home";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/lookbook">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "LookbookPage" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: localizedAlternates(locale, "/lookbook"),
  };
}

export default async function LookbookPage({ params }: PageProps<"/[locale]/lookbook">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [t, { campaign, products }] = await Promise.all([
    getTranslations({ locale, namespace: "LookbookPage" }),
    getLookbook(locale),
  ]);
  return (
    <div className="pt-[var(--nv-header-h)] lg:pt-0">
      <h1 className="sr-only">{t("title")}</h1>
      <CampaignLookbook campaign={campaign} />
      <ProductPreviewDialog products={products} />
    </div>
  );
}
