import { useTranslations } from "next-intl";

import { FrameCorners } from "@/components/shared/frame-corners";
import { MediaImage } from "@/components/shared/media-image";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeader } from "@/components/shared/section-header";
import { defaultColorId } from "@/features/catalog/lib/availability";
import { cardImages } from "@/features/catalog/lib/gallery";
import { Link } from "@/i18n/navigation";
import type { CategoryTile } from "@/types/content";

/**
 * Ø4 — Category explorer: six indexed tiles into `/shop/[category]`. Each tile borrows the
 * category's most popular piece as its (placeholder) art; the link text carries the meaning.
 */
export function CategoryExplorer({ tiles }: { tiles: CategoryTile[] }) {
  const t = useTranslations("Home.categories");
  const tCategory = useTranslations("Categories");
  return (
    <section
      id="categories"
      tabIndex={-1}
      aria-labelledby="categories-title"
      className="relative bg-background-alt py-section outline-none"
    >
      <Reveal>
        <SectionHeader
          id="categories-title"
          index="Ø4"
          kicker={t("kicker")}
          title={[t("title")]}
          size="lg"
        />
      </Reveal>
      <ul className="nv-grid mt-12 gap-y-[var(--nv-gutter)] lg:mt-20" role="list">
        {tiles.map((tile, i) => {
          const colorId = defaultColorId(tile.product);
          const { primary } = cardImages(tile.product, colorId);
          const color = tile.product.colors.find((c) => c.id === colorId);
          return (
            <li key={tile.category} className="col-span-2 md:col-span-4 lg:col-span-4">
              <Link
                href={`/shop/${tile.category}`}
                className="group/frame relative flex aspect-[4/3] flex-col justify-between overflow-hidden border border-border bg-panel p-4 outline-none focus-visible:border-accent md:p-6"
              >
                {primary ? (
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 end-0 w-3/5 opacity-70 transition-[opacity,transform] duration-500 ease-out-soft group-hover/frame:scale-[1.03] group-hover/frame:opacity-100"
                  >
                    <MediaImage
                      image={primary}
                      tint={color?.hex}
                      sizes="(min-width: 1024px) 20vw, 30vw"
                      compact
                    />
                  </div>
                ) : null}
                <FrameCorners className="m-2" />
                <span aria-hidden="true" className="relative type-label text-subtle-foreground">
                  Ø{i + 1}
                </span>
                <span className="relative flex flex-col gap-1">
                  <span className="type-heading transition-colors group-hover/frame:text-accent">
                    {tCategory(tile.category)}
                  </span>
                  <span className="type-label text-muted-foreground">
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
