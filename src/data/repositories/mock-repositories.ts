import { mapBrandStory, mapCampaign, mapEdit, mapHero } from "@/data/mappers/content-mapper";
import { brandStoryRecord, campaignRecord, editRecord, heroRecord } from "@/data/mock/content";
import {
  brandStoryDtoSchema,
  campaignDtoSchema,
  editDtoSchema,
  heroDtoSchema,
} from "@/data/schemas/content-dto";

import { parseRecord as parse } from "./parse";
import type { ContentRepository } from "./types";

/** Editorial content over the mock records, validated like an API response. */
export function createMockContentRepository(
  records: { hero?: unknown; campaign?: unknown; story?: unknown; edit?: unknown } = {},
): ContentRepository {
  return {
    async getHero(locale) {
      return mapHero(parse(heroDtoSchema, records.hero ?? heroRecord, "hero"), locale);
    },
    async getCampaign(locale) {
      return mapCampaign(
        parse(campaignDtoSchema, records.campaign ?? campaignRecord, "campaign"),
        locale,
      );
    },
    async getEdit(locale) {
      return mapEdit(parse(editDtoSchema, records.edit ?? editRecord, "edit"), locale);
    },
    async getBrandStory(locale) {
      return mapBrandStory(
        parse(brandStoryDtoSchema, records.story ?? brandStoryRecord, "brand story"),
        locale,
      );
    },
  };
}
