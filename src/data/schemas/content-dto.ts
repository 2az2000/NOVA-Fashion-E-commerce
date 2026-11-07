import { z } from "zod";

import { mediaDtoSchema } from "./product-dto";

const specDtoSchema = z.object({ key: z.string().min(1), value: z.string().min(1) });

export const heroDtoSchema = z.object({
  kicker: z.string().min(1),
  headline: z.tuple([z.string().min(1), z.string().min(1)]),
  support: z.string().min(1),
  product_handle: z.string().min(1),
});

export const collectionDtoSchema = z.object({
  handle: z.string().regex(/^[a-z0-9-]+$/),
  chapter: z.string().regex(/^\d{2}$/),
  title: z.string().min(1),
  season: z.string().min(1),
  statement: z.string().min(1),
  description: z.string().min(1),
  key_media: mediaDtoSchema,
  detail_media: mediaDtoSchema,
  specs: z.array(specDtoSchema),
});

export const campaignDtoSchema = z.object({
  title: z.string().min(1),
  kicker: z.string().min(1),
  statement: z.string().min(1),
  looks: z
    .array(
      z.object({
        id: z.string().min(1),
        index: z.number().int().positive(),
        title: z.string().min(1),
        caption: z.string().min(1),
        media: mediaDtoSchema,
        product_handles: z.array(z.string().min(1)).min(1),
      }),
    )
    .min(1),
  film: z.object({
    title: z.string().min(1),
    poster: mediaDtoSchema,
    src: z.string().nullable(),
    duration_label: z.string().min(1),
  }),
});

export type HeroDto = z.infer<typeof heroDtoSchema>;
export type HeroDtoInput = z.input<typeof heroDtoSchema>;
export type CollectionDto = z.infer<typeof collectionDtoSchema>;
export type CollectionDtoInput = z.input<typeof collectionDtoSchema>;
export type CampaignDto = z.infer<typeof campaignDtoSchema>;
export type CampaignDtoInput = z.input<typeof campaignDtoSchema>;
