import { cacheLife, cacheTag } from "next/cache";

import type { Locale } from "@/config/i18n";
import { DataSourceError, getRepositories } from "@/data/repositories";
import type { CampaignRecord } from "@/data/repositories/types";
import { isListed } from "@/features/catalog/lib/filter";
import { buildEdit } from "@/features/products/lib/edit";
import { MIN_STAGE_PRODUCTS, selectStageProducts } from "@/features/products/lib/stage";
import { type Product, productCategories } from "@/types/catalog";
import type { Campaign, CategoryTile, HomepageContent } from "@/types/content";

import { getAllProducts, getCollection, getHomeRails } from "./catalog";

function resolveCampaign(record: CampaignRecord, bySlug: Map<string, Product>): Campaign {
  return {
    ...record,
    shopTheLook: {
      ...record.shopTheLook,
      pins: record.shopTheLook.pins.flatMap(({ productSlug, x, y }) => {
        const product = bySlug.get(productSlug);
        return product ? [{ product, x, y }] : [];
      }),
    },
    looks: record.looks.map(({ productSlugs, ...look }) => ({
      ...look,
      products: productSlugs.flatMap((slug) => {
        const product = bySlug.get(slug);
        return product ? [{ slug: product.slug, code: product.code, name: product.name }] : [];
      }),
    })),
  };
}

/** Lookbook page: the campaign plus the products its looks open in quick view. */
export async function getLookbook(locale: Locale): Promise<{
  campaign: Campaign;
  products: Product[];
}> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog", "content");
  const [record, products] = await Promise.all([
    getRepositories().content.getCampaign(locale),
    getAllProducts(locale),
  ]);
  const bySlug = new Map(products.filter(isListed).map((product) => [product.slug, product]));
  const campaign = resolveCampaign(record, bySlug);
  const slugs = new Set(campaign.looks.flatMap((look) => look.products.map((ref) => ref.slug)));
  return { campaign, products: [...bySlug.values()].filter((p) => slugs.has(p.slug)) };
}

/**
 * Composes everything the homepage renders (10 sections, PRODUCT_REQUIREMENTS FR-1). Cached per
 * locale so `/en` and `/fa` prerender at build time; freshness is tuned here (cacheLife/cacheTag).
 */
export async function getHomepageContent(locale: Locale): Promise<HomepageContent> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog", "content");

  const { content } = getRepositories();
  const [heroCopy, campaignRecord, editRecord, story, products, rails] = await Promise.all([
    content.getHero(locale),
    content.getCampaign(locale),
    content.getEdit(locale),
    content.getBrandStory(locale),
    getAllProducts(locale),
    getHomeRails(locale),
  ]);

  const listed = products.filter(isListed);
  const bySlug = new Map(listed.map((product) => [product.slug, product]));
  const heroProduct = bySlug.get(heroCopy.productSlug);
  if (!heroProduct) {
    throw new DataSourceError(`Hero product "${heroCopy.productSlug}" not found`, "homepage");
  }
  const collection = await getCollection(heroCopy.collectionSlug, locale);
  if (!collection) {
    throw new DataSourceError(`Collection "${heroCopy.collectionSlug}" not found`, "homepage");
  }

  const collectionProducts = collection.productIds
    .flatMap((id) => listed.find((product) => product.id === id) ?? [])
    .slice(0, 4);

  const categories: CategoryTile[] = productCategories.flatMap((category) => {
    const inCategory = listed
      .filter((product) => product.category === category)
      .sort((a, b) => b.popularity - a.popularity);
    const [top] = inCategory;
    return top ? [{ category, count: inCategory.length, product: top }] : [];
  });

  const { productSlug: _slug, ...heroText } = heroCopy;
  const campaign = resolveCampaign(campaignRecord, bySlug);

  const edit = buildEdit({
    specs: editRecord.pieces,
    statement: editRecord.statement,
    products: listed,
    look: campaignRecord.looks.find((look) => look.id === editRecord.lookId)?.media,
  });

  // The stage's own list is the sample popularity order of every photographed best seller.
  const stageProducts = selectStageProducts(listed);
  const stage = stageProducts.length >= MIN_STAGE_PRODUCTS ? stageProducts : null;

  // One quick-view dialog serves every product on the page.
  const onPage = new Map<string, Product>();
  for (const product of [
    heroProduct,
    ...(edit ? edit.pieces.map((piece) => piece.product) : rails.newArrivals),
    ...collectionProducts,
    ...(stage ?? rails.bestSellers),
  ]) {
    onPage.set(product.id, product);
  }

  return {
    hero: { ...heroText, product: heroProduct, pieceCount: listed.length },
    edit,
    newArrivals: rails.newArrivals,
    featuredCollection: { collection, products: collectionProducts },
    bestSellers: rails.bestSellers,
    stage,
    categories,
    campaign,
    story,
    quickViewProducts: [...onPage.values()],
  };
}
