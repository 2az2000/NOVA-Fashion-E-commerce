import type { Collection } from "@/types/catalog";
import type { HeroContent } from "@/types/content";

import { HeroCopy } from "./hero-copy";
import { HeroPoster } from "./hero-poster";
import { HeroStage } from "./hero-stage";

/** Hero section: server composition of the client stage, static poster and server copy. */
export function Hero({ hero, collection }: { hero: HeroContent; collection: Collection }) {
  const { product } = hero;
  return (
    <HeroStage
      product={{
        slug: product.slug,
        code: product.code,
        name: product.name,
        // The hero is a 3D brand moment: only milestone-1 pieces have a garment model.
        model: product.garmentModel ?? "parka",
        colorId: product.colors[0]?.id ?? "void",
      }}
      poster={<HeroPoster />}
    >
      <HeroCopy hero={hero} collection={collection} />
    </HeroStage>
  );
}
