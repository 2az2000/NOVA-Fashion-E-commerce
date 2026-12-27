import { SearchIcon } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import type * as React from "react";

import { MediaImage } from "@/components/shared/media-image";
import { Wordmark } from "@/components/shared/wordmark";
import { defaultLocale, getIntlLocale, isLocale } from "@/config/i18n";
import { CartDrawer } from "@/features/cart/components/cart-drawer";
import { FREE_SHIPPING_THRESHOLD } from "@/features/cart/lib/quote";
import { toneCss } from "@/features/catalog/lib/tone";
import { HeaderShell } from "@/features/navigation/components/header-shell";
import { LocaleSwitch } from "@/features/navigation/components/locale-switch";
import { MobileMenu } from "@/features/navigation/components/mobile-menu";
import { CollectionsPanel, ShopPanel } from "@/features/navigation/components/nav-panels";
import { PrimaryNav } from "@/features/navigation/components/primary-nav";
import { Link } from "@/i18n/navigation";
import { formatMoney } from "@/lib/format";
import { getCatalogSize, getCategoryDoors, getCollections } from "@/services/catalog";

/**
 * Fixed store header (DESIGN.md §6, D-050): an ink notice line, then the bar: wordmark at the
 * start, primary navigation in the middle (Shop and Collections open panels of real photographs),
 * tools at the end. Server-rendered; `HeaderShell` owns the scroll behaviour, `header.css` the look.
 */
export async function SiteHeader() {
  const rawLocale = await getLocale();
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale;
  const [t, tCategory, doors, collections, total] = await Promise.all([
    getTranslations(),
    getTranslations("Categories"),
    getCategoryDoors(locale),
    getCollections(locale),
    getCatalogSize(locale),
  ]);
  const intl = getIntlLocale(locale);

  return (
    <HeaderShell>
      <p className="hd-notice type-micro">
        <span aria-hidden="true" className="hd-pulse" />
        <span>
          {t("Announcement.shipping", { amount: formatMoney(FREE_SHIPPING_THRESHOLD, intl) })}
        </span>
        <span aria-hidden="true" className="hidden sm:inline">
          ·
        </span>
        <span className="hidden sm:inline">{t("Announcement.prototype")}</span>
      </p>
      <div className="hd-bar px-page">
        <span aria-hidden="true" className="hd-plate" />
        <Link href="/" className="hd-brand" aria-label={t("Common.brandHome")}>
          <Wordmark />
        </Link>

        <PrimaryNav
          panels={{
            shop: <ShopPanel doors={doors} total={total} />,
            collections: <CollectionsPanel collections={collections} />,
          }}
        />

        <div className="hd-tools">
          <Link href="/search" aria-label={t("Search.open")} className="hd-search">
            <SearchIcon aria-hidden="true" strokeWidth={1.75} className="size-5" />
            <span aria-hidden="true" className="hd-search-label">
              {t("Search.open")}
            </span>
          </Link>
          <LocaleSwitch className="hd-lg-only" />
          <CartDrawer />
          <MobileMenu
            className="hd-lg-hide"
            categories={
              <ul className="hd-menu-chips" role="list">
                {doors.map((door, i) => (
                  <li
                    key={door.category}
                    style={
                      {
                        "--i": i,
                        "--tone": door.hex ? toneCss(door.hex) : undefined,
                      } as React.CSSProperties
                    }
                  >
                    <Link href={`/shop/${door.category}`} className="hd-chip">
                      <span aria-hidden="true" className="hd-chip-photo">
                        {door.image ? (
                          <MediaImage image={{ ...door.image, alt: "" }} sizes="56px" />
                        ) : null}
                      </span>
                      <span>{tCategory(door.category)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            }
            notice={
              <p className="hd-menu-notice">
                {t("Announcement.shipping", {
                  amount: formatMoney(FREE_SHIPPING_THRESHOLD, intl),
                })}
                <br />
                {t("Announcement.prototype")}
              </p>
            }
          />
        </div>
      </div>
    </HeaderShell>
  );
}
