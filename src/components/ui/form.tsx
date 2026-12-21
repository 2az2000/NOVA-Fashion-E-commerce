"use client";

import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { Checkbox as CheckboxPrimitive, RadioGroup as RadioGroupPrimitive } from "radix-ui";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Form controls (DESIGN.md §9, D-045): 48px, rounded, `panel` background, 1px `border-strong`, focus =
 * accent border + ring, label above, error below linked by `aria-describedby`. Rounded checks, round radios.
 * No floating labels. Error/hint text arrives already translated (schemas emit message keys).
 */

const controlBase = [
  "w-full min-w-0 rounded-lg border bg-panel px-4 type-body text-foreground",
  "placeholder:text-subtle-foreground transition-colors outline-none",
  "focus-visible:border-accent focus-visible:ring-1 focus-visible:ring-ring",
  "disabled:cursor-not-allowed disabled:opacity-50",
  "aria-invalid:border-destructive",
];

interface FieldContextValue {
  id: string;
  hintId?: string;
  errorId?: string;
  invalid: boolean;
}

const FieldContext = React.createContext<FieldContextValue | null>(null);

/** Reads the surrounding Field's ids so the control is labelled and described automatically. */
function useFieldControl(props: { id?: string; "aria-describedby"?: string }) {
  const field = React.useContext(FieldContext);
  const describedBy = [props["aria-describedby"], field?.errorId, field?.hintId]
    .filter(Boolean)
    .join(" ");
  return {
    id: props.id ?? field?.id,
    "aria-describedby": describedBy || undefined,
    "aria-invalid": field?.invalid || undefined,
  };
}

export interface FieldProps {
  label: React.ReactNode;
  /** Translated error text; presence marks the control invalid. */
  error?: string;
  hint?: React.ReactNode;
  /** Shown after the label, e.g. the translated "(optional)". */
  optionalLabel?: string;
  className?: string;
  children: React.ReactNode;
}

function Field({ label, error, hint, optionalLabel, className, children }: FieldProps) {
  const id = React.useId();
  const value: FieldContextValue = {
    id: `${id}-control`,
    hintId: hint ? `${id}-hint` : undefined,
    errorId: error ? `${id}-error` : undefined,
    invalid: Boolean(error),
  };
  return (
    <FieldContext.Provider value={value}>
      <div className={cn("flex flex-col gap-2", className)}>
        <label htmlFor={value.id} className="type-label text-muted-foreground">
          {label}
          {optionalLabel ? <span className="text-subtle-foreground"> {optionalLabel}</span> : null}
        </label>
        {children}
        {hint ? (
          <p id={value.hintId} className="type-label text-subtle-foreground">
            {hint}
          </p>
        ) : null}
        {error ? (
          <p id={value.errorId} className="type-label text-destructive">
            {error}
          </p>
        ) : null}
      </div>
    </FieldContext.Provider>
  );
}

function Input({ className, ...props }: React.ComponentProps<"input">) {
  const field = useFieldControl(props);
  return (
    <input data-slot="input" className={cn(controlBase, "h-12", className)} {...props} {...field} />
  );
}

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  const field = useFieldControl(props);
  return (
    <textarea
      data-slot="textarea"
      className={cn(controlBase, "min-h-32 py-3", className)}
      {...props}
      {...field}
    />
  );
}

/** Native select: best mobile UX and accessibility; chevron sits at the inline end. */
function Select({ className, children, ...props }: React.ComponentProps<"select">) {
  const field = useFieldControl(props);
  return (
    <div className="relative">
      <select
        data-slot="select"
        className={cn(controlBase, "h-12 appearance-none pe-10", className)}
        {...props}
        {...field}
      >
        {children}
      </select>
      <ChevronDownIcon
        aria-hidden="true"
        strokeWidth={1.5}
        className="pointer-events-none absolute end-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  );
}

function Checkbox({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root> & { children?: React.ReactNode }) {
  const id = React.useId();
  return (
    <div className="flex items-start gap-3">
      <CheckboxPrimitive.Root
        id={props.id ?? id}
        data-slot="checkbox"
        className={cn(
          "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-sm border border-border-strong bg-panel",
          "outline-none focus-visible:border-accent focus-visible:ring-1 focus-visible:ring-ring",
          "data-[state=checked]:border-foreground data-[state=checked]:bg-foreground data-[state=checked]:text-background",
          "disabled:opacity-50",
          className,
        )}
        {...props}
      >
        <CheckboxPrimitive.Indicator>
          <CheckIcon className="size-3.5" strokeWidth={2} aria-hidden="true" />
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      {children ? (
        <label htmlFor={props.id ?? id} className="type-body text-foreground">
          {children}
        </label>
      ) : null}
    </div>
  );
}

function RadioCardGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-card-group"
      className={cn("grid gap-3", className)}
      {...props}
    />
  );
}

/** Selectable card (shipping method, saved address): round indicator + free-form content. */
function RadioCard({
  className,
  children,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-card"
      className={cn(
        "group/radio flex w-full items-start gap-4 rounded-xl border border-border-strong bg-panel p-4 text-start",
        "transition-colors outline-none hover:border-foreground",
        "focus-visible:border-accent focus-visible:ring-1 focus-visible:ring-ring",
        "data-[state=checked]:border-foreground data-[state=checked]:bg-surface",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-border-strong group-data-[state=checked]/radio:border-foreground"
      >
        <RadioGroupPrimitive.Indicator className="size-2 rounded-full bg-foreground" />
      </span>
      <span className="min-w-0 flex-1">{children}</span>
    </RadioGroupPrimitive.Item>
  );
}

export { Checkbox, Field, Input, RadioCard, RadioCardGroup, Select, Textarea };
