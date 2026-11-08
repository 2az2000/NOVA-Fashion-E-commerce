import { useFormatter, useTranslations } from "next-intl";

import { MediaImage } from "@/components/shared/media-image";
import { Price } from "@/components/shared/price";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { HeroContent } from "@/types/content";

import { HeroLiving } from "./hero-living";

/** Two halves, set either side of the figure so no letter is lost behind it. */
const WORDMARK = [
  ["N", "Ø"],
  ["V", "A"],
];
const STATIC_LAYER = "transition-opacity duration-700 group-data-[gl=on]/hero:opacity-0";

/**
 * Homepage hero (DESIGN.md §6): the figure stands in the middle of a wide wordmark. This markup is
 * the complete hero; `HeroLiving` replaces the two static layers with a WebGL scene when it can.
 */
export function Hero({ hero }: { hero: HeroContent }) {
  const t = useTranslations("Hero");
  const format = useFormatter();
  const { product } = hero;
  const pad = (value: number) => format.number(value, { minimumIntegerDigits: 2 });
  const tagline = <p className="type-editorial">{hero.support}</p>;

  return (
    <section
      aria-labelledby="hero-title"
      className="group/hero relative h-svh min-h-144 overflow-hidden hero-stage"
    >
      <h1 id="hero-title" className="sr-only">
        {hero.headline.join(" ")}
      </h1>

      <div className={STATIC_LAYER}>
        <p
          aria-hidden="true"
          lang="en"
          dir="ltr"
          className="absolute inset-x-0 hero-wordmark flex animate-rise justify-between px-page text-background select-none"
        >
          {WORDMARK.map((half) => (
            <span key={half.join("")} className="flex">
              {half.map((letter) => (
                <span key={letter} data-hero-letter="">
                  {letter}
                </span>
              ))}
            </span>
          ))}
        </p>
      </div>

      <div data-hero-figure="" className="absolute hero-figure">
        <div className={`absolute inset-0 ${STATIC_LAYER}`}>
          <div className="absolute inset-0 animate-rise">
            <MediaImage
              image={hero.image}
              sizes="(min-width: 768px) 75vw, 180vw"
              priority
              quality={90}
              className="object-contain object-bottom"
            />
          </div>
        </div>
      </div>

      <HeroLiving />

      {/* Phones: the copy sits over the coat, so the backdrop colour rises behind it. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-hero from-40% to-transparent md:hidden"
      />

      <p className="absolute inset-x-0 hero-kicker animate-rise text-center type-label text-accent">
        {hero.kicker}
      </p>

      <div className="absolute inset-x-0 hero-tagline hidden animate-rise px-page text-center md:block">
        {tagline}
      </div>

      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-5 px-page pb-8 text-center md:grid md:grid-cols-[1fr_auto_1fr] md:items-end md:text-start lg:pb-10">
        <div className="hidden flex-col items-start gap-3 md:flex" aria-hidden="true">
          <span className="type-label">{t("scroll")}</span>
          <span className="relative block h-16 w-px overflow-hidden bg-foreground/20">
            <span className="absolute inset-0 animate-drift bg-foreground" />
          </span>
        </div>

        <div className="max-w-statement animate-rise md:hidden">{tagline}</div>

        <Link
          href={`/collections/${hero.collectionSlug}`}
          className={`${buttonVariants({ variant: "signal" })} animate-rise`}
        >
          {t("shopCollection")} <ButtonArrow />
        </Link>

        <Link
          href={`/product/${product.slug}`}
          className="hidden animate-rise flex-col items-end gap-1 justify-self-end text-end md:flex"
        >
          <span className="type-label tabular-nums">
            {pad(Number(product.code.slice(2)))} / {pad(hero.pieceCount)}
          </span>
          <span className="type-product underline-offset-4 hover:underline">{product.name}</span>
          <Price price={product.price} compareAt={product.compareAtPrice} size="sm" />
        </Link>
      </div>
    </section>
  );
}
