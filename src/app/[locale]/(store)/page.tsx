import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { InlineScript } from "@/components/shared/inline-script";
import { isLocale } from "@/config/i18n";
import { CampaignLookbook } from "@/features/campaigns/components/campaign-lookbook";
import { CategoryExplorer } from "@/features/catalog/components/category-explorer";
import { CollectionShowcase } from "@/features/collections/components/collection-showcase";
import { BrandStory } from "@/features/content/components/brand-story";
import { Hero } from "@/features/hero/components/hero";
import { introBootstrapScript } from "@/features/hero/lib/intro-mode";
import { NewsletterSection } from "@/features/newsletter/components/newsletter-section";
import { ProductPreviewDialog } from "@/features/products/components/product-preview-dialog";
import { ProductRail } from "@/features/products/components/product-rail";
import { storageKeys } from "@/lib/browser-store";
import { localizedAlternates } from "@/lib/seo";
import { getHomepageContent } from "@/services/home";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { alternates: localizedAlternates(locale, "/") } : {};
}

/** Hybrid Immersive Commerce homepage: brand moment first, then shoppable sections (FR-1). */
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
      {/* Runs before first paint: decides the intro mode (DECISION_LOG D-012). */}
      <InlineScript html={introBootstrapScript(storageKeys.intro)} />
      <Hero hero={content.hero} collection={collection} />
      <ProductRail
        id="new-arrivals"
        index="Ø1"
        kicker={t("newArrivals.kicker")}
        title={t("newArrivals.title")}
        products={content.newArrivals}
        cta={{ href: "/shop?sort=newest", label: t("newArrivals.cta") }}
      />
      <CollectionShowcase collection={collection} products={products} />
      <ProductRail
        id="best-sellers"
        index="Ø3"
        kicker={t("bestSellers.kicker")}
        title={t("bestSellers.title")}
        products={content.bestSellers}
        cta={{ href: "/shop?sort=popularity", label: t("bestSellers.cta") }}
        tone="alt"
      />
      <CategoryExplorer tiles={content.categories} />
      <CampaignLookbook campaign={content.campaign} />
      <BrandStory story={content.story} />
      <NewsletterSection />
      <ProductPreviewDialog products={content.quickViewProducts} />
    </>
  );
}
