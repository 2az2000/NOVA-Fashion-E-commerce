import {
  Bodoni_Moda,
  Bricolage_Grotesque,
  Instrument_Sans,
  Jost,
  Noto_Naskh_Arabic,
  Vazirmatn,
} from "next/font/google";

import { cn } from "@/lib/utils";

/** Brand faces (DESIGN.md §2). Shared by every root layout (DECISION_LOG D-021). */
const display = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-bodoni",
  display: "swap",
});
// The product card's faces (D-044): a bold grotesque for names and prices, a clean UI sans for labels.
const cardDisplay = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-bricolage",
  display: "swap",
});
const cardUi = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});
const sans = Jost({ subsets: ["latin"], variable: "--font-jost", display: "swap" });
// Not preloaded: one root layout serves both locales and next/font preloads per module, so a
// preload would tax every English page. On /fa the faces are requested as soon as text lays out;
// `swap` + Tahoma fallback cover the gap (docs/I18N.md §3).
const persian = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-vazirmatn",
  display: "swap",
  preload: false,
});
const persianDisplay = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  variable: "--font-persian-display",
  display: "swap",
  preload: false,
});

export const fontVariables = cn(
  display.variable,
  sans.variable,
  persian.variable,
  persianDisplay.variable,
  cardDisplay.variable,
  cardUi.variable,
);
