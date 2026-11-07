/**
 * Locale contract. Content is English for milestone 1; the architecture is RTL-ready:
 * the root layout reads `dir` from here and all styles use logical properties.
 */
export const locales = {
  en: { label: "English", dir: "ltr", intl: "en-US" },
  fa: { label: "فارسی", dir: "rtl", intl: "fa-IR" },
} as const;

export type Locale = keyof typeof locales;
export type Direction = (typeof locales)[Locale]["dir"];

export const defaultLocale: Locale = "en";

export function getDirection(locale: Locale): Direction {
  return locales[locale].dir;
}

export function getIntlLocale(locale: Locale): string {
  return locales[locale].intl;
}
