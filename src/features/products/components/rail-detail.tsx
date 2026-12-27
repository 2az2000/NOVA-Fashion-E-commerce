"use client";

import { XIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type * as React from "react";
import { createPortal } from "react-dom";

import { Price } from "@/components/shared/price";
import { Button, buttonVariants } from "@/components/ui/button";
import { getIntlLocale } from "@/config/i18n";
import { toneCss } from "@/features/catalog/lib/tone";
import { WishlistButton } from "@/features/wishlist/components/wishlist-button";
import { Link } from "@/i18n/navigation";
import { clamp } from "@/lib/math";
import { cn } from "@/lib/utils";

import {
  counterLabel,
  DETAIL_DEGREES_PER_PX,
  DETAIL_LIMIT,
  DETAIL_SPIN_LIMIT,
  facingAfter,
  HOOK_TOP,
  rubberBand,
  turnTarget,
  VB_H,
  type RailCard,
} from "../lib/rail";
import { Hanger, type HangerMaterial, Photo } from "./rail-art";

interface RailDetailProps {
  uid: string;
  card: RailCard;
  index: number;
  total: number;
  material: HangerMaterial;
  reduced: boolean;
  /** The resting piece on the rail, so the lift can start from (and return to) where it hangs. */
  source: () => DOMRect | null;
  onLift: (lifted: boolean) => void;
  onClose: () => void;
  onQuickView: () => void;
}

interface Spin {
  value: number;
  target: number;
  velocity: number;
  raf: number;
  last: number;
  dragging: boolean;
  startX: number;
  startAngle: number;
}

/**
 * The detail view (ported from the reference rail): the piece lifts off the rail on its hanger into
 * a full-screen view, hangs from a wire, can be turned by a drag or with Front / Back, and flies
 * back to its place when closed. Focus is trapped, the page does not scroll behind it, Escape
 * closes and the arrow keys flip it. A piece without a real back photograph never shows one: it
 * only leans a little under a drag (rubber band) and says it was photographed from the front.
 */
export function RailDetail({
  uid,
  card,
  index,
  total,
  material,
  reduced,
  source,
  onLift,
  onClose,
  onQuickView,
}: RailDetailProps) {
  const t = useTranslations("Rail");
  const tProduct = useTranslations("Product");
  const intl = getIntlLocale(useLocale());
  const dialogRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [side, setSide] = useState<"front" | "back">("front");
  const [shown, setShown] = useState(false);
  const angle = useRef<Spin>({
    value: 0,
    target: 0,
    velocity: 0,
    raf: 0,
    last: 0,
    dragging: false,
    startX: 0,
    startAngle: 0,
  });
  const closing = useRef(false);
  // Latest callbacks, so the lift animation starts once and not on every parent render.
  const sourceRef = useRef(source);
  const liftRef = useRef(onLift);
  const onCloseRef = useRef(onClose);
  useLayoutEffect(() => {
    sourceRef.current = source;
    liftRef.current = onLift;
    onCloseRef.current = onClose;
  });
  const hasBack = card.rail.back !== undefined;
  const bar = card.rail.hanger === "drawn";
  const titleId = `${uid}-detail-title`;
  const photoSizes = "(min-width: 48rem) 28rem, 70vw";

  const spin = useCallback(() => {
    const a = angle.current;
    const node = spinRef.current;
    const loop = (now: number) => {
      const dt = a.last ? Math.min(0.034, (now - a.last) / 1000) : 1 / 60;
      a.last = now;
      const accel = -90 * (a.value - a.target) - 2 * Math.sqrt(90) * 0.82 * a.velocity;
      a.velocity += accel * dt;
      a.value += a.velocity * dt;
      if (node) node.style.transform = `rotateY(${a.value.toFixed(2)}deg)`;
      if (Math.abs(a.value - a.target) < 0.05 && Math.abs(a.velocity) < 0.05) {
        a.value = a.target;
        if (node) node.style.transform = `rotateY(${a.value}deg)`;
        a.raf = 0;
        a.last = 0;
        return;
      }
      a.raf = requestAnimationFrame(loop);
    };
    if (reduced) {
      a.value = a.target;
      if (node) node.style.transform = `rotateY(${a.value}deg)`;
      return;
    }
    if (!a.raf) a.raf = requestAnimationFrame(loop);
  }, [reduced]);

  const turnTo = useCallback(
    (next: "front" | "back") => {
      if (next === "back" && !hasBack) return;
      const a = angle.current;
      a.target = turnTarget(a.value, next);
      setSide(next);
      spin();
    },
    [hasBack, spin],
  );

  // Lift: the figure flies from the resting piece to the middle, and the page stops scrolling.
  useLayoutEffect(() => {
    const figure = figureRef.current;
    const spinState = angle.current;
    const from = sourceRef.current();
    closeRef.current?.focus({ preventScroll: true });
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    let animation: Animation | null = null;
    if (figure && from && !reduced && from.width > 0) {
      const to = figure.getBoundingClientRect();
      const scale = from.height / to.height;
      const dx = from.left + from.width / 2 - (to.left + to.width / 2);
      const dy = from.top - to.top;
      const lift = Math.min(90, Math.abs(dy) * 0.25 + 30);
      liftRef.current(true);
      animation = figure.animate(
        [
          { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
          {
            transform: `translate(${dx * 0.4}px, ${dy * 0.4 - lift}px) scale(${(((scale + 1) / 2) * 1.03).toFixed(4)}) rotate(${dx > 0 ? -2.5 : 2.5}deg)`,
            offset: 0.5,
          },
          { transform: "none" },
        ],
        { duration: 680, easing: "cubic-bezier(.22,.85,.3,1)" },
      );
    }
    const raf = requestAnimationFrame(() => setShown(true));
    return () => {
      cancelAnimationFrame(raf);
      animation?.cancel();
      document.body.style.overflow = overflow;
      cancelAnimationFrame(spinState.raf);
      spinState.raf = 0;
      liftRef.current(false);
    };
  }, [reduced]);

  // Close: the figure flies back to the rail, then the dialog unmounts.
  const dismiss = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    setShown(false);
    const figure = figureRef.current;
    const to = sourceRef.current();
    if (!figure || !to || reduced || to.width === 0) {
      onCloseRef.current();
      return;
    }
    const from = figure.getBoundingClientRect();
    const scale = to.height / from.height;
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top - from.top;
    const animation = figure.animate(
      [
        { transform: "none" },
        {
          transform: `translate(${dx * 0.6}px, ${dy * 0.6 - 30}px) scale(${((scale + 1) / 2).toFixed(4)})`,
          offset: 0.55,
        },
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
      ],
      { duration: 560, easing: "cubic-bezier(.45,0,.55,1)", fill: "forwards" },
    );
    animation.onfinish = () => onCloseRef.current();
  }, [reduced]);

  const flip = useCallback(() => {
    if (hasBack) turnTo(side === "front" ? "back" : "front");
  }, [hasBack, side, turnTo]);

  // Keys pressed while focus is outside the dialog (it should not be, but a click on the backdrop can).
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const dialog = dialogRef.current;
      if (!dialog || dialog.contains(event.target as Node)) return;
      if (event.key === "Escape") {
        event.preventDefault();
        dismiss();
      } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") flip();
      else if (event.key === "Tab") {
        const first = dialog.querySelector<HTMLElement>("button, a[href]");
        if (first) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dismiss, flip]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      dismiss();
      return;
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      flip();
      return;
    }
    if (event.key !== "Tab") return;
    const controls = [
      ...(dialogRef.current?.querySelectorAll<HTMLElement>("button, a[href]") ?? []),
    ].filter((node) => !(node as HTMLButtonElement).disabled);
    const first = controls[0];
    const last = controls.at(-1);
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const chips = [card.material, card.fit].filter((chip): chip is string => Boolean(chip));

  const figure = (
    <div
      ref={figureRef}
      className="relative mx-auto aspect-200/310 h-[min(42svh,35rem)] origin-top md:h-[min(62svh,35rem)]"
    >
      <div aria-hidden="true" className="rail-detail-arch" data-on={shown ? "true" : undefined} />
      <div
        aria-hidden="true"
        className="absolute left-1/2 w-[0.1875rem] -translate-x-1/2 rail-wire"
        style={{
          height: "40svh",
          top: `calc(-40svh + ${(HOOK_TOP / VB_H) * 100}%)`,
        }}
      />
      <div
        className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
        style={{ perspective: "87.5rem" }}
        onPointerDown={(event) => {
          const a = angle.current;
          a.dragging = true;
          a.startX = event.clientX;
          a.startAngle = a.value;
          cancelAnimationFrame(a.raf);
          a.raf = 0;
          a.last = 0;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          const a = angle.current;
          if (!a.dragging) return;
          const delta = (event.clientX - a.startX) * DETAIL_DEGREES_PER_PX;
          a.value = hasBack
            ? clamp(
                a.startAngle + delta,
                a.startAngle - DETAIL_SPIN_LIMIT,
                a.startAngle + DETAIL_SPIN_LIMIT,
              )
            : rubberBand(a.startAngle + delta, DETAIL_LIMIT);
          if (spinRef.current)
            spinRef.current.style.transform = `rotateY(${a.value.toFixed(2)}deg)`;
        }}
        onPointerUp={() => {
          const a = angle.current;
          if (!a.dragging) return;
          a.dragging = false;
          turnTo(hasBack ? facingAfter(a.value) : "front");
        }}
        onPointerCancel={() => {
          angle.current.dragging = false;
          turnTo(side);
        }}
      >
        <div ref={spinRef} className="absolute inset-0 transform-3d">
          {(hasBack ? (["front", "back"] as const) : (["front"] as const)).map((face) => (
            <div
              key={face}
              className="absolute inset-0 backface-hidden"
              style={face === "back" ? { transform: "rotateY(180deg)" } : undefined}
            >
              <Hanger uid={uid} material={material} bar={bar} />
              <Photo
                src={face === "back" ? (card.rail.back ?? card.rail.front) : card.rail.front}
                alt={face === "front" ? card.name : ""}
                sizes={photoSizes}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="rail-detail"
      style={card.hex ? ({ "--tone": toneCss(card.hex) } as React.CSSProperties) : undefined}
      onKeyDown={onKeyDown}
      data-lenis-prevent
    >
      <div
        aria-hidden="true"
        className={cn(
          "rail-detail-ground fixed inset-0 transition-opacity duration-300 motion-reduce:transition-none",
          shown ? "opacity-100" : "opacity-0",
        )}
        onClick={dismiss}
      />
      <button
        ref={closeRef}
        type="button"
        onClick={dismiss}
        className={cn(
          "fixed end-5 top-5 z-10 inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-5 type-label text-background transition-[opacity,background-color,color] duration-300 outline-none hover:bg-lime hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
          shown ? "opacity-100" : "opacity-0",
        )}
      >
        {t("close")}
        <XIcon aria-hidden="true" className="size-4" strokeWidth={1.5} />
      </button>
      <div className="relative m-auto grid w-full max-w-5xl items-center gap-8 pt-12 md:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] md:gap-10 md:pt-10">
        {figure}
        <div
          className={cn(
            "rail-detail-card flex flex-col gap-4 text-center transition-[opacity,transform] delay-150 duration-500 motion-reduce:transition-none md:text-start",
            shown ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
          )}
        >
          <p className="type-label text-muted-foreground tabular-nums">
            <span dir="ltr">{counterLabel(index, total, intl)}</span>
            <span aria-hidden="true"> · </span>
            <span dir="ltr">{card.code}</span>
          </p>
          <h3
            id={titleId}
            lang="en"
            dir="ltr"
            className="type-display-lg text-balance md:text-start"
          >
            {card.name}
          </h3>
          {card.subtitle ? (
            <p className="type-body text-muted-foreground">{card.subtitle}</p>
          ) : null}
          {chips.length > 0 ? (
            <ul
              className="flex flex-wrap justify-center gap-2 md:justify-start"
              aria-label={t("detailsLabel")}
            >
              {chips.map((chip) => (
                <li key={chip} className="rounded-full bg-background-alt px-3 py-1.5 type-micro">
                  {chip}
                </li>
              ))}
            </ul>
          ) : null}
          <div className="flex justify-center md:justify-start">
            <Price price={card.price} compareAt={card.compareAt} size="lg" />
          </div>
          {hasBack ? (
            <div
              role="group"
              aria-label={`${t("front")} / ${t("back")}`}
              className="mt-1 inline-flex justify-center gap-6 md:justify-start"
            >
              {(["front", "back"] as const).map((face) => (
                <button
                  key={face}
                  type="button"
                  aria-pressed={side === face}
                  onClick={() => turnTo(face)}
                  className={cn(
                    "relative pb-1.5 type-label transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
                    side === face
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {face === "front" ? t("front") : t("back")}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-x-0 bottom-0 h-px origin-left bg-foreground transition-transform duration-300 motion-reduce:transition-none",
                      side === face ? "scale-x-100" : "scale-x-0",
                    )}
                  />
                </button>
              ))}
            </div>
          ) : (
            <p className="type-micro text-subtle-foreground">
              {t("frontOnly")}
              {!reduced ? ` · ${t("dragHint")}` : ""}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 md:justify-start">
            <Link
              href={`/product/${card.slug}`}
              className={buttonVariants({ variant: "signal", size: "md" })}
            >
              {t("open")}
            </Link>
            <Button type="button" variant="outline" onClick={onQuickView}>
              {tProduct("quickView")}
            </Button>
            <WishlistButton productId={card.id} productName={card.name} colorId={card.colorId} />
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
