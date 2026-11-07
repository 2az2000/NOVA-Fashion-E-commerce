/** Primary navigation. In-page anchors until dedicated routes exist (PRODUCT_REQUIREMENTS §5). */
export interface NavItem {
  index: string;
  label: string;
  href: `#${string}`;
}

export const primaryNav: NavItem[] = [
  { index: "Ø1", label: "Collection", href: "#collection" },
  { index: "Ø2", label: "Shop", href: "#featured" },
  { index: "Ø3", label: "Lookbook", href: "#lookbook" },
];
