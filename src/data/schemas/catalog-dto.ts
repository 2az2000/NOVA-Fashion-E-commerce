import { z } from "zod";

import { railGarments, railHangers } from "@/types/catalog";
import { productImageTypes } from "@/types/media";

/**
 * Catalogue DTOs — the shape a commerce API would return (snake_case, minor-unit money,
 * localised `{ en, fa }` strings). Mock records are validated with the same schemas an API
 * client would use (docs/DATA_MODEL.md, D-019).
 */

export const localizedSchema = z.object({ en: z.string().min(1), fa: z.string().min(1) });

export const moneyDtoSchema = z.object({
  amount_minor: z.number().int().nonnegative(),
  currency: z.enum(["USD", "EUR"]),
});

export const categorySchema = z.enum([
  "hoodies",
  "tshirts",
  "pants",
  "jackets",
  "accessories",
  "shoes",
]);

const imageUrlSchema = z.string().refine((url) => url.startsWith("/"), {
  error: "image url must be a site path",
});

export const imageDtoSchema = z
  .object({
    url: imageUrlSchema,
    alt: localizedSchema,
    source: z.enum(["owned", "licensed"]),
    license: z.string().min(1).optional(),
    attribution: z.string().min(1).optional(),
    width: z.number().int().positive().optional(),
    height: z.number().int().positive().optional(),
  })
  .refine((image) => image.source !== "licensed" || image.license, {
    error: "licensed images need a license (ASSETS.md §7)",
  });

export const productImageDtoSchema = z.intersection(
  imageDtoSchema,
  z.object({
    id: z.string().min(1),
    type: z.enum(productImageTypes),
    color_id: z.string().min(1).optional(),
    sort_order: z.number().int().nonnegative(),
    is_primary: z.boolean(),
  }),
);

export const railDtoSchema = z.object({
  front: imageUrlSchema,
  back: imageUrlSchema.optional(),
  side: imageUrlSchema.optional(),
  garment: z.enum(railGarments),
  hanger: z.enum(railHangers),
  source_image_id: z.string().min(1),
});

export const variantDtoSchema = z.object({
  id: z.string().startsWith("var_"),
  sku: z.string().regex(/^N\d{2}-[A-Z]{3}-[A-Z0-9]+$/),
  color_id: z.string().min(1),
  size: z.string().min(1).nullable(),
  price: moneyDtoSchema.optional(),
  stock: z.number().int().nonnegative(),
});

export const productDtoSchema = z
  .object({
    id: z.string().startsWith("prd_"),
    handle: z.string().regex(/^[a-z0-9-]+$/),
    code: z.string().regex(/^N-\d{2}$/),
    title: z.string().min(1),
    subtitle: localizedSchema.optional(),
    description: localizedSchema,
    category: categorySchema,
    collection_ids: z.array(z.string().startsWith("col_")),
    status: z.enum(["draft", "active", "archived"]),
    featured: z.boolean(),
    is_new: z.boolean(),
    is_best_seller: z.boolean(),
    popularity: z.number().int().min(0).max(100),
    price: moneyDtoSchema,
    compare_at_price: moneyDtoSchema.optional(),
    materials: z.array(localizedSchema),
    fit: localizedSchema.optional(),
    care: z.array(localizedSchema),
    colors: z
      .array(
        z.object({
          id: z.string().regex(/^[a-z]+$/),
          name: localizedSchema,
          hex: z.string().regex(/^#[0-9a-f]{6}$/i),
        }),
      )
      .min(1),
    sizes: z.array(z.string().min(1)),
    variants: z.array(variantDtoSchema).min(1),
    images: z.array(productImageDtoSchema).min(1),
    size_guide_id: z.string().startsWith("sg_").optional(),
    rail: railDtoSchema.optional(),
    tags: z.array(z.string().min(1)),
    keywords: z.object({ en: z.array(z.string()), fa: z.array(z.string()) }).optional(),
    created_at: z.iso.datetime(),
    updated_at: z.iso.datetime(),
  })
  .superRefine((product, ctx) => {
    const colorIds = new Set(product.colors.map((color) => color.id));
    const expectedSizes: (string | null)[] = product.sizes.length > 0 ? product.sizes : [null];
    const seen = new Set<string>();
    product.variants.forEach((variant, i) => {
      if (!colorIds.has(variant.color_id)) {
        ctx.addIssue({
          code: "custom",
          path: ["variants", i, "color_id"],
          message: "unknown colour",
        });
      }
      if (!expectedSizes.includes(variant.size)) {
        ctx.addIssue({
          code: "custom",
          path: ["variants", i, "size"],
          message: "size not in sizes",
        });
      }
      const key = `${variant.color_id}/${variant.size}`;
      if (seen.has(key)) {
        ctx.addIssue({
          code: "custom",
          path: ["variants", i],
          message: `duplicate variant ${key}`,
        });
      }
      seen.add(key);
    });
    for (const color of colorIds) {
      for (const size of expectedSizes) {
        if (!seen.has(`${color}/${size}`)) {
          ctx.addIssue({
            code: "custom",
            path: ["variants"],
            message: `missing variant ${color}/${size}`,
          });
        }
      }
    }
    product.images.forEach((image, i) => {
      if (image.color_id && !colorIds.has(image.color_id)) {
        ctx.addIssue({
          code: "custom",
          path: ["images", i, "color_id"],
          message: "unknown colour",
        });
      }
    });
    if (
      product.rail &&
      !product.images.some((image) => image.id === product.rail?.source_image_id)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["rail", "source_image_id"],
        message: "rail source must be one of the product's images",
      });
    }
    if (product.images.filter((image) => image.is_primary).length !== 1) {
      ctx.addIssue({ code: "custom", path: ["images"], message: "exactly one primary image" });
    }
    if (
      product.compare_at_price &&
      product.compare_at_price.amount_minor <= product.price.amount_minor
    ) {
      ctx.addIssue({ code: "custom", path: ["compare_at_price"], message: "must exceed price" });
    }
  });

export const collectionDtoSchema = z.object({
  id: z.string().startsWith("col_"),
  handle: z.string().regex(/^[a-z0-9-]+$/),
  title: localizedSchema,
  chapter: z
    .string()
    .regex(/^\d{2}$/)
    .optional(),
  season: localizedSchema.optional(),
  statement: localizedSchema,
  description: localizedSchema,
  hero_image: imageDtoSchema,
  detail_image: imageDtoSchema,
  specs: z.array(z.object({ key: localizedSchema, value: localizedSchema })),
  sort_order: z.number().int().nonnegative(),
});

export const sizeGuideDtoSchema = z
  .object({
    id: z.string().startsWith("sg_"),
    category: categorySchema,
    unit: z.literal("cm"),
    columns: z.array(localizedSchema).min(1),
    rows: z.array(z.object({ size: z.string().min(1), values: z.array(z.string().min(1)) })).min(1),
    notes: z.array(localizedSchema),
  })
  .refine((guide) => guide.rows.every((row) => row.values.length === guide.columns.length), {
    error: "every row needs one value per column",
  });

export const reviewDtoSchema = z.object({
  id: z.string().startsWith("rev_"),
  product_id: z.string().startsWith("prd_"),
  rating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  title: localizedSchema,
  body: localizedSchema,
  author: z.string().min(1),
  created_at: z.iso.datetime(),
  is_sample: z.literal(true),
});

export const couponDtoSchema = z.object({
  code: z.string().regex(/^[A-Z0-9]+$/),
  kind: z.enum(["percent", "fixed"]),
  value: z.number().int().positive(),
  min_subtotal: moneyDtoSchema.optional(),
  active: z.boolean(),
});

export type LocalizedDto = z.infer<typeof localizedSchema>;
export type MoneyDto = z.infer<typeof moneyDtoSchema>;
export type ImageDto = z.infer<typeof imageDtoSchema>;
export type ProductDto = z.infer<typeof productDtoSchema>;
export type ProductDtoInput = z.input<typeof productDtoSchema>;
export type CollectionDto = z.infer<typeof collectionDtoSchema>;
export type CollectionDtoInput = z.input<typeof collectionDtoSchema>;
export type SizeGuideDto = z.infer<typeof sizeGuideDtoSchema>;
export type SizeGuideDtoInput = z.input<typeof sizeGuideDtoSchema>;
export type ReviewDto = z.infer<typeof reviewDtoSchema>;
export type ReviewDtoInput = z.input<typeof reviewDtoSchema>;
export type CouponDto = z.infer<typeof couponDtoSchema>;
export type CouponDtoInput = z.input<typeof couponDtoSchema>;
