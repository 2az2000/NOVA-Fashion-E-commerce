import type { NavItem } from "../config";

export type NavKey = NavItem["labelKey"];

const under = (pathname: string, base: string) =>
  pathname === base || pathname.startsWith(`${base}/`);

/**
 * Which primary navigation item is the current page (the header's active state).
 * `pathname` has no locale prefix. "New in" is the shop sorted by newest, so it wins over "Shop"
 * on that URL; every other shop URL (filters, categories) belongs to "Shop".
 */
export function currentNavKey(pathname: string, sort: string | null): NavKey | null {
  if (pathname === "/shop" && sort === "newest") return "newIn";
  if (under(pathname, "/shop")) return "shop";
  if (under(pathname, "/collections")) return "collections";
  if (under(pathname, "/lookbook")) return "lookbook";
  return null;
}
