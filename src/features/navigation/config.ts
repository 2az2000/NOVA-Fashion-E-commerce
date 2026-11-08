import type { Messages } from "next-intl";

import { productCategories } from "@/types/catalog";

/** Primary navigation (docs/ROUTES_AND_FLOWS.md navigation map). Labels are `Nav.*` keys. */
export interface NavItem {
  labelKey: Exclude<keyof Messages["Nav"], "primary">;
  href: string;
}

export const primaryNav: NavItem[] = [
  { labelKey: "newIn", href: "/shop?sort=newest" },
  { labelKey: "shop", href: "/shop" },
  { labelKey: "collections", href: "/collections" },
  { labelKey: "lookbook", href: "/lookbook" },
];

/** Footer "Shop" column: every category route. */
export const categoryNav = productCategories.map((category) => ({
  category,
  href: `/shop/${category}`,
}));
