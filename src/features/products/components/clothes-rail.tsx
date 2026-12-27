import { getTranslations } from "next-intl/server";

import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import type { Locale } from "@/config/i18n";
import { Link } from "@/i18n/navigation";

import { toRailCard, type RailProduct } from "../lib/rail";
import { ClothesRailStage } from "./clothes-rail-stage";
import { ProductPreviewDialog } from "./product-preview-dialog";

/**
 * "More from the rail" (D-033). Replaces the related-card row when at least three other pieces
 * have a cut-out. The heading and the no-JS list are server markup; the rail enhances it. The
 * panel takes the colour of the piece in front (D-049); styles in `rail.css`.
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
    <section aria-labelledby="rail-title" className="rail-section">
      <ClothesRailStage cards={cards} autoplay hanger="wood">
        <header className="rail-head">
          <div>
            <p className="type-label">{t("kicker")}</p>
            <h2 id="rail-title" className="mt-2 type-display-lg">
              {t("title")}
            </h2>
          </div>
          <div className="rail-head-end">
            <p className="type-micro">{t("note")}</p>
            <Link href="/shop" className={buttonVariants({ variant: "outline", size: "md" })}>
              {t("browse")} <ButtonArrow />
            </Link>
          </div>
        </header>
      </ClothesRailStage>
      <ProductPreviewDialog products={products} />
    </section>
  );
}
