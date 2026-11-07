export interface SocialLink {
  label: string;
  /** `null` until the account exists — rendered as a non-link "soon" label, never a fake URL. */
  href: string | null;
}

/** Locale-neutral site facts. Titles, descriptions and chapter names live in messages. */
export const siteConfig = {
  name: "NØVA",
  version: "0.1.0",
  chapter: { index: "01" },
  socials: [
    { label: "Instagram", href: null },
    { label: "TikTok", href: null },
    { label: "YouTube", href: null },
  ] satisfies SocialLink[],
} as const;
