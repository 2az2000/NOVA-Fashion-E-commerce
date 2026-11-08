import { useTranslations } from "next-intl";

import { MediaImage } from "@/components/shared/media-image";
import { defaultColorId } from "@/features/catalog/lib/availability";
import { cardImages } from "@/features/catalog/lib/gallery";
import { Link } from "@/i18n/navigation";
import type { CategoryTile } from "@/types/content";

/** Six photographic tiles into `/shop/[category]`, right after the hero: commerce first. */
export function CategoryExplorer({ tiles }: { tiles: CategoryTile[] }) {
  const t = useTranslations("Home.categories");
  const tCategory = useTranslations("Categories");
  return (
    <section
      id="categories"
      tabIndex={-1}
      aria-label={t("title")}
      className="relative pt-8 pb-section outline-none lg:pt-10"
    >
      <ul className="nv-grid gap-y-6" role="list">
        {tiles.map((tile) => {
          const { primary } = cardImages(tile.product, defaultColorId(tile.product));
          return (
            <li key={tile.category} className="col-span-2 md:col-span-2 lg:col-span-2">
              <Link href={`/shop/${tile.category}`} className="group flex flex-col gap-3">
                <span className="relative block aspect-[4/5] overflow-hidden bg-panel">
                  {primary ? (
                    <span aria-hidden="true">
                      <MediaImage
                        image={{ ...primary, alt: "" }}
                        sizes="(min-width: 1024px) 16vw, (min-width: 768px) 25vw, 50vw"
                        className="transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
                      />
                    </span>
                  ) : null}
                </span>
                <span className="flex items-baseline justify-between gap-2">
                  <span className="type-product underline-offset-4 group-hover:underline">
                    {tCategory(tile.category)}
                  </span>
                  <span className="type-micro text-muted-foreground">
                    {t("count", { count: tile.count })}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
