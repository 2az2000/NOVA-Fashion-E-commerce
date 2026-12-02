import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";

import { TechLabel } from "@/components/shared/tech-label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { env } from "@/config/env";
import { getIntlLocale, isLocale, type Locale } from "@/config/i18n";
import { getProductAvailability } from "@/features/catalog/lib/availability";
import { FREE_SHIPPING_THRESHOLD } from "@/features/cart/lib/quote";
import { ClothesRail } from "@/features/products/components/clothes-rail";
import { ProductCard } from "@/features/products/components/product-card";
import { ProductPreviewDialog } from "@/features/products/components/product-preview-dialog";
import { ProductView } from "@/features/products/components/product-view";
import { RecentlyViewed } from "@/features/products/components/recently-viewed";
import { Link } from "@/i18n/navigation";
import { formatMoney } from "@/lib/format";
import { localizedAlternates } from "@/lib/seo";
import {
  getProduct,
  getProductSlugs,
  getRailProducts,
  getRelatedProducts,
  getReviews,
  getSizeGuide,
} from "@/services/catalog";
import type { Product, Review } from "@/types/catalog";

export async function generateStaticParams() {
  return (await getProductSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/product/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const product = await getProduct(slug, locale);
  if (!product) return {};
  return {
    title: product.seo.title,
    description: product.seo.description,
    keywords: product.seo.keywords,
    alternates: localizedAlternates(locale, `/product/${slug}`),
    // Placeholder art is never shared as a product photo; renders only when they exist.
    openGraph: product.seo.ogImage ? { images: [{ url: product.seo.ogImage }] } : undefined,
  };
}

export default async function ProductPage({ params }: PageProps<"/[locale]/product/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const product = await getProduct(slug, locale);
  if (!product) notFound();

  const [t, tCategory, related, rail, reviews, sizeGuide] = await Promise.all([
    getTranslations({ locale, namespace: "ProductPage" }),
    getTranslations({ locale, namespace: "Categories" }),
    getRelatedProducts(product, locale),
    getRailProducts(product, locale),
    getReviews(product.id, locale),
    product.sizeGuideId ? getSizeGuide(product.sizeGuideId, locale) : null,
  ]);
  const alongside = rail.length > 0 ? rail : related;
  const onPage = [product.id, ...alongside.map((item) => item.id)];

  return (
    <div className="pt-[calc(var(--nv-header-h)+1.5rem)] pb-section">
      <ProductJsonLd product={product} locale={locale} />

      <nav aria-label={t("breadcrumb")} className="nv-grid mb-6">
        <ol className="col-span-full flex flex-wrap items-center gap-2 type-label text-muted-foreground">
          <li>
            <Link href="/" className="hover:text-foreground">
              {t("home")}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/shop" className="hover:text-foreground">
              {t("shop")}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={`/shop/${product.category}`} className="hover:text-foreground">
              {tCategory(product.category)}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-foreground">
            {product.name}
          </li>
        </ol>
      </nav>

      <ProductView
        product={product}
        sizeGuide={sizeGuide}
        details={<ProductDetails product={product} locale={locale} />}
      />

      {reviews.length > 0 ? <ReviewList reviews={reviews} locale={locale} /> : null}

      {rail.length > 0 ? (
        <ClothesRail products={rail} locale={locale} />
      ) : related.length > 0 ? (
        <section aria-labelledby="related-title" className="nv-grid gap-y-8 pt-section">
          <h2 id="related-title" className="col-span-full type-heading">
            {t("related")}
          </h2>
          <ul
            className="col-span-full grid grid-cols-2 gap-x-[var(--nv-gutter)] gap-y-10 lg:grid-cols-4"
            role="list"
          >
            {related.map((item) => (
              <li key={item.id}>
                <ProductCard product={item} />
              </li>
            ))}
          </ul>
          <ProductPreviewDialog products={related} />
        </section>
      ) : null}

      <RecentlyViewed excludeIds={onPage} />
    </div>
  );
}

async function ProductDetails({ product, locale }: { product: Product; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "ProductPage" });
  const amount = formatMoney(FREE_SHIPPING_THRESHOLD, getIntlLocale(locale));
  return (
    <Accordion type="multiple" defaultValue={["description"]} className="border-t border-border">
      <AccordionItem value="description">
        <AccordionTrigger>{t("description")}</AccordionTrigger>
        <AccordionContent>
          <p className="max-w-copy text-muted-foreground">{product.description}</p>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="materials">
        <AccordionTrigger>{t("materials")}</AccordionTrigger>
        <AccordionContent>
          <ul className="space-y-1 text-muted-foreground">
            {product.materials.map((material) => (
              <li key={material}>{material}</li>
            ))}
          </ul>
          {product.fit ? (
            <p className="mt-4 text-muted-foreground">
              <span className="text-foreground">{t("fit")}: </span>
              {product.fit}
            </p>
          ) : null}
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="care">
        <AccordionTrigger>{t("care")}</AccordionTrigger>
        <AccordionContent>
          <ul className="space-y-1 text-muted-foreground">
            {product.careInstructions.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="delivery">
        <AccordionTrigger>{t("delivery")}</AccordionTrigger>
        <AccordionContent>
          <p className="max-w-copy text-muted-foreground">{t("deliveryBody", { amount })}</p>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

async function ReviewList({ reviews, locale }: { reviews: Review[]; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "ProductPage" });
  const format = await getFormatter({ locale });
  return (
    <section aria-labelledby="reviews-title" className="nv-grid gap-y-8 pt-section">
      <div className="col-span-full flex flex-col gap-2">
        <h2 id="reviews-title" className="type-heading">
          {t("reviews")}
        </h2>
        <TechLabel as="p" tone="subtle">
          {t("sampleReviews")}
        </TechLabel>
      </div>
      <ul className="col-span-full grid gap-[var(--nv-gutter)] md:grid-cols-2" role="list">
        {reviews.map((review) => (
          <li key={review.id} className="flex flex-col gap-3 border border-border bg-panel p-6">
            <p className="type-label text-accent">{t("rating", { rating: review.rating })}</p>
            <h3 className="type-product">{review.title}</h3>
            <p className="text-muted-foreground">{review.body}</p>
            <p className="type-micro text-subtle-foreground">
              {review.author} ·{" "}
              {format.dateTime(new Date(review.createdAt), { dateStyle: "medium" })}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Product JSON-LD. Deliberately omits ratings (reviews are sample data) and placeholder images
 * (never presented as product photography) — CLAUDE.md rule 8.
 */
function ProductJsonLd({ product, locale }: { product: Product; locale: Locale }) {
  const url = `${env.NEXT_PUBLIC_SITE_URL}/${locale}/product/${product.slug}`;
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.code,
    brand: { "@type": "Brand", name: "NØVA" },
    image: product.seo.ogImage ? `${env.NEXT_PUBLIC_SITE_URL}${product.seo.ogImage}` : undefined,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: product.price.currency,
      price: (product.price.amountMinor / 100).toFixed(2),
      availability:
        getProductAvailability(product) === "sold_out"
          ? "https://schema.org/SoldOut"
          : "https://schema.org/InStock",
    },
  };
  return (
    <script
      type="application/ld+json"
      // `<` is escaped so catalogue text can never close the script element.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
