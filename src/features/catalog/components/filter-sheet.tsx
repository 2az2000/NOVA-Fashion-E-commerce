"use client";

import { useState } from "react";
import type * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

/** Mobile filters: full-height sheet with a sticky "Show N results" (DESIGN.md §9). */
export function FilterSheet({
  triggerLabel,
  title,
  description,
  closeLabel,
  showLabel,
  className,
  children,
}: {
  triggerLabel: string;
  title: string;
  description: string;
  closeLabel: string;
  showLabel: string;
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className={className}>
          {triggerLabel}
        </Button>
      </SheetTrigger>
      <SheetContent closeLabel={closeLabel}>
        <div className="flex h-16 shrink-0 items-center border-b border-border px-6">
          <SheetTitle>{title}</SheetTitle>
        </div>
        <SheetDescription className="sr-only">{description}</SheetDescription>
        <div className="flex-1 overflow-y-auto overscroll-contain px-6">{children}</div>
        <div className="shrink-0 border-t border-border p-6">
          <Button className="w-full" onClick={() => setOpen(false)}>
            {showLabel}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
