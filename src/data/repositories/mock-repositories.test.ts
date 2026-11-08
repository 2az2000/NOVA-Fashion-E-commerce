import { existsSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { isPlaceholderUrl, parsePlaceholderUrl } from "@/lib/media";
import type { MediaImageData } from "@/types/media";

import { createMockCatalogRepository } from "./mock-catalog-repository";
import { createMockContentRepository } from "./mock-repositories";
import { DataSourceError } from "./types";

const publicDir = path.resolve(__dirname, "../../../public");

/** Every image either resolves to placeholder art or to a file that exists on disk. */
function expectResolvable(image: MediaImageData) {
  if (isPlaceholderUrl(image.url)) {
    expect(parsePlaceholderUrl(image.url), image.url).not.toBeNull();
    expect(image.source).toBe("placeholder");
  } else {
    expect(existsSync(path.join(publicDir, image.url)), image.url).toBe(true);
  }
  expect(image.alt.length).toBeGreaterThan(0);
}

describe("mock content repository", () => {
  const repo = createMockContentRepository();

  it("resolves hero, campaign and brand story per locale", async () => {
    expect((await repo.getHero("en")).headline).toEqual(["Beyond the", "Ordinary."]);
    expect((await repo.getHero("fa")).headline[0]).toBe("فراتر از");
    const campaign = await repo.getCampaign("fa");
    expect(campaign.looks).toHaveLength(5);
    expect(campaign.title).toBe("سیگنال");
    expect((await repo.getBrandStory("en")).principles.length).toBeGreaterThan(0);
  });

  it("rejects invalid records with the failing path", async () => {
    const bad = createMockContentRepository({ hero: { kicker: { en: "x" } } });
    await expect(bad.getHero("en")).rejects.toBeInstanceOf(DataSourceError);
    await expect(bad.getHero("en")).rejects.toThrow(/hero at kicker\.fa/);
  });
});

describe("image references", () => {
  it("every catalogue and content image resolves", async () => {
    const catalog = createMockCatalogRepository();
    const content = createMockContentRepository();
    const [products, collections, campaign, story] = await Promise.all([
      catalog.listProducts("en"),
      catalog.listCollections("en"),
      content.getCampaign("en"),
      content.getBrandStory("en"),
    ]);
    const images: MediaImageData[] = [
      ...products.flatMap((p) => p.images),
      ...collections.flatMap((c) => [c.heroImage, c.detailImage]),
      campaign.film.poster,
      ...campaign.looks.map((look) => look.media),
      story.image,
    ];
    expect(images.length).toBeGreaterThan(200);
    images.forEach(expectResolvable);
  });
});
