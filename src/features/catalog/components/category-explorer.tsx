import { useTranslations } from "next-intl";

import { SectionHeader } from "@/components/shared/section-header";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { defaultColorId } from "@/features/catalog/lib/availability";
import { cardImages } from "@/features/catalog/lib/gallery";
import { Link } from "@/i18n/navigation";
import type { CategoryTile } from "@/types/content";

import { CategoryCarousel, type CarouselItem } from "./category-carousel";

/**
 * Shop by category, directly under the hero: a 3D carousel of arched photographs (CategoryCarousel).
 * The top of the section picks up where the hero's backdrop ends, so the page reads as one scene.
 */
export function CategoryExplorer({ tiles }: { tiles: CategoryTile[] }) {
  const t = useTranslations("Home.categories");
  const tCategory = useTranslations("Categories");

  const items = tiles.flatMap((tile): CarouselItem[] => {
    const image = cardImages(tile.product, defaultColorId(tile.product)).primary;
    if (!image) return [];
    return [
      {
        category: tile.category,
        href: `/shop/${tile.category}`,
        label: tCategory(tile.category),
        countLabel: t("count", { count: tile.count }),
        image,
      },
    ];
  });

  return (
    <section
      id="categories"
      tabIndex={-1}
      aria-labelledby="categories-title"
      className="relative pt-section pb-section outline-none"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-56 bg-linear-to-b from-hero-deep to-background"
      />
      <div className="relative">
        <SectionHeader
          id="categories-title"
          kicker={t("kicker")}
          title={t("title")}
          meta={
            <Link href="/shop" className={buttonVariants({ variant: "link", size: "inline" })}>
              {t("shopAll")} <ButtonArrow />
            </Link>
          }
        />
        <CategoryCarousel items={items} />
      </div>
    </section>
  );
}
