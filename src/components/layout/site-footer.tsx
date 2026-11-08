import { cacheLife } from "next/cache";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";

import { AnchorLink } from "@/components/shared/anchor-link";
import { Reveal } from "@/components/shared/reveal";
import { TechLabel } from "@/components/shared/tech-label";
import { locales } from "@/config/i18n";
import { siteConfig } from "@/config/site";
import { categoryNav, primaryNav } from "@/features/navigation/config";
import { Link } from "@/i18n/navigation";

import { FooterWordmark } from "./footer-wordmark";

/** Current year, cached so the footer stays prerenderable (Cache Components; audit D9). */
async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

/** Closing credits (ART_DIRECTION.md): newsletter, index, socials, monumental chrome wordmark. */
export async function SiteFooter() {
  const [t, format, locale, year] = await Promise.all([
    getTranslations("Footer"),
    getFormatter(),
    getLocale(),
    getCurrentYear(),
  ]);
  const tChapter = await getTranslations("Chapter");
  const tNav = await getTranslations("Nav");
  const tCategory = await getTranslations("Categories");
  // The signature line is the tagline in the *other* language (a bilingual brand mark).
  const signatureLocale = locale === "fa" ? "en" : "fa";
  return (
    <footer className="relative overflow-clip border-t border-border bg-background pt-section">
      <Reveal className="nv-grid gap-y-16">
        <nav aria-label={t("shop")} className="col-span-2 lg:col-span-3" data-reveal="fade">
          <TechLabel as="p" tone="subtle" className="mb-4">
            {t("shop")}
          </TechLabel>
          <ul className="space-y-1">
            <li>
              <Link
                href="/shop"
                className="inline-flex h-9 items-center type-label hover:text-accent"
              >
                {t("allProducts")}
              </Link>
            </li>
            {categoryNav.map((item) => (
              <li key={item.category}>
                <Link
                  href={item.href}
                  className="inline-flex h-9 items-center type-label hover:text-accent"
                >
                  {tCategory(item.category)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t("nav")} className="col-span-2 lg:col-span-3" data-reveal="fade">
          <TechLabel as="p" tone="subtle" className="mb-4">
            {t("index")}
          </TechLabel>
          <ul className="space-y-1">
            {primaryNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex h-9 items-center gap-2 type-label hover:text-accent"
                >
                  <span aria-hidden="true" className="text-subtle-foreground">
                    {item.index}
                  </span>
                  {tNav(item.labelKey)}
                </Link>
              </li>
            ))}
            <li>
              <AnchorLink
                href="#main"
                className="inline-flex h-9 items-center gap-2 type-label hover:text-accent"
              >
                <span aria-hidden="true" className="text-subtle-foreground">
                  ↑
                </span>
                {t("backToTop")}
              </AnchorLink>
            </li>
          </ul>
        </nav>

        <div className="col-span-2 lg:col-span-2" data-reveal="fade">
          <TechLabel as="p" tone="subtle" className="mb-4">
            {t("social")}
          </TechLabel>
          <ul className="space-y-1">
            {siteConfig.socials.map((social) => (
              <li key={social.label} className="flex h-9 items-center gap-2 type-label">
                {social.href ? (
                  <a
                    href={social.href}
                    className="hover:text-accent"
                    rel="noreferrer"
                    target="_blank"
                  >
                    {social.label}
                  </a>
                ) : (
                  <>
                    <span className="text-muted-foreground">{social.label}</span>
                    <span className="text-subtle-foreground">— {t("soon")}</span>
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>

        <dl
          className="col-span-full grid grid-cols-2 gap-y-2 md:col-span-8 lg:col-span-12 lg:grid-cols-4"
          data-reveal="fade"
        >
          {[
            [t("chapter"), `${siteConfig.chapter.index} — ${tChapter("title")}`],
            [t("season"), tChapter("season")],
            [t("build"), t("buildValue", { version: siteConfig.version })],
            [t("imagery"), t("imageryValue")],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-col gap-1">
              <dt className="type-micro text-subtle-foreground">{label}</dt>
              <dd className="type-label">{value}</dd>
            </div>
          ))}
        </dl>
      </Reveal>

      <FooterWordmark />

      <div className="flex flex-col gap-3 border-t border-border px-page py-6 sm:flex-row sm:items-center sm:justify-between">
        <TechLabel tone="subtle">
          {t("copyright", { year: format.number(year, { useGrouping: false }) })}
        </TechLabel>
        <p
          lang={signatureLocale}
          dir={locales[signatureLocale].dir}
          className="type-body text-muted-foreground"
        >
          {t("signature")}
          <span className="sr-only" lang={locale} dir={locales[locale].dir}>
            {" "}
            {t("signatureTranslation")}
          </span>
        </p>
      </div>
    </footer>
  );
}
