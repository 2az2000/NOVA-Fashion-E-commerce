import { type z } from "zod";

import { mapCampaign, mapCollection, mapHero } from "@/data/mappers/content-mapper";
import { mapProduct } from "@/data/mappers/product-mapper";
import { campaignRecord, collectionRecord, heroRecord } from "@/data/mock/content";
import { productRecords } from "@/data/mock/products";
import { campaignDtoSchema, collectionDtoSchema, heroDtoSchema } from "@/data/schemas/content-dto";
import { productDtoSchema } from "@/data/schemas/product-dto";
import type { Product } from "@/types/commerce";

import { type ContentRepository, DataSourceError, type ProductRepository } from "./types";

/** Validates a record exactly like an API client would; errors name the failing path. */
function parse<T extends z.ZodType>(schema: T, input: unknown, label: string): z.infer<T> {
  const result = schema.safeParse(input);
  if (!result.success) {
    const issue = result.error.issues[0];
    const path = issue?.path.join(".") || "(root)";
    throw new DataSourceError(`Invalid ${label} at ${path}: ${issue?.message}`, "mock", {
      cause: result.error,
    });
  }
  return result.data;
}

export function createMockProductRepository(
  records: unknown[] = productRecords,
): ProductRepository {
  let cache: { products: Product[]; ranks: Map<string, number | null> } | null = null;

  function load() {
    if (!cache) {
      const dtos = records.map((record, i) => parse(productDtoSchema, record, `product[${i}]`));
      cache = {
        products: dtos.map(mapProduct),
        ranks: new Map(dtos.map((dto) => [dto.handle, dto.featured_rank])),
      };
    }
    return cache;
  }

  return {
    async listFeatured() {
      const { products, ranks } = load();
      return products
        .filter((product) => ranks.get(product.slug) != null)
        .sort((a, b) => (ranks.get(a.slug) ?? 0) - (ranks.get(b.slug) ?? 0));
    },
    async getBySlug(slug) {
      return load().products.find((product) => product.slug === slug) ?? null;
    },
    async listBySlugs(slugs) {
      const bySlug = new Map(load().products.map((product) => [product.slug, product]));
      return slugs.flatMap((slug) => bySlug.get(slug) ?? []);
    },
  };
}

export function createMockContentRepository(): ContentRepository {
  return {
    async getHero() {
      return mapHero(parse(heroDtoSchema, heroRecord, "hero"));
    },
    async getActiveCollection() {
      return mapCollection(parse(collectionDtoSchema, collectionRecord, "collection"));
    },
    async getCampaign() {
      return mapCampaign(parse(campaignDtoSchema, campaignRecord, "campaign"));
    },
  };
}
