import { useTranslations } from "next-intl";

import { FrameCorners } from "@/components/shared/frame-corners";
import { MediaImage } from "@/components/shared/media-image";
import { Reveal } from "@/components/shared/reveal";
import { TechLabel } from "@/components/shared/tech-label";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { BrandStory as BrandStoryContent } from "@/types/content";

/** Ø6 — Brand story: statement, two paragraphs, three principles, one concept render. */
export function BrandStory({ story }: { story: BrandStoryContent }) {
  const t = useTranslations("Home.story");
  return (
    <section
      id="story"
      tabIndex={-1}
      aria-labelledby="story-title"
      className="relative py-section outline-none"
    >
      <Reveal className="nv-grid gap-y-12">
        <div className="col-span-full md:col-span-3 lg:col-span-5">
          <div
            className="group/frame relative aspect-[3/4] overflow-hidden bg-surface"
            data-reveal="wipe"
          >
            <MediaImage
              image={story.image}
              sizes="(min-width: 1024px) 40vw, (min-width: 768px) 36vw, 100vw"
            />
            <FrameCorners className="m-3" />
          </div>
        </div>
        <div className="col-span-full flex flex-col gap-8 md:col-span-5 md:col-start-4 lg:col-span-6 lg:col-start-7 lg:justify-center">
          <TechLabel index="Ø6" data-reveal="fade">
            {story.kicker}
          </TechLabel>
          <h2 id="story-title" className="type-display-lg">
            <span className="reveal-mask">
              <span data-reveal="line" className="block">
                {story.title}
              </span>
            </span>
          </h2>
          {story.paragraphs.map((paragraph, i) => (
            <p
              key={paragraph}
              data-reveal="fade"
              className={cn("max-w-copy", i === 0 ? "type-editorial" : "text-muted-foreground")}
            >
              {paragraph}
            </p>
          ))}
          <dl className="grid gap-6 border-t border-border pt-6 sm:grid-cols-3" data-reveal="fade">
            {story.principles.map((principle) => (
              <div key={principle.title} className="flex flex-col gap-2">
                <dt className="type-label text-foreground">{principle.title}</dt>
                <dd className="text-muted-foreground">{principle.body}</dd>
              </div>
            ))}
          </dl>
          <div data-reveal="fade">
            <Link href="/about" className={buttonVariants({ variant: "outline" })}>
              {t("cta")} <ButtonArrow />
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
