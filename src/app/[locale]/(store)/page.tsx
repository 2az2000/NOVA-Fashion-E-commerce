import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { isLocale } from "@/config/i18n";
import { CampaignLookbook } from "@/features/campaigns/components/campaign-lookbook";
import { ShopTheLook } from "@/features/campaigns/components/shop-the-look";
import { CategoryExplorer } from "@/features/catalog/components/category-explorer";
import { CollectionShowcase } from "@/features/collections/components/collection-showcase";
import { BrandStory } from "@/features/content/components/brand-story";
import { Hero } from "@/features/hero/components/hero";
import { NewsletterSection } from "@/features/newsletter/components/newsletter-section";
import { BestSellersStage } from "@/features/products/components/best-sellers-stage";
import { ProductPreviewDialog } from "@/features/products/components/product-preview-dialog";
import { ProductRail } from "@/features/products/components/product-rail";
import { TheEdit } from "@/features/products/components/the-edit";
import { localizedAlternates } from "@/lib/seo";
import { getHomepageContent } from "@/services/home";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { alternates: localizedAlternates(locale, "/") } : {};
}

/** Storefront homepage: photographic hero, then shoppable sections (FR-1). */
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [content, t] = await Promise.all([
    getHomepageContent(locale),
    getTranslations({ locale, namespace: "Home" }),
  ]);
  const { collection, products } = content.featuredCollection;

  return (
    <>
      <Hero hero={content.hero} />
      <CategoryExplorer tiles={content.categories} />
      {content.edit ? (
        <TheEdit edit={content.edit} locale={locale} />
      ) : (
        <ProductRail
          id="new-arrivals"
          kicker={t("newArrivals.kicker")}
          title={t("newArrivals.title")}
          products={content.newArrivals}
          cta={{ href: "/shop?sort=newest", label: t("newArrivals.cta") }}
        />
      )}
      <CollectionShowcase collection={collection} products={products} />
      {content.stage ? (
        <BestSellersStage products={content.stage} />
      ) : (
        <ProductRail
          id="best-sellers"
          kicker={t("bestSellers.railKicker")}
          title={t("bestSellers.title")}
          products={content.bestSellers}
          cta={{ href: "/shop?sort=popularity", label: t("bestSellers.seeAll") }}
        />
      )}
      <ShopTheLook look={content.campaign.shopTheLook} />
      <CampaignLookbook campaign={content.campaign} limit={3} />
      <BrandStory story={content.story} />
      <NewsletterSection />
      <ProductPreviewDialog products={content.quickViewProducts} />
    </>
  );
}
