import type * as React from "react";

import { cn } from "@/lib/utils";

type Tone = "muted" | "foreground" | "accent" | "subtle";

const TONE: Record<Tone, string> = {
  muted: "text-muted-foreground",
  foreground: "text-foreground",
  accent: "text-accent",
  subtle: "text-subtle-foreground",
};

export interface TechLabelProps extends React.HTMLAttributes<HTMLElement> {
  /** Decorative index such as "Ø1" or "N-01" — hidden from assistive tech. */
  index?: string;
  tone?: Tone;
  as?: "span" | "p" | "div" | "li" | "dt" | "dd";
  /** Small status dot (e.g. live scan). */
  dot?: boolean;
}

/** Mono technical label (DESIGN.md §5.2): index — text, uppercase, tracked. */
export function TechLabel({
  index,
  tone = "muted",
  as: Tag = "span",
  dot = false,
  className,
  children,
  ...props
}: TechLabelProps) {
  return (
    <Tag
      className={cn("inline-flex items-center gap-2 type-label", TONE[tone], className)}
      {...props}
    >
      {dot ? <span aria-hidden="true" className="size-1.5 bg-accent" /> : null}
      {index ? (
        <>
          <span aria-hidden="true" className="text-foreground">
            {index}
          </span>
          <span aria-hidden="true" className="text-subtle-foreground">
            —
          </span>
        </>
      ) : null}
      <span>{children}</span>
    </Tag>
  );
}
