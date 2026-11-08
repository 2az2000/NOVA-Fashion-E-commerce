"use client";

import { useEffect } from "react";

import { usePathname } from "@/i18n/navigation";

/**
 * Leaving the homepage while the intro runs must not strand `html[data-intro]`: it hides the
 * header, and the pre-paint failsafe is already cancelled once the hero has started.
 */
export function IntroRouteGuard() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname !== "/") document.documentElement.removeAttribute("data-intro");
  }, [pathname]);
  return null;
}
