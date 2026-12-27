"use client";

import { ArrowUpRightIcon, SearchIcon } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import type * as React from "react";
import { type ReactNode, useState } from "react";

import { Wordmark } from "@/components/shared/wordmark";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import { primaryNav } from "../config";
import { currentNavKey } from "../lib/current";
import { LocaleSwitch } from "./locale-switch";

/**
 * Full-screen menu for < lg (RESPONSIVE_STRATEGY: navigation). Radix Dialog supplies the focus trap,
 * Escape, scroll lock and focus return. Large numbered rows, the real category photographs
 * (`categories`, rendered by the server), search and the language control. Any link inside closes it.
 */
export function MobileMenu({
  className,
  categories,
  notice,
}: {
  className?: string;
  categories: ReactNode;
  notice: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const t = useTranslations();
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button type="button" className={cn("hd-menu-trigger", className)}>
          <span aria-hidden="true" className="hd-burger">
            <i />
            <i />
          </span>
          <span>{t("Menu.open")}</span>
        </button>
      </SheetTrigger>
      <SheetContent side="full" closeLabel={t("Menu.close")} className="hd-menu">
        <div className="flex h-16 shrink-0 items-center px-page">
          <SheetTitle>
            <Wordmark className="text-xl" />
            <span className="sr-only"> {t("Menu.title")}</span>
          </SheetTitle>
        </div>
        <SheetDescription className="sr-only">{t("Menu.description")}</SheetDescription>
        <div
          className="hd-menu-body"
          onClick={(event) => {
            if ((event.target as Element).closest("a")) setOpen(false);
          }}
        >
          <MenuNav />
          <section aria-labelledby="hd-menu-categories" className="hd-menu-cats">
            <h2 id="hd-menu-categories" className="hd-panel-kicker type-label">
              {t("Header.menuCategories")}
            </h2>
            {categories}
          </section>
          <div className="hd-menu-foot">
            <Link href="/search" className="hd-menu-search">
              <SearchIcon aria-hidden="true" strokeWidth={1.75} className="size-5" />
              <span>{t("Search.open")}</span>
            </Link>
            <LocaleSwitch size="lg" />
            {notice}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

/** Mounted only while the menu is open, so reading the query never blocks prerendering. */
function MenuNav() {
  const t = useTranslations();
  const format = useFormatter();
  const pathname = usePathname();
  const current = currentNavKey(pathname, useSearchParams().get("sort"));
  return (
    <nav aria-label={t("Nav.primary")}>
      <ul className="hd-menu-list">
        {primaryNav.map((item, i) => (
          <li key={item.href} style={{ "--i": i } as React.CSSProperties}>
            <Link
              href={item.href}
              aria-current={current === item.labelKey ? "page" : undefined}
              className="hd-menu-row"
            >
              <span aria-hidden="true" className="hd-menu-num">
                {format.number(i + 1, { minimumIntegerDigits: 2 })}
              </span>
              <span className="hd-menu-label">{t(`Nav.${item.labelKey}`)}</span>
              <ArrowUpRightIcon aria-hidden="true" className="hd-menu-arrow" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
