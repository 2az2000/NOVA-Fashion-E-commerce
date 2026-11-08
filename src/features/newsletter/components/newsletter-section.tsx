import { useTranslations } from "next-intl";

import { TechLabel } from "@/components/shared/tech-label";

import { NewsletterForm } from "./newsletter-form";

/** Newsletter (FR-7). The form is honest: nothing is sent or stored. */
export function NewsletterSection() {
  const t = useTranslations("Home.newsletter");
  return (
    <section
      id="newsletter"
      tabIndex={-1}
      aria-labelledby="newsletter-title"
      className="relative border-t border-border bg-background-alt py-section outline-none"
    >
      <div className="nv-grid gap-y-8">
        <div className="col-span-full flex flex-col gap-6 lg:col-span-6">
          <TechLabel as="p">{t("kicker")}</TechLabel>
          <h2 id="newsletter-title" className="max-w-statement type-display-lg">
            {t("title")}
          </h2>
        </div>
        <div className="col-span-full flex flex-col gap-6 lg:col-span-5 lg:col-start-8 lg:justify-end">
          <p className="max-w-copy text-muted-foreground">{t("body")}</p>
          <NewsletterForm />
        </div>
      </div>
    </section>
  );
}
