import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Sora, Space_Grotesk, Vazirmatn } from "next/font/google";

import { env } from "@/config/env";
import { defaultLocale, getDirection } from "@/config/i18n";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

import "./globals.css";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});
const sans = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});
// Persian is only used for `lang="fa"` fragments today → never preloaded.
const persian = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-vazirmatn",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: { default: siteConfig.title, template: `%s — ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [{ url: "/assets/images/hero/hero-poster_desktop.jpg", width: 2400, height: 1350 }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#080a0f",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang={defaultLocale}
      dir={getDirection(defaultLocale)}
      className={cn(display.variable, sans.variable, mono.variable, persian.variable)}
      // The intro bootstrap script sets data-intro before hydration (DECISION_LOG D-012).
      suppressHydrationWarning
    >
      <body>{children}</body>
    </html>
  );
}
