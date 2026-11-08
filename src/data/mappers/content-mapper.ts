import type { Locale } from "@/config/i18n";
import type { CampaignRecord, HeroCopy } from "@/data/repositories/types";
import type { BrandStoryDto, CampaignDto, HeroDto } from "@/data/schemas/content-dto";
import type { BrandStory } from "@/types/content";

import { mapImage, resolve } from "./catalog-mapper";

export function mapHero(dto: HeroDto, locale: Locale): HeroCopy {
  return {
    kicker: resolve(dto.kicker, locale),
    headline: [resolve(dto.headline[0], locale), resolve(dto.headline[1], locale)],
    support: resolve(dto.support, locale),
    productSlug: dto.product_handle,
    collectionSlug: dto.collection_handle,
  };
}

export function mapCampaign(dto: CampaignDto, locale: Locale): CampaignRecord {
  return {
    title: resolve(dto.title, locale),
    kicker: resolve(dto.kicker, locale),
    statement: resolve(dto.statement, locale),
    looks: dto.looks.map((look) => ({
      id: look.id,
      index: look.index,
      title: resolve(look.title, locale),
      caption: resolve(look.caption, locale),
      media: mapImage(look.media, locale),
      productSlugs: look.product_handles,
    })),
    film: {
      title: resolve(dto.film.title, locale),
      poster: mapImage(dto.film.poster, locale),
      src: dto.film.src,
      durationLabel: dto.film.duration_label,
    },
  };
}

export function mapBrandStory(dto: BrandStoryDto, locale: Locale): BrandStory {
  return {
    kicker: resolve(dto.kicker, locale),
    title: resolve(dto.title, locale),
    paragraphs: dto.paragraphs.map((paragraph) => resolve(paragraph, locale)),
    principles: dto.principles.map((principle) => ({
      title: resolve(principle.title, locale),
      body: resolve(principle.body, locale),
    })),
    image: mapImage(dto.image, locale),
  };
}
