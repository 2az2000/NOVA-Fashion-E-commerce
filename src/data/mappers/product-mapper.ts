import type { MediaDto, ProductDto } from "@/data/schemas/product-dto";
import type { MediaAsset, Product, ProductCategory } from "@/types/commerce";

const CATEGORY: Record<ProductDto["category"], ProductCategory> = {
  outerwear: "Outerwear",
  tops: "Tops",
  bottoms: "Bottoms",
};

export function mapMedia(dto: MediaDto): MediaAsset {
  return {
    src: dto.url,
    alt: dto.alt,
    width: dto.width,
    height: dto.height,
    isConcept: dto.is_concept,
  };
}

export function mapProduct(dto: ProductDto): Product {
  return {
    id: dto.id,
    slug: dto.handle,
    code: dto.code,
    name: dto.title,
    category: CATEGORY[dto.category],
    price: { amountMinor: dto.price.amount_minor, currency: dto.price.currency },
    description: dto.description,
    specs: dto.specs.map((spec) => ({ label: spec.key, value: spec.value })),
    colors: dto.colors.map((color) => ({
      id: color.id,
      name: color.name,
      swatchHex: color.swatch_hex,
      media: color.media.map((item) => ({ ...mapMedia(item), view: item.view })),
    })),
    sizes: dto.sizes.map((size) => ({ id: size.code, available: size.in_stock })),
    garmentModel: dto.garment_model,
    isConcept: dto.is_concept,
  };
}
