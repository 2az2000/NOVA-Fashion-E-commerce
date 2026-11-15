import { existsSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import type { MediaImageData } from "@/types/media";

import { createMockCatalogRepository } from "./mock-catalog-repository";
import { createMockContentRepository } from "./mock-repositories";
import { DataSourceError } from "./types";

const publicDir = path.resolve(__dirname, "../../../public");

/** Every image is a file on disk with alt text and a recorded licence. */
function expectResolvable(image: MediaImageData) {
  expect(existsSync(path.join(publicDir, image.url)), image.url).toBe(true);
  expect(image.source).toBe("licensed");
  expect(image.license).toMatch(/Pexels/);
  expect(image.alt.length).toBeGreaterThan(0);
}

describe("mock content repository", () => {
  const repo = createMockContentRepository();

  it("resolves hero, campaign and brand story per locale", async () => {
    expect((await repo.getHero("en")).headline).toEqual(["NØVA — quiet clothes,", "made to last."]);
    expect((await repo.getHero("fa")).headline[0]).toBe("NØVA — لباس‌هایی آرام،");
    const campaign = await repo.getCampaign("fa");
    expect(campaign.looks).toHaveLength(5);
    expect(campaign.title).toBe("پاییز، بر تن");
    expect((await repo.getBrandStory("en")).principles.length).toBeGreaterThan(0);
  });

  it("resolves The Edit: a real look, real products, a statement per locale", async () => {
    const edit = await repo.getEdit("en");
    const campaign = await repo.getCampaign("en");
    const products = await createMockCatalogRepository().listProducts("en");
    expect(campaign.looks.map((look) => look.id)).toContain(edit.lookId);
    expect(edit.pieces.map((piece) => piece.role)).toEqual([
      "piece",
      "styled",
      "styled",
      "complete",
    ]);
    for (const piece of edit.pieces) {
      expect(products.map((product) => product.slug)).toContain(piece.productSlug);
    }
    expect(edit.statement).toMatch(/ivory trouser/);
    expect((await repo.getEdit("fa")).statement).toMatch(/شلوار عاجی/);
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
      campaign.shopTheLook.image,
      ...campaign.looks.map((look) => look.media),
      story.image,
    ];
    expect(images.length).toBeGreaterThan(50);
    images.forEach(expectResolvable);
  });
});
