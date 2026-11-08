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
  tone?: Tone;
  as?: "span" | "p" | "div" | "li" | "dt" | "dd";
}

/** Small uppercase label (DESIGN.md §2): kickers, column titles, metadata. */
export function TechLabel({
  tone = "muted",
  as: Tag = "span",
  className,
  children,
  ...props
}: TechLabelProps) {
  return (
    <Tag className={cn("type-label", TONE[tone], className)} {...props}>
      {children}
    </Tag>
  );
}
