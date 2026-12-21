"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import type * as React from "react";

import { bucketsInRange, type PriceScale } from "@/features/catalog/lib/price-scale";
import { useRouter } from "@/i18n/navigation";

/** How long the range rests before the page follows it (keyboard steps and drags settle). */
const COMMIT_MS = 450;

/**
 * The price control (D-047): a histogram of the pieces at each price over a two-handle range. The
 * readout and the highlighted bars follow the handles live; the page follows a beat after they
 * stop. It is a real GET form, so without JavaScript the handles still submit `min` and `max` with
 * every other filter carried along as hidden fields (the noscript button applies them).
 */
export function PriceRange({
  scale,
  value,
  baseHref,
  action,
  hidden,
}: {
  scale: PriceScale;
  /** The range in the URL, if any. */
  value: { min?: number; max?: number };
  /** Locale-free href of this page with every filter except the price. */
  baseHref: string;
  /** Locale-prefixed path for the no-JS form. */
  action: string;
  hidden: Record<string, string>;
}) {
  const t = useTranslations("Catalog.filters");
  const format = useFormatter();
  const router = useRouter();
  const timer = useRef<number | undefined>(undefined);
  const clamp = (n: number) => Math.min(scale.max, Math.max(scale.min, n));
  const [lo, setLo] = useState(() => clamp(value.min ?? scale.min));
  const [hi, setHi] = useState(() => clamp(value.max ?? scale.max));

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const money = (n: number) =>
    format.number(n, { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  const hrefFor = (from: number, to: number) => {
    const params = new URLSearchParams();
    if (from > scale.min) params.set("min", String(from));
    if (to < scale.max) params.set("max", String(to));
    const query = params.toString();
    if (!query) return baseHref;
    return `${baseHref}${baseHref.includes("?") ? "&" : "?"}${query}`;
  };

  const settle = (from: number, to: number, delay = COMMIT_MS) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => router.push(hrefFor(from, to), { scroll: false }),
      delay,
    );
  };

  const range = Math.max(1, scale.max - scale.min);
  const startPct = ((lo - scale.min) / range) * 100;
  const endPct = ((scale.max - hi) / range) * 100;
  const inRange = bucketsInRange(scale, lo, hi);
  const peak = Math.max(1, ...scale.buckets);
  const full = lo <= scale.min && hi >= scale.max;

  return (
    <form
      method="get"
      action={action}
      className="sf-price"
      data-full={full ? "true" : undefined}
      onSubmit={(event) => {
        event.preventDefault();
        settle(lo, hi, 0);
      }}
    >
      {Object.entries(hidden).map(([name, text]) => (
        <input key={name} type="hidden" name={name} value={text} />
      ))}

      <output className="sf-price-read" aria-live="off">
        <span>{money(lo)}</span>
        <span aria-hidden="true" className="sf-price-dash" />
        <span>{money(hi)}</span>
      </output>

      <div role="img" aria-label={t("priceChart")} className="sf-hist">
        {scale.buckets.map((count, index) => (
          <span
            key={index}
            className="sf-bar"
            data-in={inRange[index] ? "true" : undefined}
            style={
              {
                "--h": count === 0 ? 0.06 : Math.max(0.14, count / peak),
                "--i": index,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="sf-range" data-top={lo > scale.min + range / 2 ? "min" : undefined}>
        <span aria-hidden="true" className="sf-track" />
        <span
          aria-hidden="true"
          className="sf-track-fill"
          style={{ insetInlineStart: `${startPct}%`, insetInlineEnd: `${endPct}%` }}
        />
        <input
          type="range"
          name="min"
          aria-label={t("priceMin")}
          aria-valuetext={money(lo)}
          min={scale.min}
          max={scale.max}
          step={scale.step}
          value={lo}
          onChange={(event) => {
            const next = Math.min(Number(event.target.value), hi - scale.step);
            setLo(next);
            settle(next, hi);
          }}
        />
        <input
          type="range"
          name="max"
          aria-label={t("priceMax")}
          aria-valuetext={money(hi)}
          min={scale.min}
          max={scale.max}
          step={scale.step}
          value={hi}
          onChange={(event) => {
            const next = Math.max(Number(event.target.value), lo + scale.step);
            setHi(next);
            settle(lo, next);
          }}
        />
      </div>

      <p className="sf-price-hint">{t("priceHint")}</p>
      <noscript>
        <button type="submit" className="sf-price-apply type-label">
          {t("priceApply")}
        </button>
      </noscript>
    </form>
  );
}
