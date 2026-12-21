import { defaultColorId } from "@/features/catalog/lib/availability";
import { cardImages } from "@/features/catalog/lib/gallery";
import { toneCss } from "@/features/catalog/lib/tone";
import type { Product } from "@/types/catalog";
import type { Money } from "@/types/commerce";

/** Where a pin's product tile opens relative to the pin: toward the side of the photograph with more room. */
export type TilePlacement = { side: "start" | "end"; level: "above" | "below" };

/**
 * Pin coordinates are percentages of a photograph that is never mirrored, so "start" and "end" here are
 * the photograph's own left and right.
 */
export function tilePlacement(x: number, y: number): TilePlacement {
  return { side: x <= 50 ? "end" : "start", level: y <= 50 ? "below" : "above" };
}

/** What the Shop the look board needs from a product: small enough to cross to the client. */
export interface LookPin {
  id: string;
  slug: string;
  name: string;
  price: Money;
  compareAt?: Money;
  colorName?: string;
  /** The card tint of the colour on show (`toneCss`). */
  tone?: string;
  image?: { url: string; width?: number; height?: number };
  x: number;
  y: number;
  placement: TilePlacement;
}

export function toLookPin(pin: { product: Product; x: number; y: number }): LookPin {
  const { product, x, y } = pin;
  const colorId = defaultColorId(product);
  const color = product.colors.find((c) => c.id === colorId) ?? product.colors[0];
  const { primary } = cardImages(product, colorId);
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    compareAt: product.compareAtPrice,
    colorName: color?.name,
    tone: color ? toneCss(color.hex) : undefined,
    image: primary ? { url: primary.url, width: primary.width, height: primary.height } : undefined,
    x,
    y,
    placement: tilePlacement(x, y),
  };
}
