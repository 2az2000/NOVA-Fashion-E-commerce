"use client";

import { useFormatter, useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import type { FacetValue } from "../lib/filter";
import { isShoeSize } from "../lib/size-fit";
import { useSizePreferenceStore } from "../store/size-preference-store";

/**
 * "My size": a tailor's rule. Pick a clothing size and a shoe size once; they are kept on this device,
 * the needle slides to them, pieces that are out of them step back on every card, and the size strip on
 * a card offers them first. "Only in M" is a link: filtering stays in the URL and on the server.
 */
export function SizeRuler({
  sizes,
  activeSizes,
  onlyHrefs,
  allHref,
}: {
  sizes: FacetValue[];
  activeSizes: string[];
  /** Server-built URL showing only pieces in that size, by size. */
  onlyHrefs: Record<string, string>;
  /** Server-built URL without any size filter. */
  allHref: string;
}) {
  const t = useTranslations("Catalog.size");
  const pref = useSizePreferenceStore((state) => state.pref);
  const choose = useSizePreferenceStore((state) => state.choose);
  const clear = useSizePreferenceStore((state) => state.clear);

  const apparel = sizes.filter((size) => !isShoeSize(size.value));
  const shoes = sizes
    .filter((size) => isShoeSize(size.value))
    .sort((a, b) => Number(a.value) - Number(b.value));
  if (apparel.length === 0 && shoes.length === 0) return null;

  const chosen = [pref.apparel, pref.shoe].filter((size): size is string => size !== null);
  const filtered = chosen.filter((size) => activeSizes.includes(size));

  return (
    <section
      aria-label={t("title")}
      className="flex flex-col gap-3 border border-border bg-surface px-4 py-3 md:px-5"
    >
      <div className="grid gap-x-10 gap-y-3 lg:grid-cols-[6fr_8fr]">
        <Row
          label={t("clothing")}
          values={apparel}
          selected={pref.apparel}
          onChoose={choose}
          name={t("choose")}
        />
        <Row
          label={t("shoes")}
          values={shoes}
          selected={pref.shoe}
          onChoose={choose}
          name={t("choose")}
        />
      </div>
      <div className="flex min-h-8 flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-3">
        {chosen.length === 0 ? (
          <p className="type-label text-muted-foreground">{t("hint")}</p>
        ) : (
          <>
            <p className="type-label text-muted-foreground">{t("saved")}</p>
            {chosen.map((size) =>
              filtered.includes(size) ? (
                <Link
                  key={size}
                  href={allHref}
                  scroll={false}
                  className="type-label underline underline-offset-4 hover:text-accent"
                >
                  {t("showAll", { size })}
                </Link>
              ) : (
                <Link
                  key={size}
                  href={onlyHrefs[size] ?? allHref}
                  scroll={false}
                  className="type-label underline underline-offset-4 hover:text-accent"
                >
                  {t("only", { size })}
                </Link>
              ),
            )}
            <button
              type="button"
              onClick={clear}
              className="type-label text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              {t("clear")}
            </button>
          </>
        )}
      </div>
    </section>
  );
}

function Row({
  label,
  values,
  selected,
  onChoose,
  name,
}: {
  label: string;
  values: FacetValue[];
  selected: string | null;
  onChoose: (size: string) => void;
  name: string;
}) {
  const format = useFormatter();
  if (values.length === 0) return null;
  const index = selected ? values.findIndex((size) => size.value === selected) : -1;

  return (
    <div className="flex flex-col gap-0.5">
      <p className="type-micro text-muted-foreground">{label}</p>
      <div>
        <ul
          className="grid"
          style={{ gridTemplateColumns: `repeat(${values.length}, minmax(0, 1fr))` }}
        >
          {values.map((size) => {
            const active = size.value === selected;
            return (
              <li key={size.value}>
                <button
                  type="button"
                  aria-pressed={active}
                  aria-label={`${name} ${size.value}`}
                  onClick={() => onChoose(size.value)}
                  className="group/size flex w-full flex-col items-center gap-0.5 py-1 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span
                    className={cn(
                      "font-display transition-[transform,color] duration-300 ease-out-soft",
                      active
                        ? "scale-125 text-foreground"
                        : "text-muted-foreground group-hover/size:scale-110 group-hover/size:text-foreground",
                      "text-lg",
                    )}
                  >
                    {size.value}
                  </span>
                  <span className="type-micro text-subtle-foreground">
                    {format.number(size.count)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="relative ruler-ticks" aria-hidden="true">
          <span
            className={cn(
              "absolute inset-y-0 start-0 flex ruler-needle justify-center",
              index < 0 && "opacity-0",
            )}
            style={
              {
                width: `${100 / values.length}%`,
                "--i": Math.max(index, 0),
              } as React.CSSProperties
            }
          >
            <span className="h-full w-0.5 bg-accent" />
          </span>
        </div>
      </div>
    </div>
  );
}
