"use client";

import { type ReactNode, useEffect, useRef } from "react";

import { useCartStore } from "@/features/cart/store/cart-store";

/** Scroll distance after which the bar turns into the compact dock (and the notice line leaves). */
const SOLID_AFTER = 40;
/** Scroll distance after which scrolling down hides the header. */
const HIDE_AFTER = 320;
/** Ignore jitter: a hide or return needs this much movement in one direction. */
const DEAD_ZONE = 6;

/**
 * The fixed header's element and its scroll behaviour (DESIGN.md §6): transparent over the hero,
 * a compact floating dock after 40px, hidden on scroll down and back on scroll up. The state is
 * written to `data-solid` / `data-hidden` (no React renders, one passive scroll listener, no rAF);
 * `header.css` owns every transition and `--nv-stick-top`, the offset sticky page parts follow.
 */
export function HeaderShell({ children }: { children: ReactNode }) {
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const el = header.current;
      if (!el) return;
      const y = window.scrollY;
      el.dataset.solid = String(y > SOLID_AFTER);
      if (y < HIDE_AFTER) el.dataset.hidden = "false";
      else if (Math.abs(y - last) >= DEAD_ZONE) {
        const menuOpen = document.body.hasAttribute("data-scroll-locked");
        el.dataset.hidden = String(!menuOpen && y > last);
      } else return;
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Adding from far down the page: bring the header back so the new count is visible.
  useEffect(
    () =>
      useCartStore.subscribe((state, previous) => {
        if (state.announcement !== previous.announcement && state.announcement?.kind === "added") {
          if (header.current) header.current.dataset.hidden = "false";
        }
      }),
    [],
  );

  return (
    <header ref={header} data-solid="false" data-hidden="false" className="hd">
      {children}
    </header>
  );
}
