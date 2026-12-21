import { getFormatter, getTranslations } from "next-intl/server";
import type * as React from "react";

import { MediaImage } from "@/components/shared/media-image";
import type { Locale } from "@/config/i18n";
import type { CategoryDoor } from "@/features/catalog/lib/category-doors";
import type { CatalogFacets } from "@/features/catalog/lib/filter";
import { type CatalogQuery, toggleFacet } from "@/features/catalog/lib/query";
import { toneCss } from "@/features/catalog/lib/tone";
import { Link } from "@/i18n/navigation";

const DOOR_SIZES = "64px";

/**
 * The shop header's category doors (D-047): one pill per category with a real photograph from it
 * and the live count of pieces left by the other filters. They are the `category` filter itself:
 * links that add or drop the category in the URL (several can be on), so the header and the
 * sidebar always agree and nothing is hidden. "All" clears the category filter.
 */
export async function CategoryDoors({
  locale,
  doors,
  query,
  facets,
  hrefFor,
}: {
  locale: Locale;
  doors: CategoryDoor[];
  query: CatalogQuery;
  facets: CatalogFacets;
  hrefFor: (next: CatalogQuery) => string;
}) {
  const t = await getTranslations({ locale, namespace: "Catalog.shop" });
  const tCategory = await getTranslations({ locale, namespace: "Categories" });
  const format = await getFormatter({ locale });
  const counts = new Map(facets.categories.map((facet) => [facet.value, facet.count]));
  const all = [...counts.values()].reduce((sum, n) => sum + n, 0);
  const noneOn = query.categories.length === 0;
  const fan = doors.flatMap((door) => (door.image ? [door] : [])).slice(0, 3);

  return (
    <nav aria-label={t("doorsLabel")} className="sf-doors">
      <ul className="sf-doors-list" role="list">
        <li className="sf-door-item" style={{ "--i": 0 } as React.CSSProperties}>
          <Link
            href={hrefFor({ ...query, categories: [], page: 1 })}
            scroll={false}
            aria-current={noneOn ? "true" : undefined}
            className="sf-door sf-door-all"
            data-on={noneOn ? "true" : undefined}
          >
            <span aria-hidden="true" className="sf-fan">
              {fan.map((door, i) => (
                <span
                  key={door.category}
                  className="sf-fan-card"
                  style={{ "--k": i } as React.CSSProperties}
                >
                  {door.image ? (
                    <MediaImage image={{ ...door.image, alt: "" }} sizes={DOOR_SIZES} />
                  ) : null}
                </span>
              ))}
            </span>
            <span className="sf-door-name">{t("doorAll")}</span>
            <span aria-hidden="true" className="sf-door-n">
              {format.number(all)}
            </span>
          </Link>
        </li>
        {doors.map((door, i) => {
          const count = counts.get(door.category) ?? 0;
          const on = query.categories.includes(door.category);
          const inert = count === 0 && !on;
          const style = {
            "--i": i + 1,
            "--tone": door.hex ? toneCss(door.hex) : undefined,
          } as React.CSSProperties;
          const body = (
            <>
              <span aria-hidden="true" className="sf-door-photo">
                {door.image ? (
                  <MediaImage image={{ ...door.image, alt: "" }} sizes={DOOR_SIZES} />
                ) : null}
              </span>
              <span className="sf-door-name">{tCategory(door.category)}</span>
              <span aria-hidden="true" className="sf-door-n">
                {format.number(count)}
              </span>
              <span className="sr-only">{t("doorCount", { count })}</span>
            </>
          );
          return (
            <li key={door.category} className="sf-door-item" style={style}>
              {inert ? (
                <span aria-disabled="true" className="sf-door" data-inert="true">
                  {body}
                </span>
              ) : (
                <Link
                  href={hrefFor(toggleFacet(query, "categories", door.category))}
                  scroll={false}
                  aria-current={on ? "true" : undefined}
                  className="sf-door"
                  data-on={on ? "true" : undefined}
                >
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
