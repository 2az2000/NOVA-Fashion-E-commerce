import { cacheLife } from "next/cache";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";

import { TechLabel } from "@/components/shared/tech-label";
import { locales } from "@/config/i18n";
import { siteConfig } from "@/config/site";
import { categoryNav, primaryNav } from "@/features/navigation/config";
import { Link } from "@/i18n/navigation";

/** Current year, cached so the footer stays prerenderable (Cache Components; audit D9). */
async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

const LINK = "inline-flex h-9 items-center transition-colors hover:text-accent";

/** Store footer: shop and site links, the prototype disclosure, a large wordmark. */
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
    <footer className="relative overflow-clip rounded-t-2xl bg-panel pt-16">
      <div className="nv-grid gap-y-12">
        <nav aria-label={t("shop")} className="col-span-2 lg:col-span-3">
          <TechLabel as="p" className="mb-3">
            {t("shop")}
          </TechLabel>
          <ul>
            <li>
              <Link href="/shop" className={LINK}>
                {t("allProducts")}
              </Link>
            </li>
            {categoryNav.map((item) => (
              <li key={item.category}>
                <Link href={item.href} className={LINK}>
                  {tCategory(item.category)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t("nav")} className="col-span-2 lg:col-span-3">
          <TechLabel as="p" className="mb-3">
            {t("index")}
          </TechLabel>
          <ul>
            {primaryNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={LINK}>
                  {tNav(item.labelKey)}
                </Link>
              </li>
            ))}
            <li>
              <a href="#main" className={LINK}>
                {t("backToTop")}
              </a>
            </li>
          </ul>
        </nav>

        <div className="col-span-2 lg:col-span-2">
          <TechLabel as="p" className="mb-3">
            {t("social")}
          </TechLabel>
          <ul>
            {siteConfig.socials.map((social) => (
              <li key={social.label} className="flex h-9 items-center gap-2">
                {social.href ? (
                  <a
                    href={social.href}
                    className="transition-colors hover:text-accent"
                    rel="noreferrer"
                    target="_blank"
                  >
                    {social.label}
                  </a>
                ) : (
                  <span className="text-muted-foreground">
                    {social.label} — {t("soon")}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <p className="col-span-full max-w-copy text-muted-foreground md:col-span-8 lg:col-span-4">
          {t("prototypeNote")}
        </p>
      </div>

      <p
        aria-hidden="true"
        dir="ltr"
        className="mt-16 text-center font-display text-[24vw] leading-[0.8] font-extrabold tracking-[-0.02em] text-foreground select-none"
      >
        NØVA
      </p>

      <div className="mt-8 flex flex-col gap-2 border-t border-border px-page py-5 sm:flex-row sm:items-center sm:justify-between">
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
      </div>
    </footer>
  );
}
