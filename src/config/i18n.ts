/**
 * Locale contract (docs/I18N.md). The single list of supported locales: `src/i18n/routing.ts`
 * builds next-intl routing from it; layouts read `dir`; formatters read `intl`.
 */
export const locales = {
  en: { label: "English", short: "EN", dir: "ltr", intl: "en-US" },
  fa: { label: "فارسی", short: "FA", dir: "rtl", intl: "fa-IR" },
} as const;

export type Locale = keyof typeof locales;
export type Direction = (typeof locales)[Locale]["dir"];

export const localeCodes = Object.keys(locales) as Locale[];

export const defaultLocale: Locale = "en";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && Object.hasOwn(locales, value);
}

export function getDirection(locale: Locale): Direction {
  return locales[locale].dir;
}

export function getIntlLocale(locale: Locale): string {
  return locales[locale].intl;
}
