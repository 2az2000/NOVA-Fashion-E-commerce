"use client";

import { useEffect, useRef } from "react";

import { canRunHeroGL } from "../lib/hero-scene";

/** Starts after the entrance so the static hero stays the fast first paint (LCP). */
const START_DELAY_MS = 1100;

function hasWebGL2(): boolean {
  try {
    return document.createElement("canvas").getContext("webgl2") !== null;
  } catch {
    return false;
  }
}

/**
 * Enhancement layer over the static hero. It adds no content and takes no input, so the page is
 * complete without it. `data-gl` on the section cross-fades static layers and canvas.
 */
export function HeroLiving() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const section = canvas?.parentElement;
    if (!canvas || !section) return;
    const figureBox = section.querySelector<HTMLElement>("[data-hero-figure]");
    const figure = figureBox?.querySelector("img");
    const letters = [...section.querySelectorAll<HTMLElement>("[data-hero-letter]")];
    if (!figureBox || !figure || letters.length === 0) return;

    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection;
    const allowed = canRunHeroGL({
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      saveData: connection?.saveData ?? false,
      cores: navigator.hardwareConcurrency ?? 0,
      webgl2: hasWebGL2(),
    });
    if (!allowed) return;

    let cancelled = false;
    let destroy: (() => void) | undefined;
    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const [{ createHeroRenderer }] = await Promise.all([
            import("../gl/hero-renderer"),
            figure.decode(),
            document.fonts.ready,
          ]);
          if (cancelled) return;
          destroy = createHeroRenderer({
            canvas,
            section,
            figure,
            figureBox,
            letters,
            onStateChange: (running) => {
              if (running) section.dataset.gl = "on";
              else delete section.dataset.gl;
            },
          });
        } catch {
          // Any failure leaves the complete static hero in place.
          delete section.dataset.gl;
        }
      })();
    }, START_DELAY_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      destroy?.();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full opacity-0 transition-opacity duration-700 group-data-[gl=on]/hero:opacity-100"
    />
  );
}
