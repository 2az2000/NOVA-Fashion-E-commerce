import { useTranslations } from "next-intl";

import { TechLabel } from "@/components/shared/tech-label";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Collection } from "@/types/catalog";
import type { HeroContent } from "@/types/content";

import { InspectButton } from "./inspect-button";

/**
 * Server-rendered hero lockup (crawlable, LCP-friendly). Elements marked `data-intro-el` are
 * choreographed by the intro; without JS or with reduced motion they are simply visible.
 * Layout: kicker + readouts top; headline bottom-start; support + CTAs bottom-end.
 */
export function HeroCopy({ hero, collection }: { hero: HeroContent; collection: Collection }) {
  const { product } = hero;
  const t = useTranslations("Hero");
  const tCategory = useTranslations("Categories");
  return (
    <div className="pointer-events-none flex h-full flex-col justify-between px-page pt-[calc(var(--nv-header-h)+1.25rem)] pb-6 lg:pb-10">
      <div className="flex items-start justify-between gap-6">
        <TechLabel index="Ø0" tone="foreground" data-intro-el="lockup">
          {hero.kicker}
        </TechLabel>
        <ul aria-hidden="true" className="hidden flex-col items-end gap-2 md:flex">
          <li data-intro-el="readout">
            <TechLabel dot tone="foreground">
              {t("scan", { code: product.code })}
            </TechLabel>
          </li>
          <li data-intro-el="readout">
            <TechLabel>{t("class", { category: tCategory(product.category) })}</TechLabel>
          </li>
          <li data-intro-el="readout">
            <TechLabel tone="subtle">{t("render")}</TechLabel>
          </li>
        </ul>
      </div>

      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-end lg:gap-[var(--nv-gutter)]">
        <h1
          id="hero-title"
          tabIndex={-1}
          data-intro-el="title"
          className="outline-none lg:col-span-9"
        >
          <span className="reveal-mask type-display-lg">
            <span data-hero-line className="block">
              {hero.headline[0]}
            </span>
          </span>
          <span className="reveal-mask type-hero">
            <span data-hero-line className="block">
              {hero.headline[1]}
            </span>
          </span>
        </h1>

        <div className="pointer-events-auto flex flex-col gap-5 lg:col-span-3 lg:pb-4">
          <p data-intro-el="lockup" className="hidden max-w-[34ch] text-muted-foreground sm:block">
            {hero.support}
          </p>
          <div data-intro-el="lockup" className="flex flex-wrap gap-2">
            <Link
              href={`/collections/${collection.slug}`}
              className={buttonVariants({ variant: "signal" })}
            >
              {t("shopCollection", { collection: collection.name })} <ButtonArrow />
            </Link>
            <InspectButton
              slug={product.slug}
              code={product.code}
              colorId={product.colors[0]?.id ?? "void"}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
