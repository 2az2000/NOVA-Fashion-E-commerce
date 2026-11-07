import type { Messages } from "next-intl";

/**
 * Primary navigation. In-page anchors on the homepage until the catalogue routes land (Phase 3,
 * docs/ROUTES_AND_FLOWS.md). Labels are `Nav.*` message keys.
 */
export interface NavItem {
  index: string;
  labelKey: Exclude<keyof Messages["Nav"], "primary">;
  href: `#${string}`;
}

export const primaryNav: NavItem[] = [
  { index: "Ø1", labelKey: "collection", href: "#collection" },
  { index: "Ø2", labelKey: "shop", href: "#featured" },
  { index: "Ø3", labelKey: "lookbook", href: "#lookbook" },
];
