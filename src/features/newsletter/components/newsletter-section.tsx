import { useTranslations } from "next-intl";

import { NewsletterForm } from "./newsletter-form";

/**
 * Newsletter (FR-7, D-046): one lime tile on the chalk page, a big line with its last word marked
 * in ink, and the form. The form is honest: nothing is sent or stored. Styles: `home-editorial.css`.
 */
export function NewsletterSection() {
  const t = useTranslations("Home.newsletter");
  return (
    <section
      id="newsletter"
      tabIndex={-1}
      aria-labelledby="newsletter-title"
      className="nl relative outline-none"
    >
      <div className="nl-inner nv-grid">
        <div className="nl-tile">
          <span className="nl-ghost" aria-hidden="true">
            <span>@</span>
          </span>
          <div className="nl-copy">
            <p className="nl-kicker type-label">{t("kicker")}</p>
            <h2 id="newsletter-title" className="nl-title type-display-xl">
              {t.rich("title", { mark: (chunks) => <mark className="nl-mark">{chunks}</mark> })}
            </h2>
          </div>
          <div className="nl-panel">
            <p className="nl-body type-body-lg">{t("body")}</p>
            <NewsletterForm />
          </div>
          <span className="nl-stamp" aria-hidden="true">
            {t("stamp")}
          </span>
        </div>
      </div>
    </section>
  );
}
