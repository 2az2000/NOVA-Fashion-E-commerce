"use client";

import { useRef } from "react";
import type * as React from "react";

import { motion } from "@/config/motion";
import { gsap, useGSAP } from "@/lib/motion/gsap";

/**
 * Card list with staggered entrance and (desktop) offset columns that drift on scroll
 * (MOTION_SYSTEM.md §3 "Featured cards"). Final state is the CSS default.
 */
export function StaggeredGrid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const root = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 64rem)" },
        (context) => {
          const { motion: motionOk, desktop } = context.conditions as {
            motion: boolean;
            desktop: boolean;
          };
          if (!motionOk) return;
          const cards = gsap.utils.toArray<HTMLElement>("[data-card]", root.current);
          gsap.from(cards, {
            y: 48,
            opacity: 0,
            duration: motion.duration.base,
            ease: motion.ease.outSoft,
            stagger: motion.stagger.card,
            scrollTrigger: { trigger: root.current, start: "top 80%", once: true },
          });
          if (desktop) {
            // Drift uses yPercent so it never fights the entrance tween's `y` (one owner per property).
            cards.forEach((card, i) => {
              if (i % 2 === 0) return;
              gsap.to(card, {
                yPercent: -10,
                ease: "none",
                scrollTrigger: {
                  trigger: root.current,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.6,
                },
              });
            });
          }
        },
      );
    },
    { scope: root },
  );

  return (
    <ul ref={root} className={className} role="list">
      {children}
    </ul>
  );
}
