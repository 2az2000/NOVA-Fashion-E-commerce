import { ArrowUpRightIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import type * as React from "react";

import { MediaImage } from "@/components/shared/media-image";
import type { CategoryDoor } from "@/features/catalog/lib/category-doors";
import { toneCss } from "@/features/catalog/lib/tone";
import { Link } from "@/i18n/navigation";
import type { Collection } from "@/types/catalog";

const TILE_SIZES = "160px";

/**
 * The header's two panels (server-rendered, shown by `PrimaryNav`): real photographs of the
 * catalogue as links. Shop: one tinted tile per category (the shop doors' photographs) after an
 * "All pieces" tile. Collections: one tile per collection with its own editorial photograph.
 */
export function ShopPanel({ doors, total }: { doors: CategoryDoor[]; total: number }) {
  const t = useTranslations("Header");
  const tCategory = useTranslations("Categories");
  const format = useFormatter();
  return (
    <div className="hd-panel-inner">
      <p className="hd-panel-kicker type-label">{t("shopKicker")}</p>
      <ul className="hd-tiles" role="list">
        <li style={{ "--i": 0 } as React.CSSProperties}>
          <Link href="/shop" className="hd-tile hd-tile-all">
            <span className="hd-tile-count" aria-hidden="true">
              {format.number(total)}
            </span>
            <span className="hd-tile-name">{t("shopAll")}</span>
            <span className="hd-tile-note">{t("shopAllNote")}</span>
            <ArrowUpRightIcon aria-hidden="true" className="hd-tile-arrow" />
          </Link>
        </li>
        {doors.map((door, i) => (
          <li
            key={door.category}
            style={
              {
                "--i": i + 1,
                "--tone": door.hex ? toneCss(door.hex) : undefined,
              } as React.CSSProperties
            }
          >
            <Link href={`/shop/${door.category}`} className="hd-tile">
              <span aria-hidden="true" className="hd-tile-photo">
                {door.image ? (
                  <MediaImage image={{ ...door.image, alt: "" }} sizes={TILE_SIZES} />
                ) : null}
              </span>
              <span className="hd-tile-name">{tCategory(door.category)}</span>
              <ArrowUpRightIcon aria-hidden="true" className="hd-tile-arrow" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CollectionsPanel({ collections }: { collections: Collection[] }) {
  const t = useTranslations("Header");
  const tCollections = useTranslations("Collections");
  const format = useFormatter();
  return (
    <div className="hd-panel-inner">
      <p className="hd-panel-kicker type-label">{t("collectionsKicker")}</p>
      <ul className="hd-tiles hd-tiles-wide" role="list">
        <li style={{ "--i": 0 } as React.CSSProperties}>
          <Link href="/collections" className="hd-tile hd-tile-all">
            <span className="hd-tile-count" aria-hidden="true">
              {format.number(collections.length)}
            </span>
            <span className="hd-tile-name">{t("collectionsAll")}</span>
            <span className="hd-tile-note">{t("collectionsAllNote")}</span>
            <ArrowUpRightIcon aria-hidden="true" className="hd-tile-arrow" />
          </Link>
        </li>
        {collections.map((collection, i) => (
          <li key={collection.id} style={{ "--i": i + 1 } as React.CSSProperties}>
            <Link href={`/collections/${collection.slug}`} className="hd-tile hd-tile-wide">
              <span aria-hidden="true" className="hd-tile-photo">
                <MediaImage image={{ ...collection.heroImage, alt: "" }} sizes="240px" />
              </span>
              <span className="hd-tile-name">{collection.name}</span>
              <span className="hd-tile-note">{collection.season ?? tCollections("evergreen")}</span>
              <ArrowUpRightIcon aria-hidden="true" className="hd-tile-arrow" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
