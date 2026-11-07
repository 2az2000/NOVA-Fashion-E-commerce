import { JetBrains_Mono, Sora, Space_Grotesk, Vazirmatn } from "next/font/google";

import { cn } from "@/lib/utils";

/** Brand faces (DESIGN.md §2). Shared by every root layout (DECISION_LOG D-021). */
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
// Not preloaded: one root layout serves both locales and next/font preloads per module, so a
// preload would tax every English page. On /fa the face is requested as soon as text lays out;
// `swap` + Tahoma fallback cover the gap (docs/I18N.md §3).
const persian = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-vazirmatn",
  display: "swap",
  preload: false,
});

export const fontVariables = cn(display.variable, sans.variable, mono.variable, persian.variable);
