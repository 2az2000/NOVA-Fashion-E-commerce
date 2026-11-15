import type { Locale } from "@/config/i18n";
import type { CampaignRecord, EditRecord, HeroCopy } from "@/data/repositories/types";
import type { BrandStoryDto, CampaignDto, EditDto, HeroDto } from "@/data/schemas/content-dto";
import type { BrandStory } from "@/types/content";

import { mapImage, resolve } from "./catalog-mapper";

export function mapHero(dto: HeroDto, locale: Locale): HeroCopy {
  return {
    kicker: resolve(dto.kicker, locale),
    headline: [resolve(dto.headline[0], locale), resolve(dto.headline[1], locale)],
    support: resolve(dto.support, locale),
    image: mapImage(dto.image, locale),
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
    shopTheLook: {
      kicker: resolve(dto.shop_the_look.kicker, locale),
      title: resolve(dto.shop_the_look.title, locale),
      body: resolve(dto.shop_the_look.body, locale),
      image: mapImage(dto.shop_the_look.image, locale),
      pins: dto.shop_the_look.pins.map((pin) => ({
        productSlug: pin.product_handle,
        x: pin.x,
        y: pin.y,
      })),
    },
  };
}

export function mapEdit(dto: EditDto, locale: Locale): EditRecord {
  return {
    lookId: dto.look_id,
    statement: resolve(dto.statement, locale),
    pieces: dto.pieces.map((piece) => ({ productSlug: piece.product_handle, role: piece.role })),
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
