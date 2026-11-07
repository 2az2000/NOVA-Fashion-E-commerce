"use client";

import { useRef } from "react";

import { motion } from "@/config/motion";
import { gsap, useGSAP } from "@/lib/motion/gsap";

/**
 * Monumental chrome wordmark revealed by a scan line sweeping left → right
 * (MOTION_SYSTEM.md §3 "Footer wordmark"). Decorative — the brand name is in the header link.
 */
export function FooterWordmark() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: "top 90%", once: true },
        });
        tl.from("[data-wordmark]", {
          clipPath: "inset(0% 100% 0% 0%)",
          duration: 1.4,
          ease: motion.ease.inOut,
        })
          .fromTo(
            "[data-scanline]",
            { left: "0%", autoAlpha: 1 },
            { left: "100%", duration: 1.4, ease: motion.ease.inOut },
            0,
          )
          .to("[data-scanline]", { autoAlpha: 0, duration: motion.duration.fast });
      });
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="relative mt-[clamp(4rem,10vw,10rem)] mb-6 px-page select-none"
    >
      <div
        data-wordmark
        className="text-chrome pt-[0.1em] pb-[0.04em] font-display text-[clamp(5rem,39vw,48rem)] leading-[0.78] font-semibold tracking-[-0.06em] uppercase"
      >
        NØVA
      </div>
      <span
        data-scanline
        className="invisible absolute inset-y-0 w-px bg-accent shadow-[0_0_16px_var(--nv-cyan)]"
      />
    </div>
  );
}
