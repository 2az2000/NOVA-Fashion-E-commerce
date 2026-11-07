import { getTranslations } from "next-intl/server";

import { TechLabel } from "@/components/shared/tech-label";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

/** Localised 404 inside the storefront chrome (unknown slugs, `[...rest]`). */
export default async function NotFound() {
  const t = await getTranslations("NotFound");
  return (
    <section className="flex min-h-svh flex-col items-start justify-end gap-8 px-page pb-16">
      <TechLabel index="404">{t("label")}</TechLabel>
      <h1 className="type-display-xl">{t("title")}</h1>
      <Link href="/" className={buttonVariants({ variant: "signal" })}>
        {t("cta")}
      </Link>
    </section>
  );
}
