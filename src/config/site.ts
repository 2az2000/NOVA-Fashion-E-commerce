export interface SocialLink {
  label: string;
  /** `null` until the account exists — rendered as a non-link "soon" label, never a fake URL. */
  href: string | null;
}

export const siteConfig = {
  name: "NØVA",
  title: "NØVA — Beyond the ordinary",
  description:
    "Experimental premium unisex fashion. Oversized technical garments engineered in the space between body and signal.",
  version: "0.1.0",
  chapter: { index: "01", title: "Null Space", season: "SS27" },
  socials: [
    { label: "Instagram", href: null },
    { label: "TikTok", href: null },
    { label: "YouTube", href: null },
  ] satisfies SocialLink[],
} as const;
