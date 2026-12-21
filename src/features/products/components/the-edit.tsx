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

/**
 * Wide screens: one row, the plate in the middle four columns and the pieces on either side in
 * two-column captions. Outer pieces sit lower than inner ones, so the row fans like an open book.
 */
const PLACEMENT: Record<EditPlacement, string> = {
  "start-top": "lg:col-span-2 lg:col-start-1 lg:row-start-2 lg:mt-20",
  "start-bottom": "lg:col-span-2 lg:col-start-3 lg:row-start-2",
  "start-both": "lg:col-span-3 lg:col-start-2 lg:row-start-2 lg:mt-10",
  "end-top": "lg:col-span-2 lg:col-start-9 lg:row-start-2",
  "end-bottom": "lg:col-span-2 lg:col-start-11 lg:row-start-2 lg:mt-20",
  "end-both": "lg:col-span-3 lg:col-start-9 lg:row-start-2 lg:mt-10",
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
      className="relative bg-background rhythm-edit outline-none"
    >
      <div className="nv-grid">
        <div className="col-span-full border-t border-border" />
      </div>

      <EditMotion className="nv-grid mt-10 items-start gap-y-8 lg:mt-10">
        <header className="col-span-full flex flex-col items-center gap-4 text-center md:col-span-6 md:col-start-2 lg:col-span-9 lg:col-start-1 lg:row-start-1 lg:flex-row lg:items-end lg:justify-between lg:gap-12 lg:text-start">
          <div className="flex flex-col items-center gap-3 lg:shrink-0 lg:items-start">
            <TechLabel as="p">{t("kicker")}</TechLabel>
            <h2 id="new-arrivals-title" className="type-display-lg">
              {t("title")}
            </h2>
          </div>
          <div className="flex flex-col items-center gap-3 lg:max-w-2xl lg:items-start">
            <p className="max-w-statement type-editorial text-balance lg:max-w-none">
              {edit.statement}
            </p>
            <TechLabel as="p">{t("dateLine", { range })}</TechLabel>
          </div>
        </header>

        <figure className="col-span-full self-start md:col-span-6 md:col-start-2 lg:col-span-4 lg:col-start-5 lg:row-start-2">
          <div data-edit-plate="" className="edit-plate">
            <div
              data-edit-tilt=""
              className="relative aspect-4/5 edit-tilt overflow-hidden rounded-2xl bg-panel md:aspect-3/4"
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
              className={`col-span-2 edit-rise self-start md:col-span-4 ${PLACEMENT[placement]} ${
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

        <div className="col-span-full flex justify-center lg:col-span-3 lg:col-start-10 lg:row-start-1 lg:justify-end lg:self-end">
          <Link href="/shop?sort=newest" className={buttonVariants({ variant: "outline" })}>
            {t("cta")} <ButtonArrow />
          </Link>
        </div>
      </EditMotion>
    </section>
  );
}
