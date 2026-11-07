import type { CampaignDto, CollectionDto, HeroDto } from "@/data/schemas/content-dto";
import type { CampaignRecord, HeroCopy } from "@/data/repositories/types";
import type { Collection } from "@/types/content";

import { mapMedia } from "./product-mapper";

export function mapHero(dto: HeroDto): HeroCopy {
  return {
    kicker: dto.kicker,
    headline: dto.headline,
    support: dto.support,
    productSlug: dto.product_handle,
  };
}

export function mapCollection(dto: CollectionDto): Collection {
  return {
    slug: dto.handle,
    chapter: dto.chapter,
    title: dto.title,
    season: dto.season,
    statement: dto.statement,
    description: dto.description,
    keyMedia: mapMedia(dto.key_media),
    detailMedia: mapMedia(dto.detail_media),
    specs: dto.specs.map((spec) => ({ label: spec.key, value: spec.value })),
  };
}

export function mapCampaign(dto: CampaignDto): CampaignRecord {
  return {
    title: dto.title,
    kicker: dto.kicker,
    statement: dto.statement,
    looks: dto.looks.map((look) => ({
      id: look.id,
      index: look.index,
      title: look.title,
      caption: look.caption,
      media: mapMedia(look.media),
      productSlugs: look.product_handles,
    })),
    film: {
      title: dto.film.title,
      poster: mapMedia(dto.film.poster),
      src: dto.film.src,
      durationLabel: dto.film.duration_label,
    },
  };
}
