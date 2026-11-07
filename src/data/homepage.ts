import { cacheLife } from "next/cache";

import type { HomepageContent } from "@/types/content";

import { DataSourceError, getRepositories } from "./repositories";

/**
 * Loads and composes everything the homepage renders. Cached with Cache Components so the page
 * prerenders at build time; when the API lands, freshness is tuned here (cacheLife / cacheTag).
 */
export async function getHomepageContent(): Promise<HomepageContent> {
  "use cache";
  cacheLife("hours");

  const { products, content } = getRepositories();
  const [heroCopy, collection, campaign, featured] = await Promise.all([
    content.getHero(),
    content.getActiveCollection(),
    content.getCampaign(),
    products.listFeatured(),
  ]);

  const heroProduct = await products.getBySlug(heroCopy.productSlug);
  if (!heroProduct) {
    throw new DataSourceError(`Hero product "${heroCopy.productSlug}" not found`, "homepage");
  }

  const lookSlugs = [...new Set(campaign.looks.flatMap((look) => look.productSlugs))];
  const lookProducts = new Map(
    (await products.listBySlugs(lookSlugs)).map((product) => [product.slug, product]),
  );

  const { productSlug: _slug, ...heroText } = heroCopy;

  return {
    hero: { ...heroText, product: heroProduct },
    collection,
    featured,
    campaign: {
      ...campaign,
      looks: campaign.looks.map(({ productSlugs, ...look }) => ({
        ...look,
        products: productSlugs.flatMap((slug) => {
          const product = lookProducts.get(slug);
          return product ? [{ slug: product.slug, code: product.code, name: product.name }] : [];
        }),
      })),
    },
  };
}
