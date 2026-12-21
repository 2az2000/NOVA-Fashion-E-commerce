import { useTranslations } from "next-intl";

import { MediaImage } from "@/components/shared/media-image";
import { TechLabel } from "@/components/shared/tech-label";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { BrandStory as BrandStoryContent } from "@/types/content";

/** Brand story: one wide photograph, a statement and three principles. */
export function BrandStory({ story }: { story: BrandStoryContent }) {
  const t = useTranslations("Home.story");
  return (
    <section
      id="story"
      tabIndex={-1}
      aria-labelledby="story-title"
      className="relative py-section outline-none"
    >
      <div className="nv-grid gap-y-10">
        <div className="relative col-span-full aspect-[16/9] overflow-hidden rounded-2xl bg-panel">
          <MediaImage image={story.image} sizes="100vw" />
        </div>
        <div className="col-span-full flex flex-col items-start gap-5 md:col-span-4 lg:col-span-5">
          <TechLabel as="p">{story.kicker}</TechLabel>
          <h2 id="story-title" className="type-display-lg">
            {story.title}
          </h2>
          <Link href="/about" className={buttonVariants({ variant: "outline" })}>
            {t("cta")} <ButtonArrow />
          </Link>
        </div>
        <div className="col-span-full flex flex-col gap-6 md:col-span-4 lg:col-span-6 lg:col-start-7">
          {story.paragraphs.map((paragraph, i) => (
            <p
              key={paragraph}
              className={cn("max-w-copy", i === 0 ? "type-editorial" : "text-muted-foreground")}
            >
              {paragraph}
            </p>
          ))}
          <dl className="grid gap-6 border-t border-border pt-6 sm:grid-cols-3">
            {story.principles.map((principle) => (
              <div key={principle.title} className="flex flex-col gap-2">
                <dt className="type-label">{principle.title}</dt>
                <dd className="text-muted-foreground">{principle.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
