import { z } from "zod";

import type { Messages } from "next-intl";

/** Zod schemas emit message keys, resolved by the form layer (docs/I18N.md §2). */
export type NewsletterErrorKey = keyof Messages["Newsletter"]["errors"];

const invalidEmail: NewsletterErrorKey = "invalidEmail";

export const newsletterSchema = z.object({
  email: z.email({ error: invalidEmail }).max(254, { error: invalidEmail }),
});

export type NewsletterInput = z.infer<typeof newsletterSchema>;

export function isNewsletterErrorKey(value: unknown): value is NewsletterErrorKey {
  return value === invalidEmail;
}
