import { describe, expect, it } from "vitest";

import { placeholderShapes, productImageTypes } from "@/types/media";

import { isPlaceholderUrl, parsePlaceholderUrl, placeholderUrl } from "./media";

describe("placeholder URLs", () => {
  it("round-trips every shape × view", () => {
    for (const shape of placeholderShapes) {
      for (const type of productImageTypes) {
        expect(parsePlaceholderUrl(placeholderUrl(shape, type))).toEqual({ shape, type });
      }
    }
  });

  it("does not treat file URLs as placeholders", () => {
    expect(isPlaceholderUrl("/assets/images/products/x.jpg")).toBe(false);
    expect(parsePlaceholderUrl("/assets/images/products/x.jpg")).toBeNull();
  });

  it("rejects unknown shapes and views", () => {
    expect(parsePlaceholderUrl("placeholder:kimono/front")).toBeNull();
    expect(parsePlaceholderUrl("placeholder:hoodie/360")).toBeNull();
    expect(parsePlaceholderUrl("placeholder:hoodie")).toBeNull();
  });
});
