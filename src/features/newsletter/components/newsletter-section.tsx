import { useTranslations } from "next-intl";

import { Reveal } from "@/components/shared/reveal";
import { TechLabel } from "@/components/shared/tech-label";

import { NewsletterForm } from "./newsletter-form";

/** Ø7 — Newsletter: the signal list (FR-7). The form is honest: nothing is sent or stored. */
export function NewsletterSection() {
  const t = useTranslations("Home.newsletter");
  return (
    <section
      id="newsletter"
      tabIndex={-1}
      aria-labelledby="newsletter-title"
      className="relative border-t border-border bg-background-alt py-section outline-none"
    >
      <Reveal className="nv-grid gap-y-8">
        <div className="col-span-full flex flex-col gap-6 lg:col-span-6">
          <TechLabel index="Ø7" data-reveal="fade">
            {t("kicker")}
          </TechLabel>
          <h2 id="newsletter-title" className="max-w-statement type-display-lg">
            <span className="reveal-mask">
              <span data-reveal="line" className="block">
                {t("title")}
              </span>
            </span>
          </h2>
        </div>
        <div
          className="col-span-full flex flex-col gap-6 lg:col-span-5 lg:col-start-8 lg:justify-end"
          data-reveal="fade"
        >
          <p className="max-w-copy text-muted-foreground">{t("body")}</p>
          <NewsletterForm />
        </div>
      </Reveal>
    </section>
  );
}
