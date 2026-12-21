"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

/** − / value / + stepper; 36px buttons in a 44px-tall row (touch-safe with the row padding). */
export function QuantityStepper({
  value,
  max,
  onChange,
  label,
  className,
}: {
  value: number;
  max: number;
  onChange: (next: number) => void;
  /** Accessible name of the thing being counted, e.g. the product name. */
  label: string;
  className?: string;
}) {
  const t = useTranslations("Bag");
  const format = useFormatter();
  return (
    <div
      className={cn("inline-flex items-center rounded-full border border-border-strong", className)}
    >
      <button
        type="button"
        className="inline-flex size-9 items-center justify-center rounded-full hover:bg-surface-raised disabled:opacity-40"
        aria-label={t("decrease", { name: label })}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <MinusIcon className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
      </button>
      <output className="w-8 text-center type-label tabular-nums" aria-live="polite">
        {format.number(value)}
      </output>
      <button
        type="button"
        className="inline-flex size-9 items-center justify-center rounded-full hover:bg-surface-raised disabled:opacity-40"
        aria-label={t("increase", { name: label })}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <PlusIcon className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
      </button>
    </div>
  );
}
