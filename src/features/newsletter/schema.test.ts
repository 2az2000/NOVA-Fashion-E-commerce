import { describe, expect, it } from "vitest";

import en from "@/messages/en.json";
import fa from "@/messages/fa.json";

import { isNewsletterErrorKey, newsletterSchema } from "./schema";

describe("newsletterSchema", () => {
  it("accepts a valid email", () => {
    expect(newsletterSchema.safeParse({ email: "studio@nova.example" }).success).toBe(true);
  });

  it("rejects invalid input with a message key present in both locales", () => {
    const result = newsletterSchema.safeParse({ email: "not-an-email" });
    expect(result.success).toBe(false);
    const key = result.error?.issues[0]?.message;
    expect(isNewsletterErrorKey(key)).toBe(true);
    if (!isNewsletterErrorKey(key)) return;
    expect(en.Newsletter.errors[key]).toBeTruthy();
    expect(fa.Newsletter.errors[key]).toBeTruthy();
  });

  it("rejects over-long addresses", () => {
    const result = newsletterSchema.safeParse({ email: `${"a".repeat(250)}@nova.example` });
    expect(result.success).toBe(false);
  });
});
