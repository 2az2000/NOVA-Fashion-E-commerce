import { AnchorLink } from "@/components/shared/anchor-link";
import { ConceptImage } from "@/components/shared/concept-image";
import { FrameCorners } from "@/components/shared/frame-corners";
import { Reveal } from "@/components/shared/reveal";
import { TechLabel } from "@/components/shared/tech-label";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import type { Collection } from "@/types/content";

import { ParallaxMedia } from "./parallax-media";

/**
 * Ø1 — Chapter 01 "Null Space": the editorial spread. Split oversized title overlapping the key
 * render, spec column, offset detail render (ART_DIRECTION.md, RESPONSIVE_STRATEGY.md).
 */
export function CollectionShowcase({ collection }: { collection: Collection }) {
  const [first = "", ...rest] = collection.title.split(" ");
  return (
    <section
      id="collection"
      tabIndex={-1}
      aria-labelledby="collection-title"
      className="relative overflow-clip py-section outline-none"
    >
      <Reveal className="nv-grid gap-y-10">
        <div
          className="col-span-full flex flex-wrap items-baseline justify-between gap-4"
          data-reveal="fade"
        >
          <TechLabel index="Ø1">Collection — Chapter {collection.chapter}</TechLabel>
          <TechLabel tone="subtle">
            {collection.season} <span aria-hidden="true">/</span> {collection.specs[0]?.value}
          </TechLabel>
        </div>

        <h2 id="collection-title" className="relative z-20 col-span-full type-display-xl">
          <span className="reveal-mask">
            <span data-reveal="line" className="block">
              {first}
            </span>
          </span>
          <span className="reveal-mask md:ps-[calc((100%/8)*3)] lg:ps-[calc((100%/12)*5)]">
            <span data-reveal="line" className="block">
              {rest.join(" ")}
            </span>
          </span>
        </h2>

        {/* Key render: cols 1–7, pulled up under the second title line. */}
        <div className="col-span-full md:col-span-5 lg:col-span-6 lg:-mt-[clamp(4rem,8vw,9rem)]">
          <ParallaxMedia
            depth={6}
            className="group/frame relative aspect-[4/5] overflow-hidden bg-surface"
            data-reveal="wipe"
          >
            <ConceptImage
              media={collection.keyMedia}
              sizes="(min-width: 1024px) 50vw, (min-width: 768px) 62vw, 100vw"
            />
            <FrameCorners className="m-4" />
          </ParallaxMedia>
        </div>

        {/* Copy + specs column. */}
        <div className="col-span-full flex flex-col gap-10 md:col-span-3 md:col-start-6 lg:col-span-4 lg:col-start-8 lg:pt-24">
          <p className="max-w-statement type-editorial" data-reveal="fade">
            {collection.statement}
          </p>
          <p className="max-w-copy text-muted-foreground" data-reveal="fade">
            {collection.description}
          </p>
          <dl className="border-t border-border">
            {collection.specs.map((spec) => (
              <div key={spec.label} className="relative grid grid-cols-5 gap-4 py-3">
                <span
                  aria-hidden="true"
                  data-reveal="rule"
                  className="absolute inset-x-0 bottom-0 hairline"
                />
                <dt className="col-span-2 type-label text-muted-foreground">{spec.label}</dt>
                <dd className="col-span-3 type-label text-foreground">{spec.value}</dd>
              </div>
            ))}
          </dl>
          <div data-reveal="fade">
            <AnchorLink href="#featured" className={buttonVariants({ variant: "signal" })}>
              Shop Chapter {collection.chapter} <ButtonArrow direction="down" />
            </AnchorLink>
          </div>
        </div>

        {/* Detail render: offset, end-aligned on small screens. */}
        <div className="col-span-3 col-start-2 md:col-span-3 md:col-start-6 lg:col-span-3 lg:col-start-10 lg:-mt-24">
          <ParallaxMedia
            depth={-10}
            className="group/frame relative aspect-[4/5] overflow-hidden bg-surface"
            data-reveal="wipe"
          >
            <ConceptImage
              media={collection.detailMedia}
              sizes="(min-width: 1024px) 24vw, 60vw"
              labelPosition="bottom-start"
            />
            <FrameCorners className="m-3" />
          </ParallaxMedia>
          <TechLabel tone="subtle" className="mt-3" as="p">
            Detail — hood aperture / alloy zip
          </TechLabel>
        </div>
      </Reveal>
    </section>
  );
}
