import { MediaImage } from "@/components/shared/media-image";
import { TechLabel } from "@/components/shared/tech-label";
import type { MediaImageData } from "@/types/media";

/**
 * Short inner-page header with the four-layer scroll parallax (D-035, D-036): far photographs trail
 * the page, near ones keep pace. The photographs are decorative (`aria-hidden`); the title is the
 * page's one h1. Up to five photographs; fewer simply leave frames out.
 */
export function ParallaxHeader({
  kicker,
  title,
  description,
  images,
}: {
  kicker: string;
  title: string;
  description: string;
  images: MediaImageData[];
}) {
  const [one, two, three, four, five] = images;
  return (
    <header className="parallax-hero-short">
      <div aria-hidden="true" className="absolute inset-0">
        <div className="parallax-layer parallax-d1">
          {one ? (
            <div className="parallax-frame parshop-1">
              <MediaImage image={one} sizes="(min-width: 1024px) 14vw, 30vw" priority />
            </div>
          ) : null}
          {two ? (
            <div className="parallax-frame parshop-2 [animation-delay:150ms]">
              <MediaImage image={two} sizes="(min-width: 1024px) 11vw, 24vw" />
            </div>
          ) : null}
        </div>
        <div className="parallax-layer parallax-d2">
          {three ? (
            <div className="parallax-frame parshop-3 [animation-delay:300ms]">
              <MediaImage image={three} sizes="(min-width: 1024px) 9vw, 20vw" />
            </div>
          ) : null}
          {four ? (
            <div className="parallax-frame parshop-4 hidden [animation-delay:450ms] md:block">
              <MediaImage image={four} sizes="8vw" />
            </div>
          ) : null}
        </div>
        <div className="parallax-layer z-[3] parallax-d4">
          {five ? (
            <div className="parallax-frame parshop-5 hidden [animation-delay:600ms] md:block">
              <MediaImage image={five} sizes="8vw" />
            </div>
          ) : null}
        </div>
      </div>

      <div className="parallax-layer z-[2] parallax-d3">
        <div className="parshop-title">
          <TechLabel as="p" className="parallax-rise">
            {kicker}
          </TechLabel>
          <h1 className="parallax-mask type-display-xl">
            <span>{title}</span>
          </h1>
          <p className="max-w-copy parallax-rise text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="parallax-fade" aria-hidden="true" />
    </header>
  );
}
