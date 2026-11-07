import type { Metadata } from "next";

import { fontVariables } from "@/styles/fonts";

import "../globals.css";

/**
 * DEV-ONLY render studio root layout (docs/3D_PIPELINE.md §8). Lives outside `[locale]` so the
 * capture script gets a bare canvas: no storefront chrome, no locale negotiation.
 */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function StudioLayout({ children }: LayoutProps<"/studio">) {
  return (
    <html lang="en" dir="ltr" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
