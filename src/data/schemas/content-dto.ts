import { z } from "zod";

import { imageDtoSchema, localizedSchema } from "./catalog-dto";

/** Editorial content DTOs (CMS-like). Localised `{ en, fa }`; products referenced by handle. */

const handleSchema = z.string().regex(/^[a-z0-9-]+$/);

export const heroDtoSchema = z.object({
  kicker: localizedSchema,
  headline: z.tuple([localizedSchema, localizedSchema]),
  support: localizedSchema,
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
  film: z.object({
    title: localizedSchema,
    poster: imageDtoSchema,
    src: z.string().nullable(),
    duration_label: z.string().regex(/^\d{2}:\d{2}$/),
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
