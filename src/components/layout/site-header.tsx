"use client";

import { useTranslations } from "next-intl";
import { useRef } from "react";

import { AnchorLink } from "@/components/shared/anchor-link";
import { Wordmark } from "@/components/shared/wordmark";
import { Bag } from "@/features/cart/components/bag";
import { LocaleSwitch } from "@/features/navigation/components/locale-switch";
import { MobileMenu } from "@/features/navigation/components/mobile-menu";
import { primaryNav } from "@/features/navigation/config";
import { ScrollTrigger, useGSAP } from "@/lib/motion/gsap";

const SOLID_AFTER = 80;
const HIDE_AFTER = 240;

/**
 * Fixed header (DESIGN.md §6 Navigation). Transparent over the hero, solid after 80px, hides on
 * scroll down and returns on scroll up. State is written to data attributes (no React renders);
 * CSS transitions own the transform. Intro animates the children marked `data-intro-el`.
 */
export function SiteHeader() {
  const header = useRef<HTMLElement>(null);
  const t = useTranslations();

  useGSAP(() => {
    const el = header.current;
    if (!el) return;
    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        const y = self.scroll();
        el.dataset.solid = String(y > SOLID_AFTER);
        const menuOpen = document.body.hasAttribute("data-scroll-locked");
        el.dataset.hidden = String(!menuOpen && self.direction === 1 && y > HIDE_AFTER);
      },
    });
    return () => trigger.kill();
  });

  return (
    <header
      ref={header}
      data-solid="false"
      data-hidden="false"
      className="fixed inset-x-0 top-0 z-40 border-b border-transparent transition-[transform,background-color,border-color] duration-300 ease-out-soft data-[hidden=true]:-translate-y-full data-[solid=true]:border-border data-[solid=true]:bg-background/90"
    >
      <div className="flex h-16 items-center justify-between gap-6 px-page">
        <AnchorLink
          href="#top"
          className="inline-flex h-11 items-center"
          aria-label={t("Common.brandHome")}
          data-intro-el="header"
        >
          <Wordmark className="text-xl" />
        </AnchorLink>

        <nav aria-label={t("Nav.primary")} className="hidden lg:block" data-intro-el="header">
          <ul className="flex items-center gap-10">
            {primaryNav.map((item) => (
              <li key={item.href}>
                <AnchorLink
                  href={item.href}
                  className="group inline-flex h-11 items-center gap-2 type-label"
                >
                  <span
                    aria-hidden="true"
                    className="text-subtle-foreground transition-colors group-hover:text-accent"
                  >
                    {item.index}
                  </span>
                  <span className="relative after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 group-hover:after:scale-x-100 rtl:after:origin-right">
                    {t(`Nav.${item.labelKey}`)}
                  </span>
                </AnchorLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1" data-intro-el="header">
          <LocaleSwitch className="hidden px-3 lg:inline-flex" />
          <Bag />
          <MobileMenu className="lg:hidden" />
        </div>
      </div>
    </header>
  );
}
