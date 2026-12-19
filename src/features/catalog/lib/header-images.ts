import type { Product, ProductCategory, ProductImage } from "@/types/catalog";
import { productCategories } from "@/types/catalog";

import { defaultColorId } from "./availability";
import { isListed } from "./filter";
import { cardImages } from "./gallery";

/**
 * Photographs for the shop header's parallax layers (D-036). Always real product photographs:
 * the shop shows one piece per category (the most popular of each, in catalogue order) so the header
 * reads as the whole range; a category page shows its own most popular pieces. Never an editorial
 * photograph, never the same photograph twice, and fewer than `limit` when there are fewer.
 */
export function shopHeaderImages(
  products: Product[],
  category?: ProductCategory,
  limit = 5,
): ProductImage[] {
  const byPopularity = (a: Product, b: Product) => b.popularity - a.popularity;
  const listed = products.filter(isListed);
  const ordered = category
    ? listed.filter((product) => product.category === category).sort(byPopularity)
    : productCategories.flatMap((name) => {
        const [top] = listed.filter((product) => product.category === name).sort(byPopularity);
        return top ? [top] : [];
      });

  const seen = new Set<string>();
  const images: ProductImage[] = [];
  for (const product of ordered) {
    const { primary } = cardImages(product, defaultColorId(product));
    if (!primary || seen.has(primary.url)) continue;
    seen.add(primary.url);
    images.push(primary);
    if (images.length === limit) break;
  }
  return images;
}
