import { mapBrandStory, mapCampaign, mapHero } from "@/data/mappers/content-mapper";
import { brandStoryRecord, campaignRecord, heroRecord } from "@/data/mock/content";
import { brandStoryDtoSchema, campaignDtoSchema, heroDtoSchema } from "@/data/schemas/content-dto";

import { parseRecord as parse } from "./parse";
import type { ContentRepository } from "./types";

/** Editorial content over the mock records, validated like an API response. */
export function createMockContentRepository(
  records: { hero?: unknown; campaign?: unknown; story?: unknown } = {},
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
    async getBrandStory(locale) {
      return mapBrandStory(
        parse(brandStoryDtoSchema, records.story ?? brandStoryRecord, "brand story"),
        locale,
      );
    },
  };
}
