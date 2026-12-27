"use client";

import { ShoppingBagIcon } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

import { MediaImage } from "@/components/shared/media-image";
import { Price } from "@/components/shared/price";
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
import { Link } from "@/i18n/navigation";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

import { useCartQuote } from "../hooks/use-cart-quote";
import { itemCount } from "../lib/cart";
import type { CartQuote, QuoteLine } from "../lib/quote";
import { type CartAnnouncement, useCartStore } from "../store/cart-store";
import { QuantityStepper } from "./quantity-stepper";

/** Header bag button + inline-end drawer + polite live region (FR-5, DESIGN.md §9). */
export function CartDrawer({ className }: { className?: string }) {
  const items = useCartStore((state) => state.items);
  const open = useCartStore((state) => state.open);
  const setOpen = useCartStore((state) => state.setOpen);
  const announcement = useCartStore((state) => state.announcement);
  const t = useTranslations("Bag");
  const format = useFormatter();
  const count = itemCount(items);
  const trigger = useRef<HTMLButtonElement>(null);

  // An item was added: restart the badge's pop (CSS keyframes on `data-pop`). Only on an
  // actual add, never on the first render or on rehydrating a saved bag.
  useEffect(() => {
    const el = trigger.current;
    if (!el || announcement?.kind !== "added") return;
    el.removeAttribute("data-pop");
    void el.offsetWidth;
    el.setAttribute("data-pop", "true");
  }, [announcement]);

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <button
            ref={trigger}
            type="button"
            className={cn("hd-bag", className)}
            data-empty={count === 0 ? "true" : undefined}
            aria-label={t("triggerLabel", { count })}
          >
            <ShoppingBagIcon aria-hidden="true" strokeWidth={1.75} className="hd-bag-icon" />
            <span className="hd-bag-label">{t("trigger")}</span>
            <span aria-hidden="true" className="hd-bag-count">
              {format.number(count)}
            </span>
          </button>
        </SheetTrigger>
        <SheetContent closeLabel={t("close")} className="sm:max-w-md">
          <div className="flex h-16 shrink-0 items-center border-b border-border px-6">
            <SheetTitle>
              {t("trigger")}{" "}
              <span className="text-muted-foreground">
                — {format.number(count, { minimumIntegerDigits: 2 })} {t("items", { count })}
              </span>
            </SheetTitle>
          </div>
          <SheetDescription className="sr-only">{t("description")}</SheetDescription>
          {/* Content mounts only while open → the quote is fetched on open. */}
          {items.length === 0 ? <EmptyBag /> : <BagContents />}
        </SheetContent>
      </Sheet>
      <p className="sr-only" aria-live="polite" role="status">
        {announcementText(announcement, t)}
      </p>
    </>
  );
}

function EmptyBag() {
  const t = useTranslations("Bag");
  return (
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
  );
}

function BagContents() {
  const t = useTranslations("Bag");
  const { quote, pending, failed } = useCartQuote();

  if (!quote) {
    return (
      <div className="flex-1 p-6" aria-busy="true">
        <p className="type-label text-muted-foreground">
          {failed ? t("quoteFailed") : t("loading")}
        </p>
      </div>
    );
  }

  return (
    <>
      <ul
        className="flex-1 divide-y divide-border overflow-y-auto overscroll-contain"
        aria-busy={pending}
      >
        {quote.lines.map((line) => (
          <BagLine key={line.variantId} line={line} />
        ))}
      </ul>
      <BagSummary quote={quote} />
    </>
  );
}

function BagLine({ line }: { line: QuoteLine }) {
  const t = useTranslations("Bag");
  const setQuantity = useCartStore((state) => state.setQuantity);
  const remove = useCartStore((state) => state.remove);
  const setOpen = useCartStore((state) => state.setOpen);
  const unavailable = line.status === "unavailable";

  return (
    <li className="flex gap-4 p-6">
      <div className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-lg bg-panel">
        {line.image ? <MediaImage image={line.image} sizes="80px" /> : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-3">
          <Link
            href={`/product/${line.slug}`}
            onClick={() => setOpen(false)}
            className="type-product hover:text-accent"
          >
            {line.name}
          </Link>
          <Price price={line.lineTotal} size="sm" className="shrink-0" />
        </div>
        <TechLabel>
          <span dir="ltr">{line.code}</span> / {line.colorName} /{" "}
          {line.size ? <span dir="ltr">{line.size}</span> : t("oneSize")}
        </TechLabel>
        {line.status === "clamped" ? (
          <p className="type-label text-accent">{t("onlyLeft", { count: line.maxQuantity })}</p>
        ) : null}
        {unavailable ? <p className="type-label text-destructive">{t("unavailable")}</p> : null}
        <div className="mt-auto flex items-center justify-between pt-3">
          {unavailable ? (
            <span />
          ) : (
            <QuantityStepper
              value={line.quantity}
              max={line.maxQuantity}
              onChange={(quantity) => setQuantity(line.variantId, quantity)}
              label={line.name}
            />
          )}
          <Button
            variant="link"
            size="inline"
            onClick={() => remove(line.variantId)}
            aria-label={t("removeLabel", { name: line.name })}
          >
            {t("remove")}
          </Button>
        </div>
      </div>
    </li>
  );
}

function BagSummary({ quote }: { quote: CartQuote }) {
  const t = useTranslations("Bag");
  const intl = getIntlLocale(useLocale());
  const { threshold, remaining, qualifies } = quote.freeShipping;
  const progress = Math.min(1, 1 - remaining.amountMinor / threshold.amountMinor);

  return (
    <div className="shrink-0 space-y-4 border-t border-border p-6">
      <div className="space-y-2">
        <p className="type-label text-muted-foreground">
          {qualifies
            ? t("freeShippingQualified")
            : t("freeShippingRemaining", { amount: formatMoney(remaining, intl) })}
        </p>
        <div aria-hidden="true" className="h-px w-full bg-border">
          <div
            className="h-px origin-left bg-accent rtl:origin-right"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
      </div>
      {quote.discount.amountMinor > 0 && quote.coupon ? (
        <div className="flex items-baseline justify-between">
          <TechLabel>{t("discount", { code: quote.coupon.code })}</TechLabel>
          <span className="type-label tabular-nums">− {formatMoney(quote.discount, intl)}</span>
        </div>
      ) : null}
      <div className="flex items-baseline justify-between">
        <TechLabel>{t("subtotal")}</TechLabel>
        <Price price={quote.total} size="lg" />
      </div>
      <Button className="w-full" disabled aria-describedby="checkout-note">
        {t("checkout")}
      </Button>
      <p id="checkout-note" className="type-label text-muted-foreground">
        {t("checkoutNote")}
      </p>
    </div>
  );
}

function announcementText(
  announcement: CartAnnouncement | null,
  t: ReturnType<typeof useTranslations<"Bag">>,
): string {
  if (!announcement) return "";
  switch (announcement.kind) {
    case "removed":
      return t("announceRemoved");
    case "unavailable":
      return t("announceUnavailable", { name: announcement.name });
    case "added":
      return announcement.size
        ? t("announceAdded", {
            name: announcement.name,
            color: announcement.colorName,
            size: announcement.size,
          })
        : t("announceAddedOneSize", { name: announcement.name, color: announcement.colorName });
  }
}
