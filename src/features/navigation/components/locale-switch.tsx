"use client";

import { useLocale, useTranslations } from "next-intl";
import type * as React from "react";

import { locales } from "@/config/i18n";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

/**
 * Language switch (docs/I18N.md §4). A real link to the same page in the other locale — works
 * without JS and is crawlable; with JS it also keeps the query string (filters, sort).
 * The label is the target language's own name, marked with its `lang`.
 */
export function LocaleSwitch({
  className,
  onNavigate,
}: {
  className?: string;
  onNavigate?: () => void;
}) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("Language");
  const target = routing.locales.find((code) => code !== locale) ?? routing.defaultLocale;

  const onClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onNavigate?.();
    const search = window.location.search;
    if (!search || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    router.replace(`${pathname}${search}`, { locale: target });
  };

  return (
    <Link
      href={pathname}
      locale={target}
      hrefLang={target}
      onClick={onClick}
      className={cn(
        "inline-flex h-11 items-center gap-2 rounded-full type-label transition-colors hover:bg-lime",
        className,
      )}
    >
      <span className="sr-only">{t("label")}: </span>
      <span lang={target} dir={locales[target].dir}>
        {locales[target].label}
      </span>
    </Link>
  );
}
