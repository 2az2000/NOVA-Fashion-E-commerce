import { Bricolage_Grotesque, Instrument_Sans, Vazirmatn } from "next/font/google";

import { cn } from "@/lib/utils";

/**
 * Brand faces (DESIGN.md §2, D-045). Shared by every root layout (DECISION_LOG D-021).
 * Bricolage Grotesque sets names, headings and prices; Instrument Sans sets everything else.
 */
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-bricolage",
  display: "swap",
});
const sans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});
// Not preloaded: one root layout serves both locales and next/font preloads per module, so a
// preload would tax every English page. On /fa the face is requested as soon as text lays out;
// `swap` + Tahoma fallback cover the gap (docs/I18N.md §3). Vazirmatn sets all Persian text.
const persian = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-vazirmatn",
  display: "swap",
  preload: false,
});

export const fontVariables = cn(display.variable, sans.variable, persian.variable);
