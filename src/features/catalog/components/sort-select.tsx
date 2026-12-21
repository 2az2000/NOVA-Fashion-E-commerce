"use client";

import { ChevronDownIcon } from "lucide-react";
import { useId } from "react";

import { useRouter } from "@/i18n/navigation";

/** Sort control: a native select in a pill; each option carries its server-built URL. */
export function SortSelect({
  label,
  value,
  options,
}: {
  label: string;
  value: string;
  options: { value: string; label: string; href: string }[];
}) {
  const router = useRouter();
  const id = useId();
  return (
    <div className="sf-sort">
      <label htmlFor={id} className="sf-sort-label">
        {label}
      </label>
      <div className="sf-sort-field">
        <select
          id={id}
          value={value}
          onChange={(event) => {
            const option = options.find((candidate) => candidate.value === event.target.value);
            if (option) router.push(option.href, { scroll: false });
          }}
          className="sf-sort-select"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span aria-hidden="true" className="sf-sort-chev">
          <ChevronDownIcon strokeWidth={2} />
        </span>
      </div>
    </div>
  );
}
