import type { Product, ProductImage } from "@/types/catalog";

/**
 * Gallery for a selected colour (docs/DATA_MODEL.md §2): that colour's images first, then
 * colour-agnostic images, each by `sortOrder`. Images of other colours are excluded. A colour
 * without its own images falls back to the primary colour's set so the gallery is never empty.
 */
export function galleryImages(product: Product, colorId: string | undefined): ProductImage[] {
  const bySort = (a: ProductImage, b: ProductImage) => a.sortOrder - b.sortOrder;
  const generic = product.images.filter((image) => !image.colorId).sort(bySort);
  const forColor = (id: string | undefined) =>
    product.images.filter((image) => id !== undefined && image.colorId === id).sort(bySort);

  let own = forColor(colorId);
  if (own.length === 0) {
    const primaryColor = product.images.find((image) => image.isPrimary)?.colorId;
    own = forColor(primaryColor);
  }
  return [...own, ...generic];
}

/** Card imagery: the colour's front view plus a secondary (back) view for hover. */
export function cardImages(
  product: Product,
  colorId: string | undefined,
): { primary: ProductImage | undefined; secondary: ProductImage | undefined } {
  const gallery = galleryImages(product, colorId).filter((image) => image.type !== "editorial");
  const primary = gallery.find((image) => image.type === "front") ?? gallery[0];
  const secondary = gallery.find((image) => image.type === "back" && image !== primary);
  return { primary, secondary };
}
