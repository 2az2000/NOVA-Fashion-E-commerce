"use client";

import { useId, useState } from "react";

import { Button, ButtonArrow } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { newsletterSchema } from "../schema";

type Status = { kind: "idle" } | { kind: "error"; message: string } | { kind: "success" };

/**
 * Newsletter UI placeholder (FR-7). Validates with Zod; does NOT send anywhere yet and says so.
 * Swap the submit handler for a Server Action when an email provider is chosen.
 */
export function NewsletterForm() {
  const id = useId();
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  return (
    <form
      noValidate
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const result = newsletterSchema.safeParse({ email: data.get("email") });
        if (!result.success) {
          setStatus({
            kind: "error",
            message: result.error.issues[0]?.message ?? "Invalid email.",
          });
          return;
        }
        setStatus({ kind: "success" });
        event.currentTarget.reset();
      }}
    >
      <label htmlFor={`${id}-email`} className="type-label text-muted-foreground">
        Email
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@domain.com"
          aria-invalid={status.kind === "error"}
          aria-describedby={`${id}-status`}
          onChange={() => status.kind !== "idle" && setStatus({ kind: "idle" })}
          className={cn(
            "h-12 min-w-0 flex-1 border bg-transparent px-4 type-body text-foreground placeholder:text-subtle-foreground",
            "transition-colors outline-none focus-visible:border-accent",
            status.kind === "error" ? "border-destructive" : "border-border-strong",
          )}
        />
        <Button type="submit">
          Join the signal <ButtonArrow />
        </Button>
      </div>
      <p
        id={`${id}-status`}
        role="status"
        aria-live="polite"
        className={cn(
          "min-h-4 type-label",
          status.kind === "error" && "text-destructive",
          status.kind === "success" && "text-accent",
          status.kind === "idle" && "text-subtle-foreground",
        )}
      >
        {status.kind === "error"
          ? status.message
          : status.kind === "success"
            ? "Signal received. Prototype only — no email was sent or stored."
            : "Release notes for each chapter. No spam."}
      </p>
    </form>
  );
}
