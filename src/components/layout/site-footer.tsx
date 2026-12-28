import { ArrowUpIcon } from "lucide-react";
import { cacheLife } from "next/cache";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";

import { TechLabel } from "@/components/shared/tech-label";
import { locales } from "@/config/i18n";
import { siteConfig } from "@/config/site";
import { categoryNav, primaryNav } from "@/features/navigation/config";
import { Link } from "@/i18n/navigation";

import { StandingLetters } from "./standing-letters";

/** Current year, cached so the footer stays prerenderable (Cache Components; audit D9). */
async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

/** Store footer: shop and site links, the prototype disclosure, and NØVA standing on the floor (D-057). */
export async function SiteFooter() {
  const [t, format, locale, year] = await Promise.all([
    getTranslations("Footer"),
    getFormatter(),
    getLocale(),
    getCurrentYear(),
  ]);
  const tNav = await getTranslations("Nav");
  const tCategory = await getTranslations("Categories");
  // The signature line is the tagline in the *other* language (a bilingual brand mark).
  const signatureLocale = locale === "fa" ? "en" : "fa";
  return (
    <footer className="ft">
      <div className="nv-grid gap-y-10">
        <nav aria-label={t("shop")} className="col-span-full lg:col-span-5">
          <TechLabel as="p" className="mb-3">
            {t("shop")}
          </TechLabel>
          <ul className="ft-shop">
            <li>
              <Link href="/shop" className="ft-link">
                {t("allProducts")}
              </Link>
            </li>
            {categoryNav.map((item) => (
              <li key={item.category}>
                <Link href={item.href} className="ft-link">
                  {tCategory(item.category)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t("nav")} className="col-span-full md:col-span-3 lg:col-span-3">
          <TechLabel as="p" className="mb-3">
            {t("index")}
          </TechLabel>
          <ul className="grid grid-cols-2 gap-x-[var(--nv-gutter)] md:block">
            {primaryNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="ft-link">
                  {tNav(item.labelKey)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="col-span-full flex flex-col gap-8 md:col-span-5 lg:col-span-4">
          <p className="ft-note text-muted-foreground">{t("prototypeNote")}</p>
          <div>
            <TechLabel as="p" className="mb-3">
              {t("social")}
            </TechLabel>
            <ul className="flex flex-wrap gap-2">
              {siteConfig.socials.map((social) => (
                <li key={social.label} className="ft-social">
                  {social.href ? (
                    <a href={social.href} rel="noreferrer" target="_blank">
                      {social.label}
                    </a>
                  ) : (
                    <>
                      <span lang="en">{social.label}</span>
                      <span className="ft-soon">{t("soon")}</span>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <StandingLetters />

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-page pb-6">
        <p className="text-muted-foreground">
          {t("copyright", { year: format.number(year, { useGrouping: false }) })}
        </p>
        <p
          lang={signatureLocale}
          dir={locales[signatureLocale].dir}
          className="text-muted-foreground"
        >
          {t("signature")}
          <span className="sr-only" lang={locale} dir={locales[locale].dir}>
            {" "}
            {t("signatureTranslation")}
          </span>
        </p>
        <a href="#main" className="ft-top">
          {t("backToTop")}
          <ArrowUpIcon aria-hidden="true" className="size-4" />
        </a>
      </div>
    </footer>
  );
}
