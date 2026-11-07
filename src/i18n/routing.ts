import { defineRouting } from "next-intl/routing";

import { defaultLocale, localeCodes } from "@/config/i18n";

/**
 * Locale routing (docs/I18N.md §1, DECISION_LOG D-017). Every storefront URL carries its locale
 * (`/en/...`, `/fa/...`); `/` negotiates from the NEXT_LOCALE cookie, then Accept-Language.
 */
export const routing = defineRouting({
  locales: localeCodes,
  defaultLocale,
  localePrefix: "always",
  // Persist an explicit language choice for a year (next-intl's default is a session cookie).
  localeCookie: { maxAge: 60 * 60 * 24 * 365 },
});
