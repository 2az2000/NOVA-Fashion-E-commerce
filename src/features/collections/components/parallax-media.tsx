"use client";

import { useRef } from "react";
import type * as React from "react";

import { gsap, useGSAP } from "@/lib/motion/gsap";

/**
 * Scrubbed vertical drift of the *inner* media (desktop, motion OK). The wrapper's clip-path
 * reveal belongs to <Reveal>; the image scale belongs to the reveal too — this component only
 * owns `yPercent` of its first child, so no property has two owners.
 */
export function ParallaxMedia({
  depth,
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { depth: number }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 64rem)", () => {
        const inner = root.current?.firstElementChild;
        if (!inner) return;
        gsap.fromTo(
          inner,
          { yPercent: -depth / 2, scale: 1.08 },
          {
            yPercent: depth / 2,
            scale: 1.08,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className={className} {...props}>
      {children}
    </div>
  );
}
