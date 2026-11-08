import { describe, expect, it } from "vitest";

import { MAX_RECENT, pushRecent } from "./recently-viewed";

describe("pushRecent", () => {
  it("puts the newest first without duplicates", () => {
    expect(pushRecent(["prd_a", "prd_b"], "prd_b")).toEqual(["prd_b", "prd_a"]);
  });

  it("stays bounded", () => {
    const long = Array.from({ length: MAX_RECENT }, (_, i) => `prd_${i}`);
    const next = pushRecent(long, "prd_new");
    expect(next).toHaveLength(MAX_RECENT);
    expect(next[0]).toBe("prd_new");
  });
});
