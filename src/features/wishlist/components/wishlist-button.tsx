"use client";

import { HeartIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { cn } from "@/lib/utils";

import { useWishlistStore } from "../store/wishlist-store";

/**
 * Heart toggle (FR-6). Pressed state is exposed with aria-pressed. The default is a 44px plain
 * heart; the `card` variant is the product card's round control (D-044): it fills with the signal
 * colour when saved and bursts a ring once — never on load.
 */
export function WishlistButton({
  productId,
  productName,
  colorId,
  variant = "default",
  className,
}: {
  productId: string;
  productName: string;
  colorId?: string;
  variant?: "default" | "card";
  className?: string;
}) {
  const t = useTranslations("Product");
  const saved = useWishlistStore((state) =>
    state.items.some((item) => item.productId === productId),
  );
  const toggle = useWishlistStore((state) => state.toggle);
  const [popped, setPopped] = useState(false);
  const label = saved
    ? t("wishlistRemove", { name: productName })
    : t("wishlistAdd", { name: productName });

  if (variant === "card") {
    return (
      <button
        type="button"
        aria-pressed={saved}
        aria-label={label}
        data-burst={saved && popped ? "true" : undefined}
        onClick={() => setPopped(toggle(productId, colorId))}
        className={cn("pc-round pc-heart", className)}
      >
        <HeartIcon aria-hidden="true" />
        <span aria-hidden="true" className="pc-heart-ring" />
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={label}
      onClick={() => setPopped(toggle(productId, colorId))}
      className={cn(
        "inline-flex size-11 items-center justify-center text-foreground transition-colors hover:text-accent",
        className,
      )}
    >
      <HeartIcon
        aria-hidden="true"
        strokeWidth={1.5}
        className={cn(
          "size-4",
          saved && "fill-current text-accent",
          saved && popped && "heart-pop",
        )}
      />
    </button>
  );
}
