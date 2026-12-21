import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";

import { MediaImage } from "@/components/shared/media-image";
import { TechLabel } from "@/components/shared/tech-label";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { getIntlLocale, type Locale } from "@/config/i18n";
import { Link } from "@/i18n/navigation";
import type { EditPlacement, EditRole, TheEdit } from "@/types/content";

import { formatEditRange } from "../lib/edit";
import { EditMotion } from "./edit-motion";
import { ProductCard } from "./product-card";

const PLACEMENT: Record<EditPlacement, string> = {
  "start-top": "lg:col-start-1 lg:row-start-2",
  "start-bottom": "lg:col-start-1 lg:row-start-3",
  "start-both": "lg:col-start-1 lg:row-span-2 lg:row-start-2 lg:self-center",
  "end-top": "lg:col-start-10 lg:row-start-2",
  "end-bottom": "lg:col-start-10 lg:row-start-3",
  "end-both": "lg:col-start-10 lg:row-span-2 lg:row-start-2 lg:self-center",
};

const ROLE_KEY: Record<EditRole, "rolePiece" | "roleStyled" | "roleComplete"> = {
  piece: "rolePiece",
  styled: "roleStyled",
  complete: "roleComplete",
};

const PLATE_SIZES = "(min-width: 1024px) 50vw, (min-width: 768px) 75vw, 100vw";
const CARD_SIZES = "(min-width: 1024px) 23vw, (min-width: 768px) 38vw, 50vw";

/**
 * The Edit (DESIGN.md): the homepage's new-arrivals section as one printed page. A centred
 * masthead, one large photograph on the central axis and four pieces around it like captions around
 * a plate. Which pieces, and the line that introduces them, are data (`TheEdit`). Server component;
 * `EditMotion` adds the arrival and tilt as a thin enhancement, and without it every link works.
 */
export async function TheEdit({ edit, locale }: { edit: TheEdit; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "Home.edit" });
  const range = formatEditRange(edit.dateRange, getIntlLocale(locale));
  const odd = edit.pieces.length % 2 === 1;

  return (
    <section
      id="new-arrivals"
      tabIndex={-1}
      aria-labelledby="new-arrivals-title"
      className="relative bg-background pb-section outline-none"
    >
      <div className="nv-grid">
        <div className="col-span-full border-t border-border" />
      </div>

      <EditMotion className="nv-grid mt-12 items-start gap-y-10 lg:mt-16">
        <header className="col-span-full flex flex-col items-center gap-4 text-center md:col-span-6 md:col-start-2 lg:col-span-8 lg:col-start-3 lg:row-start-1 lg:mb-6">
          <TechLabel as="p">{t("kicker")}</TechLabel>
          <h2 id="new-arrivals-title" className="type-display-lg">
            {t("title")}
          </h2>
          <p className="max-w-statement type-editorial text-balance">{edit.statement}</p>
          <TechLabel as="p">{t("dateLine", { range })}</TechLabel>
        </header>

        <figure className="col-span-full self-start md:col-span-6 md:col-start-2 lg:col-span-6 lg:col-start-4 lg:row-span-2 lg:row-start-2">
          <div data-edit-plate="" className="edit-plate">
            <div
              data-edit-tilt=""
              className="relative aspect-3/4 edit-tilt overflow-hidden rounded-2xl bg-panel"
            >
              <MediaImage image={edit.lead.image} sizes={PLATE_SIZES} />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 edit-sheen"
              />
            </div>
          </div>
          {edit.lead.subject ? (
            <figcaption className="mt-3 type-micro text-muted-foreground">
              {t("caption", { name: edit.lead.subject })}
            </figcaption>
          ) : null}
        </figure>

        <ul role="list" aria-label={t("listLabel")} className="contents">
          {edit.pieces.map(({ product, role, placement }, index) => (
            <li
              key={product.id}
              style={{ "--i": index } as CSSProperties}
              className={`col-span-2 edit-rise self-start md:col-span-4 lg:col-span-3 ${PLACEMENT[placement]} ${
                odd && index === edit.pieces.length - 1 ? "col-start-2 md:col-start-3" : ""
              }`}
            >
              <TechLabel as="p" className="mb-3 text-balance">
                {t(ROLE_KEY[role])}
              </TechLabel>
              <ProductCard product={product} sizes={CARD_SIZES} />
            </li>
          ))}
        </ul>

        <div className="col-span-full flex justify-center lg:col-span-6 lg:col-start-4 lg:row-start-3 lg:self-end">
          <Link href="/shop?sort=newest" className={buttonVariants({ variant: "outline" })}>
            {t("cta")} <ButtonArrow />
          </Link>
        </div>
      </EditMotion>
    </section>
  );
}
