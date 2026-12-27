import { useLocale, useTranslations } from "next-intl";
import type * as React from "react";

import { MediaImage } from "@/components/shared/media-image";
import { TechLabel } from "@/components/shared/tech-label";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { padIndex } from "@/lib/format";
import type { Campaign, LookbookLook } from "@/types/content";

/**
 * Lookbook (D-046). Homepage teaser (`limit`): a staggered strip of rounded prints that overlap,
 * and fan apart toward the one under the pointer or in focus; the pieces of a look slide up on a
 * glass panel. Touch, narrow and keyboard-only layouts get the same cards in a plain scroll strip
 * with every piece visible. Without `limit` (the lookbook page) the looks sit in an offset grid.
 * Styles: `src/styles/home-editorial.css` (`lb-*`). Server component; CSS-only motion.
 */
export function CampaignLookbook({ campaign, limit }: { campaign: Campaign; limit?: number }) {
  const t = useTranslations("Lookbook");
  const tMedia = useTranslations("Media");
  const looks = limit ? campaign.looks.slice(0, limit) : campaign.looks;
  const layout = limit ? "strip" : "grid";

  return (
    <section
      id="lookbook"
      tabIndex={-1}
      aria-labelledby="lookbook-title"
      data-layout={layout}
      className="lb relative outline-none"
    >
      <div className="lb-inner nv-grid">
        <header className="lb-head">
          <TechLabel as="p">{campaign.kicker}</TechLabel>
          <h2 id="lookbook-title" className="lb-title type-display-xl">
            {campaign.title}
          </h2>
          <p className="lb-statement type-editorial">{campaign.statement}</p>
          <div className="lb-actions">
            {limit ? (
              <Link href="/lookbook" className={buttonVariants({ variant: "signal" })}>
                {t("viewAll")} <ButtonArrow />
              </Link>
            ) : null}
            <span className="lb-stamp" aria-hidden="true">
              {t("count", { count: campaign.looks.length })}
            </span>
          </div>
          <p className="lb-note type-micro normal-case">{tMedia("sample")}</p>
        </header>

        <ul className="lb-looks" role="list">
          {looks.map((look) => (
            <li
              key={look.id}
              className="lb-look"
              style={{ "--n": look.products.length } as React.CSSProperties}
            >
              <LookCard look={look} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function LookCard({ look }: { look: LookbookLook }) {
  const t = useTranslations("Lookbook");
  const number = padIndex(look.index, useLocale());
  const ratio = look.media.width && look.media.height ? look.media.width / look.media.height : 0.75;
  return (
    <figure className="lb-card">
      <div className="lb-photo" style={{ aspectRatio: ratio }}>
        <MediaImage
          image={look.media}
          sizes="(min-width: 1024px) 22vw, (min-width: 768px) 40vw, 80vw"
          className="lb-img"
        />
      </div>
      <span className="lb-chip" aria-hidden="true">
        {number}
      </span>
      <figcaption className="lb-cap">
        <div className="lb-pieces">
          <p className="lb-caption">{look.caption}</p>
          <ul role="list" aria-label={t("piecesLabel")} className="lb-links">
            {look.products.map((product) => (
              <li key={product.slug}>
                <Link href={`/product/${product.slug}`} className="lb-link" lang="en">
                  <span>{product.name}</span>
                  <span aria-hidden="true" className="lb-link-arrow">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <p className="lb-name">
          <span className="sr-only">{t("lookLabel", { index: look.index })}</span>
          <span className="lb-name-text">{look.title}</span>
          <span className="lb-count type-micro">
            {t("pieces", { count: look.products.length })}
          </span>
        </p>
      </figcaption>
    </figure>
  );
}
