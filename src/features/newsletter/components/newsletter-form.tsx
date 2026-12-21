"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";

import { ButtonArrow } from "@/components/ui/button";

import { isNewsletterErrorKey, type NewsletterErrorKey, newsletterSchema } from "../schema";

type Status =
  { kind: "idle" } | { kind: "error"; messageKey: NewsletterErrorKey } | { kind: "success" };

/**
 * Newsletter UI placeholder (FR-7). Validates with Zod; does NOT send anywhere yet and says so.
 * Swap the submit handler for a Server Action when an email provider is chosen.
 * Styled as a pill field with a round send button (`nl-*` in `home-editorial.css`); the status line
 * is the one live region for hint, error and success.
 */
export function NewsletterForm() {
  const id = useId();
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  // Counts invalid submits so the field's nudge replays each time (parity picks the keyframe name).
  const [attempts, setAttempts] = useState(0);
  const t = useTranslations("Newsletter");

  return (
    <form
      noValidate
      className="nl-form"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const result = newsletterSchema.safeParse({ email: data.get("email") });
        if (!result.success) {
          const key = result.error.issues[0]?.message;
          setAttempts((n) => n + 1);
          setStatus({
            kind: "error",
            messageKey: isNewsletterErrorKey(key) ? key : "invalidEmail",
          });
          return;
        }
        setStatus({ kind: "success" });
        event.currentTarget.reset();
      }}
    >
      <label htmlFor={`${id}-email`} className="nl-label type-label">
        {t("email")}
      </label>
      <div className="nl-field" data-state={status.kind} data-tick={attempts % 2}>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder={t("placeholder")}
          dir="ltr"
          aria-invalid={status.kind === "error"}
          aria-describedby={`${id}-status`}
          onChange={() => status.kind !== "idle" && setStatus({ kind: "idle" })}
          className="nl-input type-body-lg"
        />
        <button type="submit" className="nl-send group/button">
          <span className="sr-only">{t("submit")}</span>
          <ButtonArrow />
        </button>
      </div>
      <p
        id={`${id}-status`}
        role="status"
        aria-live="polite"
        className="nl-status type-label"
        data-kind={status.kind}
      >
        <span className="nl-status-icon" aria-hidden="true">
          {status.kind === "error" ? "!" : status.kind === "success" ? "✓" : ""}
        </span>
        <span>
          {status.kind === "error"
            ? t(`errors.${status.messageKey}`)
            : status.kind === "success"
              ? t("success")
              : t("hint")}
        </span>
      </p>
    </form>
  );
}
