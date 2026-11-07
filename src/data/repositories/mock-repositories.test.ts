import { existsSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { productRecords } from "@/data/mock/products";

import { createMockContentRepository, createMockProductRepository } from "./mock-repositories";
import { DataSourceError } from "./types";

const publicDir = path.resolve(__dirname, "../../../public");
const exists = (src: string) => existsSync(path.join(publicDir, src));

describe("mock product repository", () => {
  const repo = createMockProductRepository();

  it("lists featured products in rank order, mapped to domain models", async () => {
    const featured = await repo.listFeatured();
    expect(featured.map((p) => p.code)).toEqual(["N-01", "N-02", "N-03", "N-04"]);
    expect(featured[0]?.price).toEqual({ amountMinor: 64000, currency: "USD" });
    expect(featured[0]?.category).toBe("Outerwear");
  });

  it("finds products by slug and ignores unknown slugs", async () => {
    expect((await repo.getBySlug("n02-monolith-hoodie"))?.name).toBe("Monolith Hoodie");
    expect(await repo.getBySlug("missing")).toBeNull();
    const found = await repo.listBySlugs(["missing", "n03-orbit-cargo-trouser"]);
    expect(found.map((p) => p.code)).toEqual(["N-03"]);
  });

  it("rejects invalid records with the failing path", async () => {
    const broken = { ...productRecords[0], price: { amount_minor: -1, currency: "USD" } };
    const bad = createMockProductRepository([broken]);
    await expect(bad.listFeatured()).rejects.toBeInstanceOf(DataSourceError);
    await expect(bad.listFeatured()).rejects.toThrow(/product\[0\] at price\.amount_minor/);
  });

  it("references only media that exist on disk and are labelled as concept renders", async () => {
    for (const product of await repo.listFeatured()) {
      for (const color of product.colors) {
        for (const media of color.media) {
          expect(exists(media.src), media.src).toBe(true);
          expect(media.isConcept).toBe(true);
        }
      }
    }
  });
});

describe("mock content repository", () => {
  const repo = createMockContentRepository();

  it("maps hero, collection and campaign records with existing media", async () => {
    expect((await repo.getHero()).headline).toEqual(["Beyond the", "Ordinary."]);
    const collection = await repo.getActiveCollection();
    expect(collection.title).toBe("Null Space");
    const campaign = await repo.getCampaign();
    expect(campaign.looks).toHaveLength(5);
    const media = [
      collection.keyMedia,
      collection.detailMedia,
      campaign.film.poster,
      ...campaign.looks.map((l) => l.media),
    ];
    for (const item of media) expect(exists(item.src), item.src).toBe(true);
  });
});
