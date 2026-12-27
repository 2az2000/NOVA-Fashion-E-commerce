import { useLocale, useTranslations } from "next-intl";

import { MediaImage } from "@/components/shared/media-image";
import { TechLabel } from "@/components/shared/tech-label";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { padIndex } from "@/lib/format";
import type { BrandStory as BrandStoryContent } from "@/types/content";

/**
 * Brand story (D-046): a big statement and the principles on one side, a taped print of the
 * boutique photograph on the other with a roundel sticker that carries the last principle.
 * The print settles flat on hover or focus (CSS). Server component; styles in `home-editorial.css`.
 */
export function BrandStory({ story }: { story: BrandStoryContent }) {
  const locale = useLocale();
  const t = useTranslations("Home.story");
  const tMedia = useTranslations("Media");
  const [lead, ...rest] = story.paragraphs;
  const roundel = story.principles.at(-1);

  return (
    <section
      id="story"
      tabIndex={-1}
      aria-labelledby="story-title"
      className="bs relative outline-none"
    >
      <div className="bs-inner nv-grid">
        <div className="bs-copy">
          <TechLabel as="p">{story.kicker}</TechLabel>
          <h2 id="story-title" className="bs-title type-display-xl">
            {story.title}
          </h2>
          <div className="bs-text">
            {lead ? <p className="bs-lead type-editorial">{lead}</p> : null}
            {rest.map((paragraph) => (
              <p key={paragraph} className="bs-more text-muted-foreground">
                {paragraph}
              </p>
            ))}
          </div>
          <dl className="bs-principles">
            {story.principles.map((principle, i) => (
              <div key={principle.title} className="bs-principle">
                <dt>
                  <span className="bs-no" aria-hidden="true">
                    {padIndex(i + 1, locale)}
                  </span>
                  {principle.title}
                </dt>
                <dd>{principle.body}</dd>
              </div>
            ))}
          </dl>
          <Link href="/about" className={buttonVariants({ variant: "outline" })}>
            {t("cta")} <ButtonArrow />
          </Link>
        </div>

        <figure className="bs-plate">
          <div className="bs-print">
            <div className="bs-photo">
              <MediaImage
                image={story.image}
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="bs-img"
              />
            </div>
            <figcaption className="bs-caption type-micro normal-case">
              {tMedia("sample")}
            </figcaption>
          </div>
          {roundel ? (
            <span className="bs-roundel" aria-hidden="true">
              {roundel.title}
            </span>
          ) : null}
        </figure>
      </div>
    </section>
  );
}
