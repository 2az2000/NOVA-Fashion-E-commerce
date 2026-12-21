"use client";

import { SearchIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

import { Wordmark } from "@/components/shared/wordmark";
import { getIntlLocale } from "@/config/i18n";
import { CartDrawer } from "@/features/cart/components/cart-drawer";
import { FREE_SHIPPING_THRESHOLD } from "@/features/cart/lib/quote";
import { useCartStore } from "@/features/cart/store/cart-store";
import { LocaleSwitch } from "@/features/navigation/components/locale-switch";
import { MobileMenu } from "@/features/navigation/components/mobile-menu";
import { primaryNav } from "@/features/navigation/config";
import { Link } from "@/i18n/navigation";
import { formatMoney } from "@/lib/format";

const SOLID_AFTER = 40;
const HIDE_AFTER = 320;

/**
 * Fixed store header (DESIGN.md §6): announcement line plus wordmark, navigation and tools.
 * Transparent over the hero, solid after scrolling, hides on scroll down and returns on scroll up.
 * State is written to data attributes (no React renders); CSS transitions own the transform.
 */
export function SiteHeader() {
  const header = useRef<HTMLElement>(null);
  const t = useTranslations();
  const intl = getIntlLocale(useLocale());

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const el = header.current;
      if (!el) return;
      const y = window.scrollY;
      el.dataset.solid = String(y > SOLID_AFTER);
      const menuOpen = document.body.hasAttribute("data-scroll-locked");
      if (y !== last) el.dataset.hidden = String(!menuOpen && y > last && y > HIDE_AFTER);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Adding from far down the page: bring the header back so the new count is visible.
  useEffect(
    () =>
      useCartStore.subscribe((state, previous) => {
        if (state.announcement !== previous.announcement && state.announcement?.kind === "added") {
          if (header.current) header.current.dataset.hidden = "false";
        }
      }),
    [],
  );

  return (
    <header
      ref={header}
      data-solid="false"
      data-hidden="false"
      className="group/header fixed inset-x-0 top-0 z-40 border-b border-transparent transition-[transform,background-color,border-color] duration-300 ease-out-soft data-[hidden=true]:-translate-y-full data-[solid=true]:border-border data-[solid=true]:bg-background"
    >
      <p className="flex h-9 items-center justify-center gap-2 bg-foreground px-page text-center type-micro text-background transition-colors duration-300 group-data-[solid=false]/header:bg-transparent group-data-[solid=false]/header:text-foreground">
        {t("Announcement.shipping", { amount: formatMoney(FREE_SHIPPING_THRESHOLD, intl) })}
        <span aria-hidden="true" className="hidden sm:inline">
          ·
        </span>
        <span className="hidden sm:inline">{t("Announcement.prototype")}</span>
      </p>
      <div className="flex h-16 items-center justify-between gap-6 px-page">
        <Link href="/" className="inline-flex h-11 items-center" aria-label={t("Common.brandHome")}>
          <Wordmark className="text-2xl" />
        </Link>

        <div className="flex items-center gap-8">
          <nav aria-label={t("Nav.primary")} className="hidden lg:block">
            <ul className="flex items-center gap-8">
              {primaryNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="relative inline-flex h-11 items-center type-label after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100 rtl:after:origin-right"
                  >
                    {t(`Nav.${item.labelKey}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-1">
            <Link
              href="/search"
              aria-label={t("Search.open")}
              className="inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-lime"
            >
              <SearchIcon aria-hidden="true" strokeWidth={1.5} className="size-5" />
            </Link>
            <LocaleSwitch className="hidden px-3 lg:inline-flex" />
            <CartDrawer />
            <MobileMenu className="lg:hidden" />
          </div>
        </div>
      </div>
    </header>
  );
}
