"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import Image from "next/image";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useEffect } from "react";

import { TechLabel } from "@/components/shared/tech-label";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { getIntlLocale } from "@/config/i18n";
import { formatMoney, multiplyMoney } from "@/lib/format";

import { cartCount, cartSubtotal, MAX_LINE_QUANTITY } from "../lib/cart-logic";
import { type CartAnnouncement, useCartStore } from "../store/cart-store";

/** Header bag button + bag sheet + polite live region (PRODUCT_REQUIREMENTS FR-5). */
export function Bag({ className }: { className?: string }) {
  const lines = useCartStore((state) => state.lines);
  const open = useCartStore((state) => state.open);
  const setOpen = useCartStore((state) => state.setOpen);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const remove = useCartStore((state) => state.remove);
  const announcement = useCartStore((state) => state.announcement);
  const t = useTranslations("Bag");
  const format = useFormatter();
  const intlLocale = getIntlLocale(useLocale());

  useEffect(() => {
    void useCartStore.persist.rehydrate();
  }, []);

  const count = cartCount(lines);
  const paddedCount = format.number(count, { minimumIntegerDigits: 2 });

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className={className}
            aria-label={t("triggerLabel", { count })}
          >
            {t("trigger")}{" "}
            <span className="text-muted-foreground tabular-nums">({paddedCount})</span>
          </Button>
        </SheetTrigger>
        <SheetContent closeLabel={t("close")}>
          <div className="flex h-16 shrink-0 items-center border-b border-border px-6">
            <SheetTitle>
              {t("trigger")}{" "}
              <span className="text-muted-foreground">
                — {paddedCount} {t("items", { count })}
              </span>
            </SheetTitle>
          </div>
          <SheetDescription className="sr-only">{t("description")}</SheetDescription>

          {lines.length === 0 ? (
            <div className="flex flex-1 flex-col justify-between gap-8 p-6">
              <div className="space-y-4">
                <p className="type-heading">{t("emptyTitle")}</p>
                <p className="max-w-copy text-muted-foreground">{t("emptyBody")}</p>
              </div>
              <SheetClose asChild>
                <Button variant="outline" className="w-full">
                  {t("continue")}
                </Button>
              </SheetClose>
            </div>
          ) : (
            <>
              <ul className="flex-1 divide-y divide-border overflow-y-auto overscroll-contain">
                {lines.map((line) => (
                  <li key={line.key} className="flex gap-4 p-6">
                    <div className="relative aspect-[4/5] w-20 shrink-0 bg-surface-raised">
                      {line.image ? (
                        <Image
                          src={line.image.src}
                          alt={line.image.alt}
                          fill
                          sizes="80px"
                          quality={80}
                          className="object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex items-start justify-between gap-3">
                        <p className="type-product">{line.name}</p>
                        <p className="shrink-0 type-label tabular-nums">
                          {formatMoney(multiplyMoney(line.unitPrice, line.quantity), intlLocale)}
                        </p>
                      </div>
                      <TechLabel>
                        <span dir="ltr">{line.code}</span> / {line.colorName} /{" "}
                        <span dir="ltr">{line.sizeId}</span>
                      </TechLabel>
                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="flex items-center border border-border-strong">
                          <button
                            type="button"
                            className="inline-flex size-9 items-center justify-center hover:bg-surface-raised"
                            aria-label={t("decrease", { name: line.name })}
                            onClick={() => setQuantity(line.key, line.quantity - 1)}
                          >
                            <MinusIcon className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
                          </button>
                          <span className="w-8 text-center type-label" aria-live="polite">
                            {format.number(line.quantity)}
                          </span>
                          <button
                            type="button"
                            className="inline-flex size-9 items-center justify-center hover:bg-surface-raised disabled:opacity-40"
                            aria-label={t("increase", { name: line.name })}
                            disabled={line.quantity >= MAX_LINE_QUANTITY}
                            onClick={() => setQuantity(line.key, line.quantity + 1)}
                          >
                            <PlusIcon className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
                          </button>
                        </div>
                        <Button
                          variant="link"
                          size="inline"
                          onClick={() => remove(line.key)}
                          aria-label={t("removeLabel", { name: line.name })}
                        >
                          {t("remove")}
                        </Button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="shrink-0 space-y-4 border-t border-border p-6">
                <div className="flex items-baseline justify-between">
                  <TechLabel>{t("subtotal")}</TechLabel>
                  <span className="type-heading tabular-nums">
                    {formatMoney(cartSubtotal(lines), intlLocale)}
                  </span>
                </div>
                <Button className="w-full" disabled aria-describedby="checkout-note">
                  {t("checkout")}
                </Button>
                <p id="checkout-note" className="type-label text-muted-foreground">
                  {t("checkoutNote")}
                </p>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
      <p className="sr-only" aria-live="polite" role="status">
        {announcementText(announcement, t)}
      </p>
    </>
  );
}

function announcementText(
  announcement: CartAnnouncement | null,
  t: ReturnType<typeof useTranslations<"Bag">>,
): string {
  if (!announcement) return "";
  if (announcement.kind === "removed") return t("announceRemoved");
  return t("announceAdded", {
    name: announcement.name,
    color: announcement.colorName,
    size: announcement.sizeId,
  });
}
