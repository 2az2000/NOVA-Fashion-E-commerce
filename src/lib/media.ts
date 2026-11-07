import {
  type PlaceholderShape,
  placeholderShapes,
  type ProductImageType,
  productImageTypes,
} from "@/types/media";

const PREFIX = "placeholder:";

/** `placeholder:{shape}/{type}` — the URL scheme for in-code placeholder art (D-018). */
export function placeholderUrl(shape: PlaceholderShape, type: ProductImageType): string {
  return `${PREFIX}${shape}/${type}`;
}

export function isPlaceholderUrl(url: string): boolean {
  return url.startsWith(PREFIX);
}

/** Parses a placeholder URL; unknown shapes or views return `null` (rendered as a neutral well). */
export function parsePlaceholderUrl(
  url: string,
): { shape: PlaceholderShape; type: ProductImageType } | null {
  if (!isPlaceholderUrl(url)) return null;
  const [shape, type] = url.slice(PREFIX.length).split("/");
  const knownShape = placeholderShapes.find((candidate) => candidate === shape);
  const knownType = productImageTypes.find((candidate) => candidate === type);
  return knownShape && knownType ? { shape: knownShape, type: knownType } : null;
}
