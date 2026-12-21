import { useTranslations } from "next-intl";

import { MediaImage } from "@/components/shared/media-image";
import { SectionHeader } from "@/components/shared/section-header";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { Campaign } from "@/types/content";

/** Lookbook as a shoppable photo grid. `limit` shows a teaser row on the homepage. */
export function CampaignLookbook({ campaign, limit }: { campaign: Campaign; limit?: number }) {
  const t = useTranslations("Lookbook");
  const looks = limit ? campaign.looks.slice(0, limit) : campaign.looks;
  return (
    <section
      id="lookbook"
      tabIndex={-1}
      aria-labelledby="lookbook-title"
      className="relative py-section outline-none"
    >
      <SectionHeader
        id="lookbook-title"
        kicker={campaign.kicker}
        title={campaign.title}
        meta={
          limit ? (
            <Link href="/lookbook" className={buttonVariants({ variant: "link", size: "inline" })}>
              {t("viewAll")} <ButtonArrow />
            </Link>
          ) : undefined
        }
      />
      <ul className="nv-grid mt-8 gap-y-10 lg:mt-12" role="list">
        {looks.map((look, i) => (
          <li
            key={look.id}
            className={cn(
              "col-span-full md:col-span-4",
              !limit && i < 2 ? "lg:col-span-6" : "lg:col-span-4",
            )}
          >
            <figure className="flex flex-col gap-3">
              <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-panel">
                <MediaImage
                  image={look.media}
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                />
              </div>
              <figcaption className="flex flex-col gap-1">
                <p className="type-heading">
                  <span className="sr-only">{t("lookLabel", { index: look.index })}</span>
                  {look.title}
                </p>
                <p className="text-muted-foreground">{look.caption}</p>
                <ul className="flex flex-wrap gap-x-5" role="list">
                  {look.products.map((product) => (
                    <li key={product.slug}>
                      <Link
                        href={`/product/${product.slug}`}
                        className="inline-flex h-11 items-center underline underline-offset-4 transition-colors hover:text-accent"
                      >
                        {product.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
