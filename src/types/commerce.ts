/** Commerce domain models. UI consumes these only — never DTOs or mock records. */

export type CurrencyCode = "USD" | "EUR";

export interface Money {
  /** Integer amount in minor units (cents). */
  amountMinor: number;
  currency: CurrencyCode;
}

export interface MediaAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** True for concept renders / temporary imagery — must be labelled in UI. */
  isConcept: boolean;
}

export type ProductView = "front" | "back" | "detail";

export interface ProductMedia extends MediaAsset {
  view: ProductView;
}

export type ColorwayId = "void" | "graphite" | "silver";

export interface ProductColor {
  id: ColorwayId;
  name: string;
  /** Swatch colour supplied by the catalogue (data, not a design token). */
  swatchHex: string;
  media: ProductMedia[];
}

export type SizeId = "XS" | "S" | "M" | "L" | "XL" | "XXL";

export interface SizeOption {
  id: SizeId;
  available: boolean;
}

export type ProductCategory = "Outerwear" | "Tops" | "Bottoms";

/** Which procedural/3D garment represents the product (garments feature). */
export type GarmentModelId = "parka" | "hoodie" | "trouser" | "gilet";

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  /** Brand code, e.g. "N-01". */
  code: string;
  name: string;
  category: ProductCategory;
  price: Money;
  description: string;
  specs: ProductSpec[];
  colors: ProductColor[];
  sizes: SizeOption[];
  garmentModel: GarmentModelId;
  isConcept: boolean;
}

export interface CartLine {
  /** `${productId}:${colorId}:${sizeId}` */
  key: string;
  productId: string;
  slug: string;
  code: string;
  name: string;
  colorId: ColorwayId;
  colorName: string;
  sizeId: SizeId;
  unitPrice: Money;
  image: MediaAsset | null;
  quantity: number;
}
