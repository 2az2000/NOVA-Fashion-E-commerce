import type * as React from "react";

import { cn } from "@/lib/utils";

import { TechLabel } from "./tech-label";

/** Inner-page heading: clears the fixed header, one h1, optional kicker and description. */
export function PageHeader({
  kicker,
  title,
  description,
  children,
  className,
}: {
  kicker?: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "nv-grid gap-y-4 pt-[calc(var(--nv-header-h)+clamp(2rem,6vw,5rem))] pb-10 lg:pb-14",
        className,
      )}
    >
      {kicker ? (
        <TechLabel as="p" className="col-span-full">
          {kicker}
        </TechLabel>
      ) : null}
      <h1 className="col-span-full type-display-lg">{title}</h1>
      {description ? (
        <p className="col-span-full max-w-copy text-muted-foreground lg:col-span-6">
          {description}
        </p>
      ) : null}
      {children ? <div className="col-span-full">{children}</div> : null}
    </header>
  );
}
