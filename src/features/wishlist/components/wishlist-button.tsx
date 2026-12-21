"use client";

import { HeartIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { cn } from "@/lib/utils";

import { useWishlistStore } from "../store/wishlist-store";

/** 44px heart toggle (FR-6). Pressed state is exposed with aria-pressed. */
export function WishlistButton({
  productId,
  productName,
  colorId,
  className,
}: {
  productId: string;
  productName: string;
  colorId?: string;
  className?: string;
}) {
  const t = useTranslations("Product");
  const saved = useWishlistStore((state) =>
    state.items.some((item) => item.productId === productId),
  );
  const toggle = useWishlistStore((state) => state.toggle);
  const [popped, setPopped] = useState(false);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={
        saved ? t("wishlistRemove", { name: productName }) : t("wishlistAdd", { name: productName })
      }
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
