import { describe, expect, it } from "vitest";

import { newsletterSchema } from "./schema";

describe("newsletterSchema", () => {
  it("accepts a valid email", () => {
    expect(newsletterSchema.safeParse({ email: "studio@nova.example" }).success).toBe(true);
  });
  it("rejects invalid input with a readable message", () => {
    const result = newsletterSchema.safeParse({ email: "not-an-email" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("Enter a valid email address.");
  });
});
