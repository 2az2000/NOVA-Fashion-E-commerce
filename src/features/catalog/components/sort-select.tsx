"use client";

import { ChevronDownIcon } from "lucide-react";
import { useId } from "react";

import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** Sort control: a native select; each option carries its server-built URL. */
export function SortSelect({
  label,
  value,
  options,
  className,
}: {
  className?: string;
  label: string;
  value: string;
  options: { value: string; label: string; href: string }[];
}) {
  const router = useRouter();
  const id = useId();
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <label htmlFor={id} className="sr-only sm:not-sr-only sm:type-label sm:text-muted-foreground">
        {label}
      </label>
      <div className="relative max-md:flex-1">
        <select
          id={id}
          value={value}
          onChange={(event) => {
            const option = options.find((candidate) => candidate.value === event.target.value);
            if (option) router.push(option.href, { scroll: false });
          }}
          className="h-10 w-full appearance-none border border-border-strong bg-panel ps-3 pe-9 type-label text-foreground outline-none focus-visible:border-accent md:w-auto"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon
          aria-hidden="true"
          strokeWidth={1.5}
          className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
      </div>
    </div>
  );
}
