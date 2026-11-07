import { CampaignLookbook } from "@/features/campaigns/components/campaign-lookbook";
import { CollectionShowcase } from "@/features/collections/components/collection-showcase";
import { Hero } from "@/features/hero/components/hero";
import { FeaturedProducts } from "@/features/products/components/featured-products";
import { ProductPreviewDialog } from "@/features/products/components/product-preview-dialog";
import { getHomepageContent } from "@/data/homepage";

export default async function HomePage() {
  const content = await getHomepageContent();
  return (
    <>
      <Hero hero={content.hero} />
      <CollectionShowcase collection={content.collection} />
      <FeaturedProducts products={content.featured} />
      <CampaignLookbook campaign={content.campaign} />
      <ProductPreviewDialog products={content.featured} />
    </>
  );
}
