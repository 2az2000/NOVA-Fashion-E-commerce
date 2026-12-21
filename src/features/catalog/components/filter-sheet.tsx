"use client";

import { SlidersHorizontalIcon, XIcon } from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import type * as React from "react";

import { Button } from "@/components/ui/button";

/**
 * Phone filters (D-047): a bottom sheet that rises over the page. The same panel as the sidebar
 * (chips, groups, price) sits inside it, and the apply bar at the foot always says what the filters
 * leave: "Show 12 products". Filters are links, so the count updates while the sheet stays open.
 */
export function FilterSheet({
  triggerLabel,
  activeCount,
  title,
  description,
  closeLabel,
  showLabel,
  className,
  children,
}: {
  triggerLabel: string;
  activeCount: string | null;
  title: string;
  description: string;
  closeLabel: string;
  showLabel: string;
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button variant="outline" size="sm" className={className}>
          <SlidersHorizontalIcon aria-hidden="true" strokeWidth={2} className="size-4" />
          {triggerLabel}
          {activeCount ? (
            <span aria-hidden="true" className="sf-trigger-count">
              {activeCount}
            </span>
          ) : null}
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="sf-overlay" />
        <Dialog.Content className="sf-sheet" data-lenis-prevent>
          <span aria-hidden="true" className="sf-grab" />
          <div className="sf-sheet-head">
            <Dialog.Title className="sf-sheet-title">{title}</Dialog.Title>
            <Dialog.Close className="sf-sheet-close" aria-label={closeLabel}>
              <XIcon aria-hidden="true" strokeWidth={2} />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">{description}</Dialog.Description>
          <div className="sf-sheet-body">{children}</div>
          <div className="sf-sheet-foot">
            <Button className="w-full" onClick={() => setOpen(false)}>
              {showLabel}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
