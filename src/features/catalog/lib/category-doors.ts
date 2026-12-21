import type { Product, ProductCategory, ProductImage } from "@/types/catalog";
import { productCategories } from "@/types/catalog";

import { defaultColorId } from "./availability";
import { isListed } from "./filter";
import { cardImages } from "./gallery";

/**
 * The shop header's category doors (D-047): one real product photograph per category, from the
 * most popular piece that has a front photograph, with the colour it is shown in (the door's
 * tone). Never an editorial photograph. A category with no photographed piece still gets a door
 * (`image: null`), so the row always lists every category the catalogue has.
 */

export interface CategoryDoor {
  category: ProductCategory;
  image: ProductImage | null;
  /** Swatch hex of the colour on show; feeds `toneCss()`. */
  hex: string | null;
}

export function categoryDoors(products: Product[]): CategoryDoor[] {
  const listed = products.filter(isListed);
  const seen = new Set<string>();
  return productCategories.flatMap((category): CategoryDoor[] => {
    const pieces = listed
      .filter((product) => product.category === category)
      .sort((a, b) => b.popularity - a.popularity || a.name.localeCompare(b.name));
    if (pieces.length === 0) return [];
    for (const product of pieces) {
      const colorId = defaultColorId(product);
      const { primary } = cardImages(product, colorId);
      if (!primary || seen.has(primary.url)) continue;
      seen.add(primary.url);
      const hex = product.colors.find((color) => color.id === colorId)?.hex ?? null;
      return [{ category, image: primary, hex }];
    }
    return [{ category, image: null, hex: null }];
  });
}
