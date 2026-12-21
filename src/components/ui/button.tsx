import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type * as React from "react";

import { cn } from "@/lib/utils";

/**
 * NØVA button (DESIGN.md §6, D-045). Rounded, bold labels. The `signal` variant's lime wipe is a
 * ::before layer behind the content (`isolate` + `-z-10`), so plain text children work.
 */
const buttonVariants = cva(
  [
    "group/button relative isolate inline-flex shrink-0 items-center justify-center gap-3 overflow-hidden rounded-lg",
    "type-label whitespace-nowrap outline-none select-none",
    "transition-colors duration-300 ease-out-soft active:translate-y-px",
    "disabled:pointer-events-none disabled:opacity-40",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        signal: [
          "bg-foreground text-background",
          "before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:bg-lime",
          "before:transition-transform before:duration-300 before:ease-out-soft rtl:before:origin-right",
          "hover:text-foreground hover:before:scale-x-100 focus-visible:text-foreground focus-visible:before:scale-x-100",
        ],
        outline:
          "border-2 border-border-strong text-foreground hover:border-foreground hover:bg-surface-raised",
        ghost: "text-foreground hover:bg-surface-raised",
        link: [
          "px-0 text-foreground",
          "after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-current",
          "after:transition-transform after:duration-300 after:ease-out-soft rtl:after:origin-right",
          "hover:after:scale-x-100 focus-visible:after:scale-x-100",
        ],
      },
      size: {
        md: "h-12 px-6",
        sm: "h-10 px-4",
        icon: "size-11",
        inline: "h-auto py-1",
      },
    },
    defaultVariants: { variant: "signal", size: "md" },
  },
);

export interface ButtonProps
  extends React.ComponentProps<"button">, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...(!asChild && !props.type ? { type: "button" as const } : {})}
      {...props}
    />
  );
}

/** Arrow glyph that nudges on hover (used inside buttons and links). */
function ButtonArrow({
  direction = "right",
  className,
}: {
  direction?: "right" | "down";
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block transition-transform duration-300 ease-out-soft",
        direction === "right"
          ? "group-hover/button:translate-x-1 rtl:-scale-x-100 rtl:group-hover/button:-translate-x-1"
          : "group-hover/button:translate-y-0.5",
        className,
      )}
    >
      {direction === "right" ? "→" : "↓"}
    </span>
  );
}

export { Button, ButtonArrow, buttonVariants };
