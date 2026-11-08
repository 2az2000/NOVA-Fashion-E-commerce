import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { FrameCorners } from "@/components/shared/frame-corners";
import { MediaImage } from "@/components/shared/media-image";
import { TechLabel } from "@/components/shared/tech-label";
import { isLocale } from "@/config/i18n";
import { CatalogView } from "@/features/catalog/components/catalog-view";
import { localizedAlternates } from "@/lib/seo";
import { getCollection, getCollections } from "@/services/catalog";

export async function generateStaticParams() {
  return (await getCollections("en")).map((collection) => ({ slug: collection.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/collections/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const collection = await getCollection(slug, locale);
  if (!collection) return {};
  return {
    title: collection.name,
    description: collection.statement,
    alternates: localizedAlternates(locale, `/collections/${slug}`),
  };
}

export default async function CollectionPage({
  params,
  searchParams,
}: PageProps<"/[locale]/collections/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const collection = await getCollection(slug, locale);
  if (!collection) notFound();
  const t = await getTranslations({ locale, namespace: "Collections" });

  return (
    <div className="pb-section">
      <header className="nv-grid gap-y-8 pt-[calc(var(--nv-header-h)+clamp(2rem,6vw,5rem))] pb-14">
        <div className="col-span-full flex flex-col justify-end gap-6 md:col-span-4 lg:col-span-6">
          <TechLabel as="p">
            {collection.chapter ? t("chapter", { chapter: collection.chapter }) : t("evergreen")}
            {collection.season ? ` / ${collection.season}` : ""}
          </TechLabel>
          <h1 className="type-display-xl">{collection.name}</h1>
          <p className="max-w-statement type-editorial">{collection.statement}</p>
          <p className="max-w-copy text-muted-foreground">{collection.description}</p>
          {collection.specs.length > 0 ? (
            <dl className="border-t border-border">
              {collection.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="grid grid-cols-5 gap-4 border-b border-border py-3"
                >
                  <dt className="col-span-2 type-label text-muted-foreground">{spec.label}</dt>
                  <dd className="col-span-3 type-label">{spec.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
        <div className="group/frame relative col-span-full aspect-[4/5] overflow-hidden bg-panel md:col-span-4 lg:col-span-5 lg:col-start-8">
          <MediaImage
            image={collection.heroImage}
            sizes="(min-width: 1024px) 40vw, (min-width: 768px) 50vw, 100vw"
            priority
          />
          <FrameCorners className="m-4" />
        </div>
      </header>
      <h2 className="sr-only">{t("shopHeading")}</h2>
      <CatalogView
        locale={locale}
        searchParams={searchParams}
        basePath={`/collections/${slug}`}
        scope={{ collection: slug }}
      />
    </div>
  );
}
