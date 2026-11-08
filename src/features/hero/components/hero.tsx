import { useTranslations } from "next-intl";

import { MediaImage } from "@/components/shared/media-image";
import { Price } from "@/components/shared/price";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { HeroContent } from "@/types/content";

/**
 * Homepage hero (DESIGN.md §6): a full-bleed studio photograph with the wordmark set behind the
 * cut-out figure. Pure server markup, CSS-only entrance; RTL mirrors the figure to the inline end.
 */
export function Hero({ hero }: { hero: HeroContent }) {
  const t = useTranslations("Hero");
  const { product } = hero;
  return (
    <section
      aria-labelledby="hero-title"
      className="relative h-svh min-h-144 overflow-hidden bg-hero"
    >
      <h1 id="hero-title" className="sr-only">
        {hero.headline.join(" ")}
      </h1>

      <p
        aria-hidden="true"
        dir="ltr"
        className="absolute inset-x-0 hero-wordmark animate-rise text-center text-background select-none"
      >
        NØVA
      </p>

      <div className="absolute end-0 bottom-0 hero-figure animate-rise rtl:-scale-x-100">
        <MediaImage
          image={hero.image}
          sizes="(min-width: 768px) 60vw, 150vw"
          priority
          quality={90}
          className="object-contain object-bottom"
        />
      </div>

      {/* The same wordmark, faint, over the figure: depth without losing the last letter. */}
      <p
        aria-hidden="true"
        dir="ltr"
        className="pointer-events-none absolute inset-x-0 hero-wordmark animate-rise text-center text-background/35 select-none"
      >
        NØVA
      </p>

      {/* Phones: the copy sits over the coat, so the backdrop colour rises behind it. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-hero from-45% to-transparent md:hidden"
      />

      <p className="absolute inset-x-0 top-[calc(var(--nv-header-h)+1.5rem)] animate-rise text-center type-label">
        {hero.kicker}
      </p>

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 px-page pb-8 lg:pb-10">
        <div className="flex max-w-statement animate-rise flex-col items-start gap-5">
          <p className="type-editorial">{hero.support}</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href={`/collections/${hero.collectionSlug}`}
              className={buttonVariants({ variant: "signal" })}
            >
              {t("shopCollection")} <ButtonArrow />
            </Link>
            <Link href="/shop" className={buttonVariants({ variant: "link", size: "inline" })}>
              {t("shopAll")}
            </Link>
          </div>
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="hidden animate-rise flex-col items-end gap-1 bg-background/85 px-4 py-3 text-end transition-colors hover:bg-background md:flex"
        >
          <span className="type-product">{product.name}</span>
          <Price price={product.price} compareAt={product.compareAtPrice} size="sm" />
        </Link>
      </div>
    </section>
  );
}
