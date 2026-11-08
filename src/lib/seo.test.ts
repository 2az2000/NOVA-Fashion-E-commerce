import { describe, expect, it } from "vitest";

import en from "@/messages/en.json";
import fa from "@/messages/fa.json";

import { localizedAlternates } from "./seo";

describe("localizedAlternates", () => {
  it("builds canonical and hreflang for a page", () => {
    expect(localizedAlternates("fa", "/shop")).toEqual({
      canonical: "/fa/shop",
      languages: { en: "/en/shop", fa: "/fa/shop", "x-default": "/en/shop" },
    });
  });

  it("does not add a trailing slash for the homepage", () => {
    expect(localizedAlternates("en", "/")?.canonical).toBe("/en");
  });
});

describe("message catalogues", () => {
  const keys = (value: object, prefix = ""): string[] =>
    Object.entries(value).flatMap(([key, child]) =>
      typeof child === "object" && child !== null
        ? keys(child as object, `${prefix}${key}.`)
        : [`${prefix}${key}`],
    );

  it("en and fa define exactly the same keys (CLAUDE.md rule 2)", () => {
    expect(keys(fa).sort()).toEqual(keys(en).sort());
  });
});
