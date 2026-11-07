"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { AnchorLink } from "@/components/shared/anchor-link";
import { TechLabel } from "@/components/shared/tech-label";
import { Wordmark } from "@/components/shared/wordmark";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { siteConfig } from "@/config/site";

import { primaryNav } from "../config";
import { LocaleSwitch } from "./locale-switch";

/** Full-screen menu for < lg (RESPONSIVE_STRATEGY: navigation). */
export function MobileMenu({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const t = useTranslations();
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className={className}>
          {t("Menu.open")}
        </Button>
      </SheetTrigger>
      <SheetContent side="full" closeLabel={t("Menu.close")}>
        <div className="flex h-16 shrink-0 items-center px-page">
          <SheetTitle>
            <Wordmark className="text-lg" />
            <span className="sr-only"> {t("Menu.title")}</span>
          </SheetTitle>
        </div>
        <SheetDescription className="sr-only">{t("Menu.description")}</SheetDescription>
        <nav aria-label={t("Nav.primary")} className="flex flex-1 flex-col justify-center px-page">
          <ul className="space-y-2">
            {primaryNav.map((item) => (
              <li key={item.href} className="border-b border-border pb-2">
                <AnchorLink
                  href={item.href}
                  onNavigate={() => setOpen(false)}
                  className="group flex items-baseline justify-between gap-4 py-2"
                >
                  <span className="type-display-lg transition-colors group-hover:text-accent">
                    {t(`Nav.${item.labelKey}`)}
                  </span>
                  <span aria-hidden="true" className="type-label text-muted-foreground">
                    {item.index}
                  </span>
                </AnchorLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-wrap items-center justify-between gap-4 px-page py-6">
          <TechLabel>
            {t("Chapter.label", {
              index: siteConfig.chapter.index,
              title: t("Chapter.title"),
            })}
          </TechLabel>
          <TechLabel tone="subtle">{t("Chapter.season")}</TechLabel>
          <LocaleSwitch onNavigate={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
