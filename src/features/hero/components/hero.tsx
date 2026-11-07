import type { HeroContent } from "@/types/content";

import { HeroCopy } from "./hero-copy";
import { HeroPoster } from "./hero-poster";
import { HeroStage } from "./hero-stage";

/** Hero section: server composition of the client stage, static poster and server copy. */
export function Hero({ hero }: { hero: HeroContent }) {
  const { product } = hero;
  return (
    <HeroStage
      product={{
        slug: product.slug,
        code: product.code,
        name: product.name,
        model: product.garmentModel,
      }}
      poster={<HeroPoster />}
    >
      <HeroCopy hero={hero} />
    </HeroStage>
  );
}
