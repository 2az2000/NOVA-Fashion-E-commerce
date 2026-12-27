"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  Suspense,
  useEffect,
  useRef,
  useState,
} from "react";

import { Link, usePathname } from "@/i18n/navigation";

import { primaryNav } from "../config";
import { currentNavKey, type NavKey } from "../lib/current";

type Panels = Partial<Record<NavKey, ReactNode>>;

/** Pointer leaves are forgiven for this long, so crossing the gap to the panel does not close it. */
const CLOSE_DELAY = 160;

/**
 * Desktop primary navigation (>= lg). Each item is a plain link; "Shop" and "Collections" also
 * carry a panel of real photographs, passed in already rendered by the server. A panel opens on
 * mouse hover or keyboard focus (never on touch, where the tap just follows the link), closes on
 * Escape, on leaving and on navigation, and is `inert` while closed so it is never in the tab order.
 * The current page is marked with `aria-current` and a lime pill.
 */
export function PrimaryNav({ panels }: { panels: Panels }) {
  const t = useTranslations();
  return (
    <nav aria-label={t("Nav.primary")} className="hd-nav hidden lg:block">
      {/* useSearchParams needs a boundary; the fallback is the same links, none current. */}
      <Suspense fallback={<NavList panels={{}} current={null} />}>
        <NavListWithCurrent panels={panels} />
      </Suspense>
    </nav>
  );
}

function NavListWithCurrent({ panels }: { panels: Panels }) {
  const pathname = usePathname();
  const sort = useSearchParams().get("sort");
  return <NavList panels={panels} current={currentNavKey(pathname, sort)} />;
}

function NavList({ panels, current }: { panels: Panels; current: NavKey | null }) {
  const t = useTranslations();
  const pathname = usePathname();
  // The open panel belongs to the page it was opened on, so navigating closes it without an effect.
  const [opened, setOpened] = useState<{ key: NavKey; path: string } | null>(null);
  const open = opened?.path === pathname ? opened.key : null;
  // A panel's photographs are mounted on its first opening (so the closed page has no second copy of
  // every collection and category link), then kept so closing can fade.
  const [mounted, setMounted] = useState<NavKey[]>([]);
  const setOpen = (key: NavKey | null) => {
    setOpened(key ? { key, path: pathname } : null);
    if (key) setMounted((keys) => (keys.includes(key) ? keys : [...keys, key]));
  };
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const cancel = () => clearTimeout(timer.current);
  const close = () => {
    cancel();
    setOpen(null);
  };
  useEffect(() => cancel, []);

  const onEnter = (key: NavKey) => (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    cancel();
    setOpen(key);
  };
  const onLeave = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    cancel();
    timer.current = setTimeout(() => setOpen(null), CLOSE_DELAY);
  };
  const onFocus = (key: NavKey) => () => {
    cancel();
    setOpen(key);
  };
  const onBlur = (event: FocusEvent<HTMLLIElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) close();
  };
  const onKeyDown = (key: NavKey) => (event: KeyboardEvent<HTMLLIElement>) => {
    if (event.key !== "Escape" || open !== key) return;
    close();
    // Focus inside the panel goes back to the item's own link.
    event.currentTarget.querySelector<HTMLElement>(":scope > a")?.focus();
    event.stopPropagation();
  };

  return (
    <ul className="hd-nav-list">
      {primaryNav.map((item) => {
        const key = item.labelKey;
        const panel = panels[key];
        const isOpen = open === key;
        return (
          <li
            key={item.href}
            data-open={isOpen ? "true" : undefined}
            className="hd-nav-item"
            onPointerEnter={panel ? onEnter(key) : undefined}
            onPointerLeave={panel ? onLeave : undefined}
            onFocus={panel ? onFocus(key) : undefined}
            onBlur={panel ? onBlur : undefined}
            onKeyDown={panel ? onKeyDown(key) : undefined}
          >
            <Link
              href={item.href}
              aria-current={current === key ? "page" : undefined}
              data-current={current === key ? "true" : undefined}
              className="hd-link"
            >
              <span>{t(`Nav.${key}`)}</span>
            </Link>
            {panel && (isOpen || mounted.includes(key)) ? (
              <div
                className="hd-panel"
                role="group"
                aria-label={t(key === "shop" ? "Header.shopPanel" : "Header.collectionsPanel")}
                inert={!isOpen}
              >
                {panel}
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
