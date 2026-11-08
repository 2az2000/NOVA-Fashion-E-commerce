import { z } from "zod";

import { imageDtoSchema, localizedSchema } from "./catalog-dto";

/** Editorial content DTOs (CMS-like). Localised `{ en, fa }`; products referenced by handle. */

const handleSchema = z.string().regex(/^[a-z0-9-]+$/);

export const heroDtoSchema = z.object({
  kicker: localizedSchema,
  headline: z.tuple([localizedSchema, localizedSchema]),
  support: localizedSchema,
  image: imageDtoSchema,
  product_handle: handleSchema,
  collection_handle: handleSchema,
});

export const campaignDtoSchema = z.object({
  title: localizedSchema,
  kicker: localizedSchema,
  statement: localizedSchema,
  looks: z
    .array(
      z.object({
        id: z.string().min(1),
        index: z.number().int().positive(),
        title: localizedSchema,
        caption: localizedSchema,
        media: imageDtoSchema,
        product_handles: z.array(handleSchema).min(1),
      }),
    )
    .min(1),
  shop_the_look: z.object({
    kicker: localizedSchema,
    title: localizedSchema,
    body: localizedSchema,
    image: imageDtoSchema,
    pins: z
      .array(
        z.object({
          product_handle: handleSchema,
          x: z.number().min(0).max(100),
          y: z.number().min(0).max(100),
        }),
      )
      .min(1),
  }),
});

export const brandStoryDtoSchema = z.object({
  kicker: localizedSchema,
  title: localizedSchema,
  paragraphs: z.array(localizedSchema).min(1),
  principles: z.array(z.object({ title: localizedSchema, body: localizedSchema })).min(1),
  image: imageDtoSchema,
});

export type HeroDto = z.infer<typeof heroDtoSchema>;
export type HeroDtoInput = z.input<typeof heroDtoSchema>;
export type CampaignDto = z.infer<typeof campaignDtoSchema>;
export type CampaignDtoInput = z.input<typeof campaignDtoSchema>;
export type BrandStoryDto = z.infer<typeof brandStoryDtoSchema>;
export type BrandStoryDtoInput = z.input<typeof brandStoryDtoSchema>;
