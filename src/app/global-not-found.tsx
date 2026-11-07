import type { Metadata } from "next";
import Link from "next/link";

import { Wordmark } from "@/components/shared/wordmark";
import { buttonVariants } from "@/components/ui/button";
import en from "@/messages/en.json";
import fa from "@/messages/fa.json";
import { fontVariables } from "@/styles/fonts";

import "./globals.css";

export const metadata: Metadata = {
  title: `404 — ${en.NotFound.metaTitle}`,
  robots: { index: false, follow: true },
};

/**
 * Last-resort 404 for URLs outside any locale (e.g. an invalid first segment such as
 * `/unknown.txt`, which bypasses the proxy). No locale is known here, so it renders both
 * catalogues and links to both storefronts. In-store 404s use `[locale]/(store)/not-found.tsx`.
 */
export default function GlobalNotFound() {
  return (
    <html lang="en" dir="ltr" className={fontVariables}>
      <body>
        <main
          id="main"
          className="flex min-h-svh flex-col items-start justify-end gap-10 px-page pb-16"
        >
          <Wordmark className="text-xl" />
          <div className="flex flex-col gap-4">
            <h1 className="type-display-xl">{en.NotFound.title}</h1>
            <p lang="fa" dir="rtl" className="type-heading text-muted-foreground">
              {fa.NotFound.title}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {/* next/link (not i18n Link): this page renders outside the locale context. */}
            <Link href="/en" hrefLang="en" className={buttonVariants({ variant: "signal" })}>
              {en.NotFound.cta}
            </Link>
            <Link
              href="/fa"
              hrefLang="fa"
              lang="fa"
              dir="rtl"
              className={buttonVariants({ variant: "outline" })}
            >
              {fa.NotFound.cta}
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
