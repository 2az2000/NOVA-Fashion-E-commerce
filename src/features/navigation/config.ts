import type { Messages } from "next-intl";

import { productCategories } from "@/types/catalog";

/** Primary navigation (docs/ROUTES_AND_FLOWS.md navigation map). Labels are `Nav.*` keys. */
export interface NavItem {
  index: string;
  labelKey: Exclude<keyof Messages["Nav"], "primary">;
  href: string;
}

export const primaryNav: NavItem[] = [
  { index: "Ø1", labelKey: "newIn", href: "/shop?sort=newest" },
  { index: "Ø2", labelKey: "shop", href: "/shop" },
  { index: "Ø3", labelKey: "collections", href: "/collections" },
  { index: "Ø4", labelKey: "lookbook", href: "/lookbook" },
];

/** Footer "Shop" column: every category route. */
export const categoryNav = productCategories.map((category) => ({
  category,
  href: `/shop/${category}`,
}));
