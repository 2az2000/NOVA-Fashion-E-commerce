import type { Locale } from "@/config/i18n";
import type {
  CollectionDto,
  CouponDto,
  ImageDto,
  LocalizedDto,
  MoneyDto,
  ProductDto,
  ReviewDto,
  SizeGuideDto,
} from "@/data/schemas/catalog-dto";
import type { Collection, Coupon, Product, ProductImage, Review, SizeGuide } from "@/types/catalog";
import type { Money } from "@/types/commerce";
import type { MediaImageData } from "@/types/media";

/** DTO → domain. Localised fields resolve to one locale here, so UI never sees `{ en, fa }`. */

export const resolve = (value: LocalizedDto, locale: Locale): string => value[locale];

const money = (dto: MoneyDto): Money => ({ amountMinor: dto.amount_minor, currency: dto.currency });

export function mapImage(dto: ImageDto, locale: Locale): MediaImageData {
  return {
    url: dto.url,
    alt: resolve(dto.alt, locale),
    source: dto.source,
    license: dto.license,
    attribution: dto.attribution,
    width: dto.width,
    height: dto.height,
  };
}

export function mapProduct(dto: ProductDto, locale: Locale): Product {
  const subtitle = dto.subtitle ? resolve(dto.subtitle, locale) : undefined;
  const description = resolve(dto.description, locale);
  const images: ProductImage[] = dto.images
    .map((image) => ({
      ...mapImage(image, locale),
      id: image.id,
      type: image.type,
      colorId: image.color_id,
      sortOrder: image.sort_order,
      isPrimary: image.is_primary,
    }))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return {
    id: dto.id,
    slug: dto.handle,
    code: dto.code,
    name: dto.title,
    subtitle,
    description,
    category: dto.category,
    collectionIds: dto.collection_ids,
    status: dto.status,
    featured: dto.featured,
    isNew: dto.is_new,
    isBestSeller: dto.is_best_seller,
    popularity: dto.popularity,
    price: money(dto.price),
    compareAtPrice: dto.compare_at_price ? money(dto.compare_at_price) : undefined,
    materials: dto.materials.map((item) => resolve(item, locale)),
    fit: dto.fit ? resolve(dto.fit, locale) : undefined,
    careInstructions: dto.care.map((item) => resolve(item, locale)),
    colors: dto.colors.map((color) => ({
      id: color.id,
      name: resolve(color.name, locale),
      hex: color.hex,
    })),
    sizes: dto.sizes,
    images,
    variants: dto.variants.map((variant) => ({
      id: variant.id,
      sku: variant.sku,
      colorId: variant.color_id,
      size: variant.size,
      price: variant.price ? money(variant.price) : undefined,
      stock: variant.stock,
    })),
    sizeGuideId: dto.size_guide_id,
    tags: dto.tags,
    rail: dto.rail
      ? {
          front: dto.rail.front,
          back: dto.rail.back,
          side: dto.rail.side,
          garment: dto.rail.garment,
          hanger: dto.rail.hanger,
          sourceImageId: dto.rail.source_image_id,
        }
      : undefined,
    seo: {
      title: subtitle ? `${dto.title} — ${subtitle}` : dto.title,
      description,
      keywords: [...dto.tags, ...(dto.keywords?.[locale] ?? [])],
      ogImage: images[0]?.url,
    },
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

export function mapCollection(
  dto: CollectionDto,
  locale: Locale,
  productIds: string[],
): Collection {
  return {
    id: dto.id,
    slug: dto.handle,
    name: resolve(dto.title, locale),
    chapter: dto.chapter,
    season: dto.season ? resolve(dto.season, locale) : undefined,
    statement: resolve(dto.statement, locale),
    description: resolve(dto.description, locale),
    heroImage: mapImage(dto.hero_image, locale),
    detailImage: mapImage(dto.detail_image, locale),
    specs: dto.specs.map((spec) => ({
      label: resolve(spec.key, locale),
      value: resolve(spec.value, locale),
    })),
    productIds,
  };
}

export function mapSizeGuide(dto: SizeGuideDto, locale: Locale): SizeGuide {
  return {
    id: dto.id,
    category: dto.category,
    unit: dto.unit,
    columns: dto.columns.map((column) => resolve(column, locale)),
    rows: dto.rows,
    notes: dto.notes.map((note) => resolve(note, locale)),
  };
}

export function mapReview(dto: ReviewDto, locale: Locale): Review {
  return {
    id: dto.id,
    productId: dto.product_id,
    rating: dto.rating,
    title: resolve(dto.title, locale),
    body: resolve(dto.body, locale),
    author: dto.author,
    createdAt: dto.created_at,
    isSample: dto.is_sample,
  };
}

export function mapCoupon(dto: CouponDto): Coupon {
  return {
    code: dto.code,
    kind: dto.kind,
    value: dto.value,
    minSubtotal: dto.min_subtotal ? money(dto.min_subtotal) : undefined,
    active: dto.active,
  };
}
