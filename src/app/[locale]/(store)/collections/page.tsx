import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { MediaImage } from "@/components/shared/media-image";
import { TechLabel } from "@/components/shared/tech-label";
import { ButtonArrow } from "@/components/ui/button";
import { isLocale } from "@/config/i18n";
import { Link } from "@/i18n/navigation";
import { padIndex } from "@/lib/format";
import { localizedAlternates } from "@/lib/seo";
import { cn } from "@/lib/utils";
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
  const numberOf = (i: number, chapter?: string) =>
    chapter && Number.isNaN(Number(chapter)) ? chapter : padIndex(Number(chapter ?? i + 1), locale);
  // The header's photographs are the collections' own; with fewer than three they repeat.
  const pick = (i: number) => collections[i % collections.length];
  const [first, second, third] = [pick(0), pick(1), pick(2)];

  return (
    <div className="pb-section">
      {/* Four layers at four depths (D-035): far photographs trail the page, near ones keep pace. */}
      <header className="parallax-hero">
        {first && second && third ? (
          <div aria-hidden="true" className="absolute inset-0">
            <div className="parallax-layer parallax-d1">
              <div className="parallax-frame parallax-frame-main">
                <MediaImage
                  image={first.heroImage}
                  sizes="(min-width: 1024px) 26vw, 50vw"
                  priority
                />
              </div>
            </div>
            <div className="parallax-layer parallax-d2">
              <div className="parallax-frame parallax-frame-a [animation-delay:150ms]">
                <MediaImage image={second.heroImage} sizes="(min-width: 1024px) 15vw, 28vw" />
              </div>
              <div className="parallax-frame parallax-frame-b [animation-delay:300ms]">
                <MediaImage image={third.heroImage} sizes="(min-width: 1024px) 13vw, 24vw" />
              </div>
            </div>
            <div className="parallax-layer z-[3] parallax-d4">
              <div className="parallax-frame parallax-frame-c [animation-delay:450ms]">
                <MediaImage image={second.detailImage} sizes="(min-width: 1024px) 11vw, 20vw" />
              </div>
              <div className="parallax-frame parallax-frame-d [animation-delay:600ms]">
                <MediaImage image={third.detailImage} sizes="(min-width: 1024px) 12vw, 22vw" />
              </div>
            </div>
          </div>
        ) : null}

        <div className="parallax-layer z-[2] parallax-d3">
          <div className="parallax-title">
            <h1 className="parallax-mask type-display-2xl">
              <span>{t("title")}</span>
            </h1>
            <TechLabel as="p" className="parallax-rise">
              {t("kicker")}
            </TechLabel>
          </div>
        </div>
        <div className="parallax-fade" aria-hidden="true" />
      </header>

      {/* The brief, and an index that jumps to each chapter. */}
      <div className="nv-grid gap-y-8 pb-14 lg:pb-20">
        <p className="col-span-full max-w-copy self-start text-muted-foreground lg:col-span-4">
          {t("description")}
        </p>
        <nav aria-label={t("index")} className="col-span-full lg:col-span-8 lg:col-start-5">
          <div className="flex items-baseline justify-between border-b border-border-strong pb-3">
            <TechLabel as="p" tone="foreground">
              {t("index")}
            </TechLabel>
            <TechLabel as="p">{t("count", { count: collections.length })}</TechLabel>
          </div>
          <ol role="list" className="grid lg:auto-cols-fr lg:grid-flow-col lg:gap-x-8">
            {collections.map((collection, i) => (
              <li key={collection.id} className="border-b border-border">
                <a
                  href={`#${collection.slug}`}
                  className="group/jump flex flex-col gap-1 py-3 transition-colors duration-300 outline-none hover:text-accent focus-visible:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="flex items-baseline justify-between">
                    <span dir="ltr" className="type-label text-subtle-foreground tabular-nums">
                      {numberOf(i, collection.chapter)}
                    </span>
                    <TechLabel>{t("pieces", { count: collection.productIds.length })}</TechLabel>
                  </span>
                  <span className="type-heading transition-transform duration-300 ease-out-soft group-hover/jump:translate-x-1 rtl:group-hover/jump:-translate-x-1">
                    {collection.name}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      {/* One compact chapter per collection, alternating sides. */}
      <ol className="flex flex-col gap-y-16 lg:gap-y-24" role="list">
        {collections.map((collection, i) => {
          const flip = i % 2 === 1;
          return (
            <li
              key={collection.id}
              id={collection.slug}
              className="nv-grid scroll-mt-[calc(var(--nv-header-h)+2rem)] items-center gap-y-8"
            >
              <article className="group/row contents">
                <div
                  className={cn(
                    "relative col-span-full md:col-span-4 lg:col-span-5",
                    flip && "md:col-start-5 lg:col-start-8",
                  )}
                >
                  <Link
                    href={`/collections/${collection.slug}`}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="absolute inset-0 z-10"
                  />
                  <div className="relative aspect-square overflow-hidden rounded-2xl bg-panel lg:aspect-[5/4]">
                    <span className="coll-curtain" aria-hidden="true" />
                    <div className="absolute inset-0 coll-settle">
                      <div className="coll-drift">
                        <MediaImage
                          image={collection.heroImage}
                          sizes="(min-width: 1024px) 40vw, (min-width: 768px) 50vw, 100vw"
                          className="transition-transform duration-1000 ease-out-expo group-hover/row:scale-[1.04]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* A second photograph steps out of the first. */}
                  <div
                    className={cn(
                      "absolute -bottom-6 hidden w-[28%] coll-lift md:block",
                      flip ? "-inset-e-6" : "-inset-s-6",
                    )}
                    aria-hidden="true"
                  >
                    <div className="relative aspect-[4/5] overflow-hidden rounded-xl border-6 border-background bg-panel">
                      <MediaImage
                        image={collection.detailImage}
                        sizes="(min-width: 1024px) 12vw, 14vw"
                        className="transition-transform duration-1000 ease-out-expo group-hover/row:scale-[1.08]"
                      />
                    </div>
                  </div>
                </div>

                <div
                  className={cn(
                    "relative col-span-full flex coll-rise flex-col gap-4 md:col-span-4 lg:col-span-5",
                    flip
                      ? "md:col-start-1 md:row-start-1 lg:col-start-2"
                      : "md:col-start-5 lg:col-start-7",
                  )}
                >
                  <TechLabel as="p" className="flex items-center gap-3">
                    <span dir="ltr" className="text-foreground tabular-nums">
                      {numberOf(i, collection.chapter)}
                    </span>
                    <span aria-hidden="true" className="hairline w-8" />
                    {collection.season ?? t("evergreen")}
                    {" / "}
                    {t("pieces", { count: collection.productIds.length })}
                  </TechLabel>
                  <h2 className="type-display-lg">
                    <Link
                      href={`/collections/${collection.slug}`}
                      aria-label={t("view", { collection: collection.name })}
                      className="outline-none after:absolute after:-inset-4 after:z-10 focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent"
                    >
                      {collection.name}
                    </Link>
                  </h2>
                  <p className="max-w-statement type-editorial">{collection.statement}</p>

                  <span
                    aria-hidden="true"
                    className="group/button inline-flex items-center gap-3 type-label text-foreground transition-colors duration-300 group-hover/row:text-accent"
                  >
                    <span className="hairline w-10 transition-all duration-500 ease-out-expo group-hover/row:w-20" />
                    {t("explore")}
                    <ButtonArrow className="group-hover/row:translate-x-1 rtl:group-hover/row:-translate-x-1" />
                  </span>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
