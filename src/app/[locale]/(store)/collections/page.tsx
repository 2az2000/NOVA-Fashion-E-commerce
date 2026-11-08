import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { FrameCorners } from "@/components/shared/frame-corners";
import { MediaImage } from "@/components/shared/media-image";
import { PageHeader } from "@/components/shared/page-header";
import { TechLabel } from "@/components/shared/tech-label";
import { isLocale } from "@/config/i18n";
import { Link } from "@/i18n/navigation";
import { localizedAlternates } from "@/lib/seo";
import { getCollections } from "@/services/catalog";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/collections">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Collections" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: localizedAlternates(locale, "/collections"),
  };
}

export default async function CollectionsPage({ params }: PageProps<"/[locale]/collections">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [t, collections] = await Promise.all([
    getTranslations({ locale, namespace: "Collections" }),
    getCollections(locale),
  ]);

  return (
    <div className="pb-section">
      <PageHeader kicker={t("kicker")} title={t("title")} description={t("description")} />
      <ul className="nv-grid gap-y-14" role="list">
        {collections.map((collection, i) => (
          <li key={collection.id} className="col-span-full md:col-span-4">
            <article className="group/frame relative flex flex-col gap-4">
              <div className="relative aspect-[4/5] overflow-hidden bg-panel">
                <MediaImage
                  image={collection.heroImage}
                  sizes="(min-width: 768px) 33vw, 100vw"
                  priority={i === 0}
                  className="transition-transform duration-700 ease-out-expo group-hover/frame:scale-[1.02]"
                />
                <FrameCorners className="m-3" />
              </div>
              <TechLabel as="p">
                {collection.chapter
                  ? t("chapter", { chapter: collection.chapter })
                  : t("evergreen")}
                {" / "}
                {t("pieces", { count: collection.productIds.length })}
              </TechLabel>
              <h2 className="type-heading">
                <Link
                  href={`/collections/${collection.slug}`}
                  aria-label={t("view", { collection: collection.name })}
                  className="outline-none after:absolute after:inset-0 after:z-10 focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent"
                >
                  {collection.name}
                </Link>
              </h2>
              <p className="max-w-copy text-muted-foreground">{collection.statement}</p>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
