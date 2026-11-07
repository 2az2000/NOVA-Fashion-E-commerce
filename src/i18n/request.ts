import { locale as rootLocale } from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";

import { routing } from "./routing";

/**
 * Per-request i18n config. The locale comes from the `[locale]` root param (`next/root-params`),
 * which keeps pages statically renderable and makes the locale a cache key under Cache
 * Components. Server Actions and Route Handlers have no root params: they pass `locale`
 * explicitly (`getTranslations({ locale })`), which arrives here as `override`.
 */
export default getRequestConfig(async ({ locale: override }) => {
  const candidate = override ?? (await rootLocale());
  const locale = hasLocale(routing.locales, candidate) ? candidate : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
    // Fixed zone so server and client format dates identically (no hydration drift).
    timeZone: "UTC",
  };
});
