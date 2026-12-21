import { getTranslations } from "next-intl/server";
import type * as React from "react";

import { TechLabel } from "@/components/shared/tech-label";
import type { Locale } from "@/config/i18n";
import { getCatalogSize } from "@/services/catalog";

/**
 * The shop's header (D-047): a kicker, the title in the display face with the size of the catalogue
 * counting up beside it, and one line about the range. The category doors that complete it live in
 * `CategoryDoors`, inside the results, because they follow the filters. Static: it prerenders.
 */
export async function ShopHeader({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "Catalog.shop" });
  const size = await getCatalogSize(locale);

  return (
    <header className="sf-header nv-grid gap-y-3">
      <TechLabel as="p" className="sf-kicker col-span-full">
        <span aria-hidden="true" className="sf-kicker-dot" />
        {t("kicker")}
      </TechLabel>
      <div className="sf-title-row col-span-full">
        <div className="sf-title-wrap">
          <h1 className="sf-title">{t("title")}</h1>
          <p className="sf-num" style={{ "--sf-to": size } as React.CSSProperties}>
            <span aria-hidden="true" className="sf-num-digits" />
            <span className="sr-only">{t("catalogue", { count: size })}</span>
          </p>
        </div>
        <p className="sf-lede">{t("description")}</p>
      </div>
    </header>
  );
}
