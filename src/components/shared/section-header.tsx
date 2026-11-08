import type * as React from "react";

import { cn } from "@/lib/utils";

import { TechLabel } from "./tech-label";

export interface SectionHeaderProps {
  id: string;
  kicker: string;
  title: string;
  meta?: React.ReactNode;
  className?: string;
}

/** Kicker + serif title + optional end-aligned action. */
export function SectionHeader({ id, kicker, title, meta, className }: SectionHeaderProps) {
  return (
    <header className={cn("nv-grid items-end gap-y-4", className)}>
      <div className="col-span-full flex flex-col gap-3 md:col-span-5 lg:col-span-8">
        <TechLabel as="p">{kicker}</TechLabel>
        <h2 id={id} className="type-display-lg">
          {title}
        </h2>
      </div>
      {meta ? (
        <div className="col-span-full md:col-span-3 md:justify-self-end lg:col-span-4">{meta}</div>
      ) : null}
    </header>
  );
}
