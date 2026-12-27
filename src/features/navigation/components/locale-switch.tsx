"use client";

import { useLocale, useTranslations } from "next-intl";
import type * as React from "react";

import { locales } from "@/config/i18n";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

/**
 * Language switch (docs/I18N.md §4), drawn as a two-part control: the current language filled,
 * the other one a link. A real link to the same page in the other locale — works without JS and
 * is crawlable; with JS it also keeps the query string (filters, sort). The link's accessible name
 * is the target language's own name, marked with its `lang`; the short codes are decoration.
 */
export function LocaleSwitch({
  className,
  size = "md",
  onNavigate,
}: {
  className?: string;
  size?: "md" | "lg";
  onNavigate?: () => void;
}) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("Language");
  const target = routing.locales.find((code) => code !== locale) ?? routing.defaultLocale;
  const current = routing.locales.find((code) => code === locale) ?? routing.defaultLocale;

  const onClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onNavigate?.();
    const search = window.location.search;
    if (!search || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    router.replace(`${pathname}${search}`, { locale: target });
  };

  return (
    <span className={cn("hd-locale", className)} data-size={size}>
      <span aria-hidden="true" className="hd-locale-now" lang={current}>
        {locales[current].short}
      </span>
      <Link
        href={pathname}
        locale={target}
        hrefLang={target}
        onClick={onClick}
        className="hd-locale-next"
      >
        <span className="sr-only">{t("label")}: </span>
        <span className="sr-only" lang={target} dir={locales[target].dir}>
          {locales[target].label}
        </span>
        <span aria-hidden="true">{locales[target].short}</span>
      </Link>
    </span>
  );
}
