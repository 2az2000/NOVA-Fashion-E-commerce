import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Product status badge (DESIGN.md §9, D-045): `type-micro` pills — new lime, sale flame, low stock
 * amber, sold out ink. Max two per card; the caller decides which (catalog availability rules).
 */
const badgeVariants = cva(
  "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full border border-transparent px-2.5 type-micro whitespace-nowrap",
  {
    variants: {
      tone: {
        new: "bg-lime text-foreground",
        sale: "bg-flame text-surface",
        soldOut: "bg-foreground text-background",
        lowStock: "bg-amber text-foreground",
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
      {tone === "lowStock" ? (
        <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground" />
      ) : null}
      {children}
    </span>
  );
}

export { badgeVariants };
