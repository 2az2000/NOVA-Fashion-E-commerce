import { getTranslations } from "next-intl/server";

import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import type { Locale } from "@/config/i18n";
import { Link } from "@/i18n/navigation";

import { hangCentreOut, toRailCard, type RailProduct } from "../lib/rail";
import { ClothesRailStage } from "./clothes-rail-stage";
import { ProductPreviewDialog } from "./product-preview-dialog";

/**
 * "More from the rail" (D-033). Replaces the related-card row when at least three other pieces
 * have a cut-out. The heading and the no-JS list are server markup; the rack enhances it. The best
 * match hangs in the middle, facing you; the rest alternate outwards.
 */
export async function ClothesRail({
  products,
  locale,
}: {
  products: RailProduct[];
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "Rail" });
  const cards = hangCentreOut(products.map(toRailCard));

  return (
    <section
      aria-labelledby="rail-title"
      className="mt-section border-t border-border bg-background-alt py-section"
    >
      <div className="nv-grid items-end gap-y-6">
        <div className="col-span-full flex flex-col gap-4 lg:col-span-7">
          <p className="type-label text-muted-foreground">{t("kicker")}</p>
          <h2 id="rail-title" className="type-display-lg">
            {t("title")}
          </h2>
        </div>
        <div className="col-span-full flex flex-col items-start gap-4 lg:col-span-5 lg:items-end lg:text-end">
          <p className="rail-caption-brush max-w-copy text-muted-foreground">{t("caption")}</p>
          <p className="rail-caption-touch max-w-copy text-muted-foreground">{t("captionTouch")}</p>
          <p className="type-micro text-subtle-foreground">{t("note")}</p>
          <Link href="/shop" className={buttonVariants({ variant: "outline", size: "md" })}>
            {t("browse")} <ButtonArrow />
          </Link>
        </div>
      </div>
      <div className="nv-grid mt-12 lg:mt-16">
        <div className="col-span-full">
          <ClothesRailStage cards={cards} />
        </div>
      </div>
      <ProductPreviewDialog products={products} />
    </section>
  );
}
