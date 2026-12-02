"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type * as React from "react";

import { Price } from "@/components/shared/price";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { getDirection, getIntlLocale } from "@/config/i18n";
import { WishlistButton } from "@/features/wishlist/components/wishlist-button";
import { Link } from "@/i18n/navigation";
import { formatMoney } from "@/lib/format";
import { clamp } from "@/lib/math";
import { cn } from "@/lib/utils";

import { usePreviewStore } from "../store/preview-store";
import {
  APEX,
  BAR_Y,
  centreIndex,
  counterLabel,
  DETAIL_DEGREES_PER_PX,
  dampingFor,
  dragUnit,
  logicalDelta,
  measureRack,
  pieceAt,
  rackOffset,
  rackPose,
  type RackGeometry,
  type RailCard,
  railKey,
  rubberBand,
  settleIndex,
  springStep,
  stepIndex,
  VB_H,
  VB_W,
} from "../lib/rail";

/** Where the hang tag hangs beside the lifted piece (viewBox units). */
const TAG_AT = { x: 166, y: 58 } as const;
/** The rack's parting follows the hand quickly and settles without a wobble. */
const FLIP_STIFFNESS = 150;
const FLIP_DAMPING = dampingFor(FLIP_STIFFNESS, 0.95);
/** A hanger swings like a light pendulum: about one swing a second, dying out in two or three. */
const SWAY_STIFFNESS = 40;
const SWAY_DAMPING = dampingFor(SWAY_STIFFNESS, 0.14);
/** Degrees of swing per pixel a piece is pushed along the rail, and the most it ever swings. */
const SWAY_PER_PX = 0.012;
const SWAY_MAX = 4;
/** The rack opens from a closed stack the first time it scrolls into view. */
const OPEN_MS = 1100;
/** Pointer travel past this is a drag, not a tap. */
const TAP_SLOP = 8;

interface Engine {
  f: number;
  v: number;
  target: number;
  sway: number[];
  swayV: number[];
  lastX: number[];
  layer: number[];
  open: number;
  openFrom: number | null;
  dragging: boolean;
  wake: () => void;
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;

/**
 * The clothes rail (D-033): a rack you flip through. Without JavaScript the list of cut-outs with
 * name and price links is the section. After measurement the list stays for assistive tech and the
 * rack takes over the view: pieces overlap, leaning on their hooks; the one under your hand (or
 * focus, or a swipe) parts the rack and turns to face you, and its neighbours swing as they are
 * pushed aside. One rAF loop writes transforms and sleeps when everything has settled.
 */
export function ClothesRailStage({ cards }: { cards: RailCard[] }) {
  const t = useTranslations("Rail");
  const tProduct = useTranslations("Product");
  const locale = useLocale();
  const rtl = getDirection(locale) === "rtl";
  const intl = getIntlLocale(locale);
  const openPreview = usePreviewStore((state) => state.open);
  const count = cards.length;

  const frameRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pieces = useRef<(HTMLButtonElement | null)[]>([]);
  const opener = useRef<HTMLElement | null>(null);
  const pointerKind = useRef<string>("mouse");
  const suppressClick = useRef(0);
  const drag = useRef<{
    id: number;
    x0: number;
    f0: number;
    lastX: number;
    lastT: number;
    velocity: number;
    moved: boolean;
  } | null>(null);
  const engine = useRef<Engine>({
    f: centreIndex(count),
    v: 0,
    target: centreIndex(count),
    sway: [],
    swayV: [],
    lastX: [],
    layer: [],
    open: 0,
    openFrom: null,
    dragging: false,
    wake: () => {},
  });

  const [geo, setGeo] = useState<RackGeometry | null>(null);
  const [reduce, setReduce] = useState(false);
  const [active, setActive] = useState(() => centreIndex(count));
  const [open, setOpen] = useState<number | null>(null);
  const activeRef = useRef(active);

  useLayoutEffect(() => {
    activeRef.current = active;
    engine.current.target = active;
    engine.current.wake();
  }, [active]);

  // Measure: the rack is sized from the stage width and (once) the viewport height, so a phone's
  // collapsing address bar never resizes it mid-scroll.
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const viewportH = window.innerHeight;
    const apply = () => {
      const width = frame.clientWidth;
      if (width <= 0) return;
      setGeo((prev) =>
        prev && prev.width === width ? prev : measureRack(width, count, viewportH),
      );
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [count]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduce(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  // The loop: spring the parting, swing the hangers, open the rack once. Writes only transform,
  // one custom property and (when it changes) the stacking order.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!geo || !stage) return;
    const e = engine.current;
    let raf = 0;
    let running = false;
    let last = performance.now();
    let onScreen = false;

    if (reduce) {
      e.open = 1;
      e.f = e.target;
      e.v = 0;
    }

    const paint = () => {
      const offset = rackOffset(e.f, geo);
      for (let i = 0; i < count; i++) {
        const node = pieces.current[i];
        if (!node) continue;
        const pose = rackPose(i, e.f, geo, e.open);
        const logical = offset + pose.x;
        const x = rtl ? geo.width - logical : logical;
        const angle = rtl ? -pose.angle : pose.angle;
        const swing = e.sway[i] ?? 0;
        node.style.transform = `translate3d(${(x - geo.w / 2).toFixed(2)}px, 0, ${pose.z.toFixed(2)}px) rotateY(${angle.toFixed(2)}deg) rotateZ(${swing.toFixed(3)}deg)`;
        node.style.setProperty("--shade", pose.shade.toFixed(3));
        if (e.layer[i] !== pose.layer) {
          e.layer[i] = pose.layer;
          node.style.zIndex = String(pose.layer);
        }
        // Sway: a piece pushed along the rail lags at the hem (screen space, so RTL comes free).
        const previous = e.lastX[i];
        e.lastX[i] = x;
        if (!reduce && previous !== undefined) {
          e.swayV[i] = (e.swayV[i] ?? 0) + (x - previous) * SWAY_PER_PX * 60;
        }
      }
    };

    const settled = () =>
      Math.abs(e.f - e.target) < 0.0005 &&
      Math.abs(e.v) < 0.0005 &&
      e.open >= 1 &&
      !e.dragging &&
      e.sway.every((s) => Math.abs(s) < 0.01) &&
      e.swayV.every((s) => Math.abs(s) < 0.02);

    const step = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      if (reduce) {
        e.f = e.target;
      } else if (!e.dragging) {
        [e.f, e.v] = springStep(e.f, e.v, e.target, FLIP_STIFFNESS, FLIP_DAMPING, dt);
      }
      if (e.openFrom !== null && e.open < 1) {
        e.open = reduce ? 1 : easeOut(clamp((now - e.openFrom) / OPEN_MS, 0, 1));
      }
      for (let i = 0; i < count; i++) {
        if (reduce) {
          e.sway[i] = 0;
          e.swayV[i] = 0;
          continue;
        }
        const [s, sv] = springStep(
          e.sway[i] ?? 0,
          e.swayV[i] ?? 0,
          0,
          SWAY_STIFFNESS,
          SWAY_DAMPING,
          dt,
        );
        e.sway[i] = clamp(s, -SWAY_MAX, SWAY_MAX);
        e.swayV[i] = sv;
      }
      paint();
      if (!settled() && onScreen && document.visibilityState === "visible") {
        raf = requestAnimationFrame(step);
      } else {
        if (settled()) {
          e.f = e.target;
          e.v = 0;
          e.sway.fill(0);
          e.swayV.fill(0);
          paint();
        }
        running = false;
        stage.removeAttribute("data-running");
      }
    };

    const wake = () => {
      if (running) return;
      if (reduce || !onScreen || document.visibilityState !== "visible") {
        e.f = e.target;
        paint();
        return;
      }
      running = true;
      stage.setAttribute("data-running", "");
      last = performance.now();
      raf = requestAnimationFrame(step);
    };
    e.wake = wake;
    paint();
    stage.setAttribute("data-ready", "true");

    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry?.isIntersecting ?? false;
        if (onScreen && e.openFrom === null && (entry?.intersectionRatio ?? 0) >= 0.2) {
          e.openFrom = performance.now();
          if (reduce) e.open = 1;
        }
        if (onScreen) wake();
      },
      { threshold: [0, 0.2] },
    );
    io.observe(stage);
    const onVisibility = () => {
      if (document.visibilityState === "visible") wake();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      stage.removeAttribute("data-running");
      e.wake = () => {};
    };
  }, [geo, reduce, rtl, count]);

  /** Logical x of a pointer on the stage (from the inline start). */
  const logicalX = (clientX: number) => {
    const stage = stageRef.current;
    if (!stage || !geo) return 0;
    const rect = stage.getBoundingClientRect();
    const x = clientX - rect.left;
    return rtl ? geo.width - x : x;
  };

  const face = (index: number) => setActive(clamp(index, 0, count - 1));

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    pointerKind.current = event.pointerType;
    if (event.pointerType === "mouse" || !geo) return;
    drag.current = {
      id: event.pointerId,
      x0: event.clientX,
      f0: engine.current.f,
      lastX: event.clientX,
      lastT: event.timeStamp,
      velocity: 0,
      moved: false,
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!geo) return;
    if (event.pointerType === "mouse") {
      // Brushing: the piece under the hand parts the rack.
      const next = pieceAt(logicalX(event.clientX), activeRef.current, geo);
      if (next !== activeRef.current) face(next);
      return;
    }
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    const travel = event.clientX - d.x0;
    if (!d.moved) {
      if (Math.abs(travel) < TAP_SLOP) return;
      d.moved = true;
      engine.current.dragging = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const dt = Math.max(1, event.timeStamp - d.lastT);
    d.velocity = logicalDelta(event.clientX - d.lastX, rtl) / dt;
    d.lastX = event.clientX;
    d.lastT = event.timeStamp;
    const e = engine.current;
    e.f = clamp(d.f0 - logicalDelta(travel, rtl) / dragUnit(geo), -0.35, count - 0.65);
    e.v = 0;
    const nearest = clamp(Math.round(e.f), 0, count - 1);
    if (nearest !== activeRef.current) face(nearest);
    e.wake();
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    drag.current = null;
    if (!d.moved || !geo) return;
    const e = engine.current;
    e.dragging = false;
    suppressClick.current = event.timeStamp + 400;
    const target = cancelled
      ? clamp(Math.round(e.f), 0, count - 1)
      : settleIndex(e.f, d.velocity, geo);
    face(target);
    e.target = target;
    e.wake();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    pointerKind.current = "keyboard";
    const action = railKey(event.key, rtl);
    if (!action) return;
    event.preventDefault();
    const next = stepIndex(activeRef.current, action, count);
    face(next);
    pieces.current[next]?.focus();
  };

  const openAt = (index: number, from: HTMLElement | null) => {
    opener.current = from;
    setOpen(index);
  };

  const card = cards[active];
  const openCard = open !== null ? cards[open] : undefined;
  const barTop = geo ? (BAR_Y / VB_H) * geo.h : 0;

  return (
    // On a phone the rack slides, so it runs to the screen edges instead of stopping at the margin.
    <div ref={frameRef} className="relative max-sm:-mx-(--nv-margin)">
      <ul
        className={cn(
          "grid grid-cols-2 gap-x-(--nv-gutter) gap-y-10 max-sm:px-page md:grid-cols-4",
          geo && "sr-only",
        )}
        aria-label={t("listLabel")}
      >
        {cards.map((item) => (
          <li key={item.id}>
            <Link
              href={`/product/${item.slug}`}
              tabIndex={geo ? -1 : undefined}
              className="flex flex-col gap-3 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <Image
                src={item.rail.front}
                alt=""
                width={800}
                height={1240}
                sizes="(min-width: 48rem) 22vw, 45vw"
                className="h-auto w-full"
              />
              <span className="type-product">{item.name}</span>
              <Price price={item.price} compareAt={item.compareAt} size="sm" />
            </Link>
          </li>
        ))}
      </ul>

      {geo ? (
        <>
          <div
            ref={stageRef}
            className="rack-stage"
            style={{ height: geo.h }}
            role="group"
            aria-roledescription={t("roleDescription")}
            aria-label={t("stageLabel")}
            onKeyDown={onKeyDown}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={(event) => endDrag(event, false)}
            onPointerCancel={(event) => endDrag(event, true)}
          >
            <span aria-hidden="true" className="rack-post start-0" style={{ top: barTop }} />
            <span aria-hidden="true" className="rack-post end-0" style={{ top: barTop }} />
            <span aria-hidden="true" className="rack-bar" style={{ top: barTop }} />
            {cards.map((item, index) => (
              <button
                key={item.id}
                type="button"
                data-piece={index}
                ref={(node) => {
                  pieces.current[index] = node;
                }}
                className="rack-piece"
                style={{ width: geo.w, height: geo.h }}
                tabIndex={index === active ? 0 : -1}
                aria-label={t("pieceLabel", {
                  name: item.name,
                  price: formatMoney(item.price, intl),
                })}
                aria-haspopup="dialog"
                onFocus={(event) => {
                  if (event.currentTarget.matches(":focus-visible")) face(index);
                }}
                onClick={(event) => {
                  if (event.timeStamp < suppressClick.current) return;
                  const touch = pointerKind.current === "touch" || pointerKind.current === "pen";
                  if (touch && index !== activeRef.current) {
                    face(index);
                    return;
                  }
                  openAt(index, event.currentTarget);
                }}
              >
                <PieceArt card={item} sizes={`${Math.ceil(geo.w)}px`} />
                <span aria-hidden="true" className="rack-hit" />
              </button>
            ))}
          </div>

          {card ? (
            <div className="mt-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 border-t border-border pt-5 max-sm:mx-(--nv-margin) sm:mt-8">
              <div key={card.id} className="flex min-w-0 rack-caption flex-col gap-1.5">
                <p className="type-label text-muted-foreground tabular-nums">
                  <span dir="ltr">{counterLabel(active, count)}</span>
                  <span aria-hidden="true"> · </span>
                  <span dir="ltr">{card.code}</span>
                </p>
                <Link
                  href={`/product/${card.slug}`}
                  lang="en"
                  dir="ltr"
                  className="self-start type-heading transition-colors hover:text-accent"
                >
                  {card.name}
                </Link>
                <Price price={card.price} compareAt={card.compareAt} />
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t("previous")}
                  disabled={active === 0}
                  onClick={() => face(active - 1)}
                >
                  <ChevronLeftIcon
                    aria-hidden="true"
                    strokeWidth={1.5}
                    className="rtl:-scale-x-100"
                  />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t("next")}
                  disabled={active === count - 1}
                  onClick={() => face(active + 1)}
                >
                  <ChevronRightIcon
                    aria-hidden="true"
                    strokeWidth={1.5}
                    className="rtl:-scale-x-100"
                  />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="ms-3"
                  aria-haspopup="dialog"
                  onClick={(event) => openAt(active, event.currentTarget)}
                >
                  {t("lookCloser")}
                </Button>
              </div>
            </div>
          ) : null}
        </>
      ) : null}

      <Dialog
        open={openCard !== undefined}
        onOpenChange={(next) => (next ? undefined : setOpen(null))}
      >
        <DialogContent
          className="max-w-4xl"
          closeLabel={t("close")}
          onCloseAutoFocus={(event) => {
            if (opener.current?.isConnected) {
              event.preventDefault();
              opener.current.focus();
            }
          }}
        >
          {openCard && open !== null ? (
            <div className="grid gap-8 p-6 md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-12 md:p-10">
              <figure className="flex flex-col items-center">
                <DetailFigure card={openCard} reduce={reduce} rtl={rtl} intl={intl} />
                <figcaption className="mt-4 flex flex-col items-center gap-1.5 text-center">
                  <span className="type-micro text-muted-foreground">{t("frontOnly")}</span>
                  {!reduce ? (
                    <span className="type-micro text-subtle-foreground">{t("dragHint")}</span>
                  ) : null}
                </figcaption>
              </figure>
              <div className="flex min-w-0 flex-col items-start gap-4">
                <p className="type-label text-muted-foreground tabular-nums">
                  <span dir="ltr">{counterLabel(open, count)}</span>
                  <span aria-hidden="true"> · </span>
                  <span dir="ltr">{openCard.code}</span>
                </p>
                <DialogTitle lang="en" dir="ltr" className="type-heading">
                  {openCard.name}
                </DialogTitle>
                <DialogDescription>{openCard.subtitle ?? t("frontOnly")}</DialogDescription>
                {openCard.material || openCard.fit ? (
                  <ul className="flex flex-wrap gap-2" aria-label={t("detailsLabel")}>
                    {[openCard.material, openCard.fit].filter(Boolean).map((chip) => (
                      <li key={chip} className="border border-border px-2.5 py-1 type-micro">
                        {chip}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <Price price={openCard.price} compareAt={openCard.compareAt} size="lg" />
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href={`/product/${openCard.slug}`}
                    className={buttonVariants({ variant: "signal", size: "md" })}
                  >
                    {t("open")}
                  </Link>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const { slug, colorId } = openCard;
                      setOpen(null);
                      requestAnimationFrame(() => openPreview(slug, colorId));
                    }}
                  >
                    {tProduct("quickView")}
                  </Button>
                  <WishlistButton
                    productId={openCard.id}
                    productName={openCard.name}
                    colorId={openCard.colorId}
                  />
                </div>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/**
 * One hung piece: the hook, the cut-out photograph and a darkening layer shaped like the garment
 * for the stack. The hook runs into the photographed wooden hanger, or straight into the collar of
 * a garment photographed without one (its hanger would sit hidden inside). With `tag`, a thread
 * runs from the hook to the hang tag beside the piece.
 */
function PieceArt({ card, sizes, tag = false }: { card: RailCard; sizes: string; tag?: boolean }) {
  // Far enough into the collar or the wood that the photograph covers the end of the stem.
  const stemEnd = APEX.y + (card.rail.hanger === "drawn" ? 9 : 3);
  const mask = { "--rail-mask": `url("${card.rail.front}")` } as React.CSSProperties;
  return (
    <span aria-hidden="true" className="absolute inset-0">
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        className="absolute inset-0 size-full overflow-visible text-foreground/85"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
      >
        {/* Hook: up from the hanger, over the bar, the tip ending behind it. */}
        <path
          d={`M${APEX.x} ${stemEnd} V${BAR_Y} C${APEX.x} ${BAR_Y - 5.5} ${APEX.x + 7} ${BAR_Y - 6} ${APEX.x + 7.5} ${BAR_Y - 0.5}`}
          strokeWidth="1.6"
        />
        {tag ? (
          <path
            d={`M${APEX.x} ${APEX.y - 12} Q${APEX.x + 40} ${APEX.y - 2} ${TAG_AT.x + 6} ${TAG_AT.y}`}
            strokeWidth="0.5"
          />
        ) : null}
      </svg>
      <Image
        src={card.rail.front}
        alt=""
        width={800}
        height={1240}
        sizes={sizes}
        className="absolute inset-0 size-full"
      />
      <span className="rack-shade" style={mask} />
    </span>
  );
}

/** The lifted piece in the detail dialog: swings in on its hook and turns a little under a drag. */
function DetailFigure({
  card,
  reduce,
  rtl,
  intl,
}: {
  card: RailCard;
  reduce: boolean;
  rtl: boolean;
  intl: string;
}) {
  const plane = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number } | null>(null);

  const turn = (angle: number, settle: boolean) => {
    const node = plane.current;
    if (!node) return;
    node.dataset.settle = settle ? "true" : "false";
    node.style.transform = `rotateY(${angle.toFixed(2)}deg)`;
  };

  return (
    <div className="relative">
      {/* A short rod for the lifted piece, so its hook holds onto something. */}
      <span aria-hidden="true" className="rack-rod" style={{ top: `${(BAR_Y / VB_H) * 100}%` }} />
      <div
        className={cn("rack-figure", !reduce && "rack-lift")}
        onPointerDown={(event) => {
          if (reduce) return;
          start.current = { x: event.clientX };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (!start.current) return;
          const delta = logicalDelta(event.clientX - start.current.x, rtl);
          turn(rubberBand(delta * DETAIL_DEGREES_PER_PX), false);
        }}
        onPointerUp={() => {
          start.current = null;
          turn(0, true);
        }}
        onPointerCancel={() => {
          start.current = null;
          turn(0, true);
        }}
      >
        <div ref={plane} className="rack-turn">
          <PieceArt card={card} sizes="(min-width: 48rem) 24rem, 70vw" tag />
          <span
            aria-hidden="true"
            className="rack-tag type-micro"
            style={{ left: `${(TAG_AT.x / VB_W) * 100}%`, top: `${(TAG_AT.y / VB_H) * 100}%` }}
          >
            <span dir="ltr">{card.code}</span>
            <span>{formatMoney(card.price, intl)}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
