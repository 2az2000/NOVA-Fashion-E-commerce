import type * as React from "react";

import { cn } from "@/lib/utils";

import { TechLabel } from "./tech-label";

export interface SectionHeaderProps {
  id: string;
  index: string;
  kicker: string;
  /** Title lines; each becomes a masked line for the reveal. */
  title: string[];
  size?: "xl" | "lg";
  meta?: React.ReactNode;
  className?: string;
}

/**
 * Index + kicker + display title + optional meta column. Lines carry `data-reveal="line"` so a
 * surrounding <Reveal> animates them; without JS they are simply visible.
 */
export function SectionHeader({
  id,
  index,
  kicker,
  title,
  size = "xl",
  meta,
  className,
}: SectionHeaderProps) {
  return (
    <header className={cn("nv-grid gap-y-6", className)}>
      <div className="col-span-full flex items-start justify-between gap-6 lg:col-span-6">
        <TechLabel index={index} data-reveal="fade">
          {kicker}
        </TechLabel>
      </div>
      {meta ? (
        <div
          className="col-span-full lg:col-span-4 lg:col-start-9 lg:justify-self-end"
          data-reveal="fade"
        >
          {meta}
        </div>
      ) : null}
      <h2
        id={id}
        className={cn("col-span-full", size === "xl" ? "type-display-xl" : "type-display-lg")}
      >
        {title.map((line, i) => (
          <span
            key={line}
            className={cn("reveal-mask", i % 2 === 1 && "lg:ps-[calc((100%/12)*3)]")}
          >
            <span data-reveal="line" className="block">
              {line}
            </span>
          </span>
        ))}
      </h2>
    </header>
  );
}
