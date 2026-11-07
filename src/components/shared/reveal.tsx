"use client";

import { useRef } from "react";
import type * as React from "react";

import { motion } from "@/config/motion";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";

/**
 * Scroll reveals for server-rendered content (MOTION_SYSTEM.md §3). Children opt in with
 * `data-reveal`: "line" (masked display lines), "fade", "wipe" (image clip), "rule" (hairline).
 * Default CSS state is the final state → no-JS and reduced motion show everything immediately.
 * Reveals play once; they never reverse on scroll-up.
 */
export function Reveal({
  children,
  className,
  as: Tag = "div",
  start = "top 80%",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "section" | "footer";
  start?: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root);
        const trigger = { trigger: root.current, start, once: true };

        const lines = q('[data-reveal="line"]');
        if (lines.length) {
          gsap.from(lines, {
            yPercent: 110,
            duration: motion.duration.slow,
            ease: motion.ease.outSoft,
            stagger: motion.stagger.line,
            scrollTrigger: trigger,
          });
        }
        const fades = q('[data-reveal="fade"]');
        if (fades.length) {
          gsap.from(fades, {
            opacity: 0,
            y: 16,
            duration: motion.duration.base,
            ease: motion.ease.outSoft,
            stagger: motion.stagger.line,
            scrollTrigger: trigger,
          });
        }
        q('[data-reveal="wipe"]').forEach((el) => {
          const inner = el.querySelector("img");
          const tl = gsap.timeline({
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          });
          tl.from(el, { clipPath: "inset(100% 0% 0% 0%)", duration: 1.2, ease: motion.ease.inOut });
          if (inner)
            tl.from(
              inner,
              { scale: 1.12, duration: motion.duration.cinematic, ease: motion.ease.out },
              0,
            );
        });
        const rules = q('[data-reveal="rule"]');
        if (rules.length) {
          gsap.from(rules, {
            scaleX: 0,
            duration: motion.duration.slow,
            ease: motion.ease.inOut,
            stagger: 0.05,
            scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
          });
        }
      });
      // Images inside may change layout after decode on slow networks.
      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", refresh, { once: true });
      return () => window.removeEventListener("load", refresh);
    },
    { scope: root },
  );

  return (
    <Tag ref={root as React.RefObject<HTMLDivElement>} className={className}>
      {children}
    </Tag>
  );
}
