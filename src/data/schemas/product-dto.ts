import { z } from "zod";

/**
 * DTO schemas mirror what a commerce API would return (snake_case, minor-unit money).
 * Mock records are validated with the same schemas a real API client would use.
 */

export const mediaDtoSchema = z.object({
  url: z.string().startsWith("/"),
  alt: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  is_concept: z.boolean(),
});

export const productMediaDtoSchema = mediaDtoSchema.extend({
  view: z.enum(["front", "back", "detail"]),
});

export const moneyDtoSchema = z.object({
  amount_minor: z.number().int().nonnegative(),
  currency: z.enum(["USD", "EUR"]),
});

export const productDtoSchema = z.object({
  id: z.string().min(1),
  handle: z.string().regex(/^[a-z0-9-]+$/),
  code: z.string().regex(/^N-\d{2}$/),
  title: z.string().min(1),
  category: z.enum(["outerwear", "tops", "bottoms"]),
  price: moneyDtoSchema,
  description: z.string().min(1),
  garment_model: z.enum(["parka", "hoodie", "trouser", "gilet"]),
  is_concept: z.boolean(),
  featured_rank: z.number().int().positive().nullable(),
  specs: z.array(z.object({ key: z.string().min(1), value: z.string().min(1) })),
  colors: z
    .array(
      z.object({
        id: z.enum(["void", "graphite", "silver"]),
        name: z.string().min(1),
        swatch_hex: z.string().regex(/^#[0-9a-f]{6}$/i),
        media: z.array(productMediaDtoSchema).min(1),
      }),
    )
    .min(1),
  sizes: z
    .array(
      z.object({
        code: z.enum(["XS", "S", "M", "L", "XL", "XXL"]),
        in_stock: z.boolean(),
      }),
    )
    .min(1),
});

export type MediaDto = z.infer<typeof mediaDtoSchema>;
export type ProductDto = z.infer<typeof productDtoSchema>;
export type ProductDtoInput = z.input<typeof productDtoSchema>;
