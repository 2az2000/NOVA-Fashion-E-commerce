import localFont from "next/font/local";

import { cn } from "@/lib/utils";

/**
 * Brand faces (DESIGN.md §2, D-045). Shared by every root layout (DECISION_LOG D-021).
 * Bricolage Grotesque sets names, headings and prices; Instrument Sans sets everything else.
 *
 * Self-hosted (D-048): the variable woff2 files live in `./fonts`, so `next dev` and
 * `next build` never reach out to Google Fonts. A timed-out download there used to hang the
 * first compile and 500 every page. Files: the Google Fonts "latin" subset of Bricolage
 * (opsz 12-96, wght 200-800) and Instrument Sans (wght 400-700), the "arabic" and "latin" subsets
 * of Vazirmatn (wght 100-900), each with Google's own unicode-range. All are SIL OFL 1.1.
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
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0600-06FF, U+0750-077F, U+0870-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC, U+102E0-102FB, U+10E60-10E7E, U+10EC2-10EC7, U+10EC9-10EEE, U+10EF0-10EFF, U+1EE00-1EE03, U+1EE05-1EE1F, U+1EE21-1EE22, U+1EE24, U+1EE27, U+1EE29-1EE32, U+1EE34-1EE37, U+1EE39, U+1EE3B, U+1EE42, U+1EE47, U+1EE49, U+1EE4B, U+1EE4D-1EE4F, U+1EE51-1EE52, U+1EE54, U+1EE57, U+1EE59, U+1EE5B, U+1EE5D, U+1EE5F, U+1EE61-1EE62, U+1EE64, U+1EE67-1EE6A, U+1EE6C-1EE72, U+1EE74-1EE77, U+1EE79-1EE7C, U+1EE7E, U+1EE80-1EE89, U+1EE8B-1EE9B, U+1EEA1-1EEA3, U+1EEA5-1EEA9, U+1EEAB-1EEBB, U+1EEF0-1EEF1",
    },
  ],
});
// Latin letters inside Persian text ("NØVA", product names, "XL").
const persianLatin = localFont({
  src: "./fonts/vazirmatn-latin.woff2",
  weight: "100 900",
  variable: "--font-vazirmatn-latin",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

export const fontVariables = cn(
  display.variable,
  sans.variable,
  persian.variable,
  persianLatin.variable,
);
