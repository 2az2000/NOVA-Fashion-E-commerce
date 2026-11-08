import type { Metadata } from "next";

import { defaultLocale, type Locale, localeCodes } from "@/config/i18n";

/**
 * Canonical + hreflang for one page (docs/PERFORMANCE_GUIDELINES.md §6). Set per page: Next
 * inherits `alternates` from layouts, so a layout-level canonical would point every route home.
 * `path` is locale-free and starts with "/".
 */
export function localizedAlternates(locale: Locale, path: string): Metadata["alternates"] {
  const suffix = path === "/" ? "" : path;
  return {
    canonical: `/${locale}${suffix}`,
    languages: {
      ...Object.fromEntries(localeCodes.map((code) => [code, `/${code}${suffix}`])),
      "x-default": `/${defaultLocale}${suffix}`,
    },
  };
}
