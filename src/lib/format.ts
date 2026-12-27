import type { Money } from "@/types/commerce";

const MINOR_UNITS: Record<Money["currency"], number> = { USD: 2, EUR: 2 };

/** Formats minor-unit money, e.g. { amountMinor: 64000, currency: "USD" } → "$640". */
export function formatMoney(money: Money, intlLocale = "en-US"): string {
  const digits = MINOR_UNITS[money.currency];
  const value = money.amountMinor / 10 ** digits;
  const isWhole = Number.isInteger(value);
  return new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency: money.currency,
    minimumFractionDigits: isWhole ? 0 : digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function multiplyMoney(money: Money, factor: number): Money {
  return { amountMinor: Math.round(money.amountMinor * factor), currency: money.currency };
}

/** Sums money values of one currency. Throws on mixed currencies (a cart invariant). */
export function sumMoney(values: Money[], currency: Money["currency"] = "USD"): Money {
  return values.reduce<Money>(
    (total, item) => {
      if (item.currency !== total.currency) {
        throw new Error(`Cannot sum ${item.currency} into ${total.currency}`);
      }
      return { amountMinor: total.amountMinor + item.amountMinor, currency: total.currency };
    },
    { amountMinor: 0, currency },
  );
}

/** Zero-padded index used by brand labels, in the locale's digits: 3 → "03", "۰۳" in Persian. */
export function padIndex(value: number, locale = "en"): string {
  return new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false }).format(
    value,
  );
}
