import type Lenis from "lenis";

/**
 * Holder for the active Lenis instance (set by <SmoothScroll />) and an anchor-scroll helper that
 * works with or without Lenis and moves focus to the target for keyboard/screen-reader users.
 */
let lenis: Lenis | null = null;

export function setLenis(instance: Lenis | null): void {
  lenis = instance;
}

export function getLenis(): Lenis | null {
  return lenis;
}

export function scrollToTarget(hash: string): void {
  const id = hash.replace(/^#/, "");
  const target = id ? document.getElementById(id) : null;
  const focus = () => target?.focus({ preventScroll: true });

  if (!target) {
    if (lenis) lenis.scrollTo(0, { duration: 1.2 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.4, onComplete: focus });
  } else {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    focus();
  }
  history.replaceState(null, "", `#${id}`);
}
