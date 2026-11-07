import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Product status badge (DESIGN.md §9): `type-micro`, 1px outline, no fill — except `sale`, the
 * only filled badge. Max two per card; the caller decides which (catalog availability rules).
 */
const badgeVariants = cva(
  "inline-flex h-6 shrink-0 items-center gap-1.5 border px-2 type-micro whitespace-nowrap",
  {
    variants: {
      tone: {
        new: "border-accent text-accent",
        sale: "border-foreground bg-foreground text-background",
        soldOut: "border-border-strong text-muted-foreground",
        lowStock: "border-border-strong text-foreground",
        neutral: "border-border-strong text-muted-foreground",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ tone, className, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ tone }), className)} {...props}>
      {tone === "lowStock" ? <span aria-hidden="true" className="size-1.5 bg-accent" /> : null}
      {children}
    </span>
  );
}

export { badgeVariants };
