"use client";

import type * as React from "react";

import { scrollToTarget } from "@/lib/motion/scroll";

export interface AnchorLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: `#${string}`;
  /** Called after the scroll starts (e.g. close the mobile menu). */
  onNavigate?: () => void;
}

/**
 * In-page link. Native anchor without JS; with JS it scrolls via Lenis (when active) and moves
 * focus to the target section so keyboard and screen-reader users land in the right place.
 */
export function AnchorLink({ href, onNavigate, onClick, ...props }: AnchorLinkProps) {
  return (
    <a
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        onNavigate?.();
        // Let a closing sheet release scroll lock before scrolling.
        requestAnimationFrame(() => scrollToTarget(href));
      }}
      {...props}
    />
  );
}
