import localFont from "next/font/local";

import { cn } from "@/lib/utils";

/**
 * Brand faces (DESIGN.md §2, D-045). Shared by every root layout (DECISION_LOG D-021).
 * Bricolage Grotesque sets names, headings and prices; Instrument Sans sets everything else.
 *
 * Self-hosted (D-048): the variable woff2 files live in `./fonts`, so `next dev` and
 * `next build` never reach out to Google Fonts. A timed-out download there used to hang the
 * first compile and 500 every page. Files: the Google Fonts "latin" subset of Bricolage
 * (opsz 12-96, wght 200-800) and Instrument Sans (wght 400-700), the "arabic" subset of Vazirmatn
 * (wght 100-900). All three are SIL OFL 1.1.
 */
const display = localFont({
  src: "./fonts/bricolage-grotesque-latin.woff2",
  weight: "200 800",
  variable: "--font-bricolage",
  display: "swap",
  adjustFontFallback: "Arial",
});
const sans = localFont({
  src: "./fonts/instrument-sans-latin.woff2",
  weight: "400 700",
  variable: "--font-instrument",
  display: "swap",
  adjustFontFallback: "Arial",
});
// Not preloaded: one root layout serves both locales and next/font preloads per module, so a
// preload would tax every English page. On /fa the face is requested as soon as text lays out;
// `swap` + Tahoma fallback cover the gap (docs/I18N.md §3). Vazirmatn sets all Persian text.
const persian = localFont({
  src: "./fonts/vazirmatn-arabic.woff2",
  weight: "100 900",
  variable: "--font-vazirmatn",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

export const fontVariables = cn(display.variable, sans.variable, persian.variable);
