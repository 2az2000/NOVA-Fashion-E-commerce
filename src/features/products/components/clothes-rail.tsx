import { getTranslations } from "next-intl/server";

import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import type { Locale } from "@/config/i18n";
import { Link } from "@/i18n/navigation";

import { toRailCard, type RailProduct } from "../lib/rail";
import { ClothesRailStage } from "./clothes-rail-stage";
import { ProductPreviewDialog } from "./product-preview-dialog";

/**
 * "More from the rail" (D-033). Replaces the related-card row when at least three other pieces
 * have a cut-out. The heading and the no-JS list are server markup; the rail enhances it.
 */
export async function ClothesRail({
  products,
  locale,
}: {
  products: RailProduct[];
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "Rail" });
  const cards = products.map(toRailCard);

  return (
    <section
      aria-labelledby="rail-title"
      className="mt-section relative isolate overflow-hidden border-t border-border bg-background-alt py-section"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 rail-ambient" />
      <header className="flex flex-col items-center gap-3 px-page text-center">
        <p className="type-label text-muted-foreground">{t("kicker")}</p>
        <h2 id="rail-title" className="type-display-lg">
          {t("title")}
        </h2>
        <p className="type-micro text-subtle-foreground">{t("note")}</p>
      </header>
      <div className="mt-10 lg:mt-14">
        <ClothesRailStage
          cards={cards}
          autoplay
          hanger="wood"
          action={
            <Link href="/shop" className={buttonVariants({ variant: "outline", size: "md" })}>
              {t("browse")} <ButtonArrow />
            </Link>
          }
        />
      </div>
      <ProductPreviewDialog products={products} />
    </section>
  );
}
