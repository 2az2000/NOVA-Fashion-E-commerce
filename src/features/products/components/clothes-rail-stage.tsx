"use client";

import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type * as React from "react";

import { Price } from "@/components/shared/price";
import { Button, ButtonArrow, buttonVariants } from "@/components/ui/button";
import { getDirection, getIntlLocale } from "@/config/i18n";
import { toneCss } from "@/features/catalog/lib/tone";
import { Link } from "@/i18n/navigation";
import { formatMoney } from "@/lib/format";
import { clamp } from "@/lib/math";
import { cn } from "@/lib/utils";

import { usePreviewStore } from "../store/preview-store";
import {
  ASPECT,
  bunchedStart,
  counterLabel,
  footprint,
  HOOK_TOP,
  labelCentre,
  lambert,
  leanTurn,
  logicalDelta,
  measureRail,
  mirrorX,
  PERSPECTIVE,
  RAIL_R,
  railKey,
  railTargets,
  REST,
  type RailCard,
  type RailSize,
  sideWidthOf,
  stepIndex,
  swipeStep,
  VB_H,
} from "../lib/rail";
import { emptySim, stepSim } from "../lib/rail-sim";
import { Hanger, type HangerMaterial, Photo, RailDefs, SideHanger } from "./rail-art";
import { RailDetail } from "./rail-detail";

interface PointerState {
  id: number;
  index: number;
  x: number;
  y: number;
  t: number;
  moved: boolean;
  kind: string;
  swipe: number;
  lastX: number;
  lastT: number;
  v: number;
}

const IDLE_POINTER: PointerState = {
  id: -1,
  index: -1,
  x: 0,
  y: 0,
  t: 0,
  moved: false,
  kind: "",
  swipe: 0,
  lastX: 0,
  lastT: 0,
  v: 0,
};

/** Width of the label that slides under the piece in front (px); narrower stages shrink it. */
const LABEL_WIDTH = 496;

export interface ClothesRailStageProps {
  cards: RailCard[];
  /** The section's header, set inside the tinted panel above the bar. */
  children?: React.ReactNode;
  /** Turns the pieces to the front one by one until the visitor interacts. */
  autoplay?: boolean;
  /** Milliseconds each piece faces the front during autoplay. */
  interval?: number;
  /** The drawn hanger of garments that were photographed without one. */
  hanger?: HangerMaterial;
}

/**
 * The clothes rail (D-033), ported from the reference "Product Rail Gallery": hangers slide on a
 * metal bar and rest edge-on; the piece under your hand (or focus, or a tap, or autoplay) turns to
 * face you while its neighbours slide apart; you can drag a hanger along the bar, brush across the
 * rail, swipe on a phone, and lift a piece into a detail view. Everything is a real photograph.
 * D-049: the panel is tinted by the piece in front, an arch and a label with the ways to buy slide
 * along with it, it turns toward the pointer, and the first look draws the bunched rail open.
 * Without JavaScript the list of cut-outs with name and price links is the section.
 */
export function ClothesRailStage({
  cards,
  children,
  autoplay = true,
  interval = 2600,
  hanger = "wood",
}: ClothesRailStageProps) {
  const t = useTranslations("Rail");
  const locale = useLocale();
  const rtl = getDirection(locale) === "rtl";
  const intl = getIntlLocale(locale);
  const dir = rtl ? -1 : 1;
  const openPreview = usePreviewStore((state) => state.open);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const count = cards.length;

  const frameRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const slots = useRef<(HTMLButtonElement | null)[]>([]);
  const swings = useRef<(HTMLSpanElement | null)[]>([]);
  const turns = useRef<(HTMLSpanElement | null)[]>([]);
  const sides = useRef<(HTMLSpanElement | null)[]>([]);
  const drapes = useRef<(HTMLSpanElement | null)[]>([]);
  const shades = useRef<(HTMLSpanElement | null)[]>([]);
  const shadows = useRef<(HTMLSpanElement | null)[]>([]);
  const tagNodes = useRef<(HTMLSpanElement | null)[]>([]);
  const sim = useRef(emptySim());
  const [size, setSize] = useState<RailSize>({ width: 0, h: 300, carousel: false });
  const [active, setActive] = useState<number | null>(null);
  const [focusIndex, setFocusIndex] = useState(0);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [reduced, setReduced] = useState(false);
  const [stopped, setStopped] = useState(false);
  const playing = autoplay && !stopped;
  const [carouselPos, setCarouselPos] = useState(0);
  const [visible, setVisible] = useState(false);
  /** Hangers wait pushed together until the rail is first seen. */
  const [held, setHeld] = useState(true);
  const [lifted, setLifted] = useState<number | null>(null);
  const returnFocus = useRef<number | null>(null);
  const pendingOpen = useRef(-1);
  const pointer = useRef<PointerState>(IDLE_POINTER);
  const sideWidths = useMemo(() => cards.map((card) => sideWidthOf(card.rail)), [cards]);
  const live = useRef({
    active: null as number | null,
    size,
    reduced,
    count,
    openIndex: null as number | null,
    carouselIndex: 0,
    sideWidths,
    rtl,
  });
  // Latest values for the animation loop and the pointer handlers (declared first, so it runs first).
  useLayoutEffect(() => {
    live.current = { ...live.current, active, size, reduced, count, openIndex, sideWidths, rtl };
  });

  const carouselIndex = size.carousel ? (active ?? carouselPos) : null;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  // Measure the frame: as tall as fits, a swipe carousel when the pieces would get too small.
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const measure = (width: number) => {
      if (width <= 0) return;
      const next = measureRail(width, live.current.sideWidths);
      setSize((old) =>
        Math.abs(old.width - next.width) < 0.5 &&
        old.carousel === next.carousel &&
        Math.abs(old.h - next.h) < 0.5
          ? old
          : next,
      );
    };
    measure(frame.clientWidth);
    const observer = new ResizeObserver((entries) => {
      const box = entries[0];
      if (box) measure(box.contentRect.width);
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, [count]);

  // Only animate on its own (autoplay, the first brush) while the rail is on screen.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        const seen = entry?.isIntersecting ?? false;
        setVisible(seen);
        if (seen) setHeld(false);
      },
      { threshold: 0.35 },
    );
    io.observe(frame);
    return () => io.disconnect();
  }, []);

  const targets = useCallback(
    (h: number, width: number, carousel: boolean, front: number | null) =>
      railTargets(h, width, carousel, front, sideWidths),
    [sideWidths],
  );

  const paint = useCallback((i: number) => {
    const s = sim.current;
    const { h, width } = live.current.size;
    const w = h * ASPECT;
    const slot = slots.current[i];
    if (!slot) return;
    const flip = live.current.rtl ? -1 : 1;
    const angle = s.turn[i] ?? REST;
    const swing = (s.swing[i] ?? 0) * flip;
    const x = live.current.rtl ? mirrorX(s.x[i] ?? 0, width) : (s.x[i] ?? 0);
    slot.style.transform = `translate3d(${(x - w / 2).toFixed(2)}px,0,0)`;
    const sw = swings.current[i];
    if (sw) sw.style.transform = `rotate(${swing.toFixed(3)}deg)`;
    const e = clamp(1 - angle / REST, 0, 1);
    const tu = turns.current[i];
    const sd = sides.current[i];
    if (tu) {
      tu.style.transform = `perspective(${PERSPECTIVE}px) rotateY(${(angle * flip).toFixed(2)}deg)`;
      tu.style.opacity = sd ? clamp((e - 0.44) / 0.12, 0, 1).toFixed(3) : "1";
    }
    if (sd) {
      sd.style.opacity = clamp((0.56 - e) / 0.12, 0, 1).toFixed(3);
      sd.style.transform = `perspective(${PERSPECTIVE}px) rotateY(${(Math.min(1, e * 2) * -84 * flip).toFixed(2)}deg)`;
    }
    const lag = clamp(-(s.vswing[i] ?? 0) * 0.018, -5, 5) * flip;
    const dr = drapes.current[i];
    if (dr) dr.style.setProperty("--drape", `${lag.toFixed(3)}deg`);
    const sh = shades.current[i];
    // A turned front photo is shaded lightly, so white cloth stays white; a side photo needs none.
    if (sh) sh.style.setProperty("--shade", ((1 - lambert(angle)) * (sd ? 1 : 0.4)).toFixed(3));
    const shadow = shadows.current[i];
    if (shadow) {
      shadow.style.transform = `translate3d(${(w * 0.05 * flip).toFixed(1)}px, ${(h * 0.035).toFixed(1)}px, 0) scaleX(${Math.max(0.12, Math.abs(Math.cos((angle * Math.PI) / 180))).toFixed(3)})`;
    }
    const tag = tagNodes.current[i];
    // The tag keeps its side of the hook in both directions; only its swing is mirrored.
    if (tag) tag.style.transform = `rotate(${(-12 + (s.tag[i] ?? 0) * flip).toFixed(2)}deg)`;
  }, []);

  const stepRef = useRef<(now: number) => void>(() => {});
  const step = useCallback(
    (now: number) => {
      const s = sim.current;
      const world = live.current;
      const dt = s.last ? Math.min(0.034, (now - s.last) / 1000) : 1 / 60;
      s.last = now;
      const busy = stepSim(
        s,
        {
          count: world.count,
          h: world.size.h,
          width: world.size.width,
          carousel: world.size.carousel,
          sideWidths: world.sideWidths,
        },
        now,
        dt,
      );
      for (let i = 0; i < world.count; i++) paint(i);
      if (busy) s.raf = requestAnimationFrame((time) => stepRef.current(time));
      else {
        s.raf = 0;
        s.last = 0;
      }
    },
    [paint],
  );
  useLayoutEffect(() => {
    stepRef.current = step;
  }, [step]);

  const kick = useCallback(() => {
    const s = sim.current;
    if (live.current.reduced) {
      for (let i = 0; i < live.current.count; i++) {
        s.x[i] = s.tx[i] ?? 0;
        s.turn[i] = s.tturn[i] ?? REST;
        s.vx[i] = 0;
        s.vturn[i] = 0;
        s.swing[i] = 0;
        s.vswing[i] = 0;
        paint(i);
      }
      return;
    }
    if (!s.raf) {
      s.last = 0;
      s.raf = requestAnimationFrame((time) => stepRef.current(time));
    }
  }, [paint]);

  const impulse = useCallback(
    (i: number, amount: number) => {
      const s = sim.current;
      if (live.current.reduced || i < 0 || i >= live.current.count) return;
      s.vswing[i] = (s.vswing[i] ?? 0) + amount;
      kick();
    },
    [kick],
  );

  // Aim every hanger and turn at the current layout; (re)start the simulation.
  useLayoutEffect(() => {
    if (!size.width) return;
    const s = sim.current;
    const front = size.carousel ? (active ?? live.current.carouselIndex) : active;
    const xs =
      held && !reduced && !size.carousel
        ? bunchedStart(size.h, sideWidths)
        : targets(size.h, size.width, size.carousel, front);
    const fresh = s.x.length !== count;
    for (let i = 0; i < count; i++) {
      s.tx[i] = (xs[i] ?? 0) + (size.carousel ? pointer.current.swipe : 0);
      s.tturn[i] = i === front ? 0 : REST;
      if (fresh || reduced) {
        s.x[i] = s.tx[i] ?? 0;
        s.vx[i] = 0;
        s.turn[i] = s.tturn[i] ?? REST;
        s.vturn[i] = 0;
        s.swing[i] = s.swing[i] ?? 0;
        s.vswing[i] = s.vswing[i] ?? 0;
        s.tag[i] = 0;
        s.vtag[i] = 0;
      }
    }
    if (fresh) {
      s.x.length = count;
      for (let i = 0; i < count; i++) paint(i);
    }
    kick();
  }, [size, active, count, reduced, held, sideWidths, targets, paint, kick]);

  // A first brush along the rail: each hanger is nudged a little later than the one before.
  const brushed = useRef(false);
  useEffect(() => {
    if (!size.width || !visible || brushed.current || reduced) return;
    brushed.current = true;
    const timers = cards.map((_, i) =>
      window.setTimeout(() => impulse(i, 46 - i * 2.5), 120 + i * 55),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [size.width, visible, reduced, cards, impulse]);

  useEffect(
    () => () => {
      cancelAnimationFrame(sim.current.raf);
      sim.current.raf = 0;
    },
    [],
  );

  // Back from the detail view: focus returns to the piece that was lifted.
  useLayoutEffect(() => {
    if (openIndex !== null || lifted !== null || returnFocus.current === null) return;
    const index = returnFocus.current;
    returnFocus.current = null;
    slots.current[index]?.focus({ preventScroll: true });
  }, [openIndex, lifted]);

  const choose = useCallback(
    (index: number | null) => {
      const old = live.current.active;
      if (old === index) return;
      // Neighbours are nudged away from the piece that comes forward and back from the one that left.
      if (index !== null) {
        impulse(index - 1, -30);
        impulse(index + 1, 30);
      }
      if (old !== null) {
        impulse(old - 1, 14);
        impulse(old + 1, -14);
      }
      live.current.active = index;
      if (index !== null) {
        live.current.carouselIndex = index;
        setCarouselPos(index);
      }
      setActive(index);
    },
    [impulse],
  );

  const stop = useCallback(() => setStopped(true), []);

  // Autoplay: each piece takes a turn at the front, until the visitor does anything.
  useEffect(() => {
    if (!playing || reduced || !visible || openIndex !== null || count === 0 || !size.width) return;
    let timer = 0;
    const advance = () => {
      const current = live.current.active;
      choose(current === null ? 0 : (current + 1) % live.current.count);
      timer = window.setTimeout(advance, interval);
    };
    timer = window.setTimeout(advance, active === null ? 1100 : interval);
    return () => window.clearTimeout(timer);
  }, [playing, reduced, visible, openIndex, count, interval, size.width, choose, active]);

  const open = useCallback(
    (index: number) => {
      stop();
      setActive(index);
      setOpenIndex(index);
    },
    [stop],
  );

  const close = useCallback(() => setOpenIndex(null), []);

  /** Logical x of a pointer on the stage (from the inline start). */
  const logicalX = (clientX: number) => {
    const stage = stageRef.current;
    if (!stage) return 0;
    const x = clientX - stage.getBoundingClientRect().left;
    return live.current.rtl ? live.current.size.width - x : x;
  };

  function nearest(clientX: number, clientY: number) {
    const stage = stageRef.current;
    if (!stage) return null;
    const box = stage.getBoundingClientRect();
    const y = clientY - box.top;
    const { h } = live.current.size;
    if (y < 0 || y > h + 46) return null;
    const x = logicalX(clientX);
    const s = sim.current;
    let best: number | null = null;
    let distance = Infinity;
    for (let i = 0; i < live.current.count; i++) {
      const half = footprint(h, s.turn[i] ?? REST, live.current.sideWidths[i] ?? 0.4) / 2 + 4;
      const d = Math.abs(x - (s.x[i] ?? 0));
      if (d < half && d < distance) {
        best = i;
        distance = d;
      }
    }
    return best;
  }

  const onPointerMove = (event: React.PointerEvent) => {
    const p = pointer.current;
    const s = sim.current;
    const stage = stageRef.current;
    if (p.id === event.pointerId && stage) {
      const dx = logicalDelta(event.clientX - p.x, live.current.rtl);
      const now = performance.now();
      if (!p.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(event.clientY - p.y)) {
        p.moved = true;
        stop();
        if (stage.isConnected) stage.setPointerCapture(event.pointerId);
        if (!live.current.size.carousel && p.index >= 0) {
          s.drag = p.index;
          s.grab = logicalX(event.clientX) - (s.x[p.index] ?? 0);
        }
      }
      if (p.moved) {
        const v =
          logicalDelta(event.clientX - p.lastX, live.current.rtl) / Math.max(1, now - p.lastT);
        p.v = p.v * 0.6 + v * 0.4;
        p.lastX = event.clientX;
        p.lastT = now;
        if (s.drag >= 0) {
          s.vx[s.drag] = p.v * 1000;
          s.x[s.drag] = logicalX(event.clientX) - s.grab;
          s.free = now + 900;
          kick();
        } else if (live.current.size.carousel) {
          p.swipe = dx;
          const xs = targets(
            live.current.size.h,
            live.current.size.width,
            true,
            live.current.active ?? live.current.carouselIndex,
          );
          for (let i = 0; i < live.current.count; i++) s.tx[i] = (xs[i] ?? 0) + dx;
          kick();
        }
      }
      return;
    }
    if (
      event.pointerType !== "mouse" ||
      live.current.size.carousel ||
      live.current.openIndex !== null
    )
      return;
    const hit = nearest(event.clientX, event.clientY);
    const current = live.current.active;
    // The piece in front looks at the hand.
    if (current !== null && !live.current.reduced) {
      s.tturn[current] = leanTurn(
        logicalX(event.clientX) - (s.x[current] ?? 0),
        live.current.size.h,
      );
      kick();
    }
    if (current !== null && hit !== current) {
      const box = stage?.getBoundingClientRect();
      const keep = box
        ? Math.abs(logicalX(event.clientX) - (s.x[current] ?? 0)) <
          footprint(live.current.size.h, 0) / 2 + 14
        : false;
      if (
        keep &&
        (hit === null || Math.abs(event.clientY - (box?.top ?? 0)) < live.current.size.h + 40)
      )
        return;
    }
    if (hit !== null) {
      stop();
      choose(hit);
    }
  };

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.button !== 0) return;
    const hit = nearest(event.clientX, event.clientY);
    const now = performance.now();
    pendingOpen.current = -1;
    pointer.current = {
      id: event.pointerId,
      index: hit ?? -1,
      x: event.clientX,
      y: event.clientY,
      t: now,
      moved: false,
      kind: event.pointerType,
      swipe: 0,
      lastX: event.clientX,
      lastT: now,
      v: 0,
    };
  };

  const finishPointer = (event: React.PointerEvent, cancelled: boolean) => {
    const p = pointer.current;
    if (p.id !== event.pointerId) return;
    const s = sim.current;
    const stage = stageRef.current;
    if (stage?.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    pointer.current = { ...p, id: -1 };
    if (s.drag >= 0) {
      s.drag = -1;
      s.free = performance.now() + 700;
      kick();
      return;
    }
    if (p.moved && live.current.size.carousel) {
      const dx = logicalDelta(event.clientX - p.x, live.current.rtl);
      const current = live.current.active ?? live.current.carouselIndex;
      pointer.current.swipe = 0;
      choose(clamp(current + swipeStep(dx, p.v), 0, live.current.count - 1));
      for (let i = 0; i < live.current.count; i++) impulse(i, clamp(-p.v * 22, -30, 30));
      return;
    }
    if (cancelled || p.moved || p.index < 0) return;
    stop();
    const touch = p.kind !== "mouse";
    if (touch && live.current.active !== p.index) choose(p.index);
    else pendingOpen.current = p.index;
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const action = railKey(event.key, rtl);
    if (!action) return;
    event.preventDefault();
    stop();
    const from = active ?? focusIndex;
    const next = stepIndex(from, action, count);
    setFocusIndex(next);
    choose(next);
    slots.current[next]?.focus({ preventScroll: true });
  };

  const current = active === null ? null : (cards[active] ?? null);
  const h = size.h;
  const boxW = h * ASPECT;
  const railY = Math.round(h * 0.07) + 10;
  const railR = Math.max(3, Math.round((RAIL_R / VB_H) * h * 10) / 10);
  const enhanced = size.width > 0;
  const tone = current?.hex ? toneCss(current.hex) : undefined;
  // Screen x of the piece in front: the arch stands behind it and the label slides under it.
  const frontLogical =
    active === null || !enhanced
      ? size.width / 2
      : (targets(size.h, size.width, size.carousel, active)[active] ?? size.width / 2);
  const frontX = rtl ? mirrorX(frontLogical, size.width) : frontLogical;
  const labelWidth = Math.min(LABEL_WIDTH, size.width - 32);
  const labelX = labelCentre(frontX, size.width, labelWidth);
  const openCard = openIndex !== null ? (cards[openIndex] ?? null) : null;

  return (
    <div
      className="rail-panel"
      data-tinted={tone ? "true" : undefined}
      style={tone ? ({ "--tone": tone } as React.CSSProperties) : undefined}
    >
      {children}
      <div
        ref={frameRef}
        className="relative w-full"
        data-mode={size.carousel ? "carousel" : "rail"}
        onPointerLeave={(event) => {
          if (
            event.pointerType === "mouse" &&
            pointer.current.id < 0 &&
            !size.carousel &&
            !document.activeElement?.matches("[data-garment]:focus-visible, [data-rail-label] *")
          ) {
            choose(null);
          }
        }}
      >
        <ul
          className={cn(
            "grid grid-cols-2 gap-x-(--nv-gutter) gap-y-10 px-page md:grid-cols-4",
            enhanced && "sr-only",
          )}
          aria-label={t("listLabel")}
        >
          {cards.map((card) => (
            <li key={card.id}>
              <Link
                href={`/product/${card.slug}`}
                tabIndex={enhanced ? -1 : undefined}
                className="flex flex-col gap-3 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                <Image
                  src={card.rail.front}
                  alt=""
                  width={800}
                  height={1240}
                  unoptimized
                  className="h-auto w-full"
                />
                <span className="type-product">{card.name}</span>
                <Price price={card.price} compareAt={card.compareAt} size="sm" />
              </Link>
            </li>
          ))}
        </ul>

        {enhanced ? (
          <>
            <RailDefs uid={uid} />
            <div
              ref={stageRef}
              data-stage
              data-ready="true"
              data-active={active ?? ""}
              role="group"
              aria-roledescription={t("roleDescription")}
              aria-label={t("stageLabel")}
              className="relative w-full touch-pan-y select-none"
              style={{
                height: Math.round(railY + h + h * 0.05 + 12),
                overflowX: "clip",
              }}
              onPointerMove={onPointerMove}
              onPointerDown={onPointerDown}
              onPointerUp={(event) => finishPointer(event, false)}
              onPointerCancel={(event) => finishPointer(event, true)}
              onKeyDown={onKeyDown}
            >
              <div
                aria-hidden="true"
                className="rail-arch"
                data-on={current ? "true" : undefined}
                style={{
                  top: railY + railR + Math.round(h * 0.03),
                  width: Math.round(boxW * 1.16),
                  transform: `translate3d(${(frontX - boxW * 0.58).toFixed(1)}px,0,0)`,
                }}
              >
                <span />
              </div>
              <div
                aria-hidden="true"
                data-rail
                className="pointer-events-none absolute inset-x-0 z-0"
                style={{ top: railY - railR, height: railR * 2 }}
              >
                <div
                  className="absolute inset-x-0 rail-rod-shadow"
                  style={{ top: railR * 2 + 1 }}
                />
                <div className="absolute inset-0 rail-rod" />
                <div className="absolute inset-0 rail-knurl" />
                {[0, 1].map((side) => (
                  <div
                    key={side}
                    className="absolute top-1/2 rail-bracket -translate-y-1/2"
                    style={{ [side ? "right" : "left"]: 6 }}
                  >
                    <span className="absolute top-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-foreground/35" />
                    <span className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-foreground/35" />
                  </div>
                ))}
              </div>

              {cards.map((card, i) => {
                const turned = active === i;
                const bar = card.rail.hanger === "drawn";
                const front = card.rail.front;
                const mask = `url("${front}") top center / contain no-repeat`;
                const hasSide = card.rail.side !== undefined;
                const photoSizes = `${Math.ceil(boxW)}px`;
                return (
                  <button
                    key={card.id}
                    ref={(node) => {
                      slots.current[i] = node;
                    }}
                    type="button"
                    data-garment={i}
                    data-front={turned || undefined}
                    tabIndex={i === (active ?? focusIndex) ? 0 : -1}
                    aria-label={t("pieceLabel", {
                      name: card.name,
                      price: formatMoney(card.price, intl),
                    })}
                    aria-describedby={`${uid}-caption`}
                    aria-pressed={turned}
                    aria-haspopup="dialog"
                    className="rail-slot"
                    style={{
                      top: railY - (HOOK_TOP / VB_H) * h,
                      width: boxW,
                      height: h,
                      zIndex: turned ? 30 : 10 + i,
                      // Lifted into the detail view: its place on the bar stays empty.
                      opacity: lifted === i ? 0 : undefined,
                    }}
                    onFocus={() => {
                      setFocusIndex(i);
                      if (pointer.current.id < 0) {
                        stop();
                        choose(i);
                      }
                    }}
                    onClick={(event) => {
                      const pending = pendingOpen.current;
                      pendingOpen.current = -1;
                      if (event.detail === 0 || pending === i) open(i);
                    }}
                  >
                    <span
                      ref={(node) => {
                        swings.current[i] = node;
                      }}
                      className="absolute inset-0"
                      style={{ transformOrigin: `50% ${(HOOK_TOP / VB_H) * 100}%` }}
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{ filter: `blur(${Math.max(3, h * 0.022).toFixed(1)}px)` }}
                      >
                        <span
                          ref={(node) => {
                            shadows.current[i] = node;
                          }}
                          className="absolute inset-0 block bg-foreground opacity-15"
                          style={{ WebkitMask: mask, mask }}
                        />
                      </span>
                      {hasSide ? (
                        <span
                          ref={(node) => {
                            sides.current[i] = node;
                          }}
                          data-face="side"
                          className="absolute inset-0"
                          style={{ transform: `perspective(${PERSPECTIVE}px) rotateY(0deg)` }}
                        >
                          <SideHanger uid={uid} material={hanger} bar={bar} />
                          <Photo src={card.rail.side ?? front} alt="" sizes={photoSizes} />
                        </span>
                      ) : null}
                      <span
                        ref={(node) => {
                          turns.current[i] = node;
                        }}
                        data-turn
                        className="absolute inset-0 transform-3d"
                        style={{
                          transform: `perspective(${PERSPECTIVE}px) rotateY(${REST * dir}deg)`,
                          opacity: hasSide ? 0 : 1,
                        }}
                      >
                        {(card.rail.back ? (["front", "back"] as const) : (["front"] as const)).map(
                          (face) => {
                            const photo = face === "back" ? (card.rail.back ?? front) : front;
                            const faceMask = `url("${photo}") top center / contain no-repeat`;
                            return (
                              <span
                                key={face}
                                data-face={face}
                                className="absolute inset-0 backface-hidden"
                                style={
                                  face === "back" ? { transform: "rotateY(180deg)" } : undefined
                                }
                              >
                                <Hanger uid={uid} material={hanger} bar={bar} />
                                <span
                                  ref={
                                    face === "front"
                                      ? (node) => {
                                          drapes.current[i] = node;
                                        }
                                      : undefined
                                  }
                                  data-drape
                                  className="absolute inset-0 origin-top"
                                  style={{
                                    transform:
                                      face === "back"
                                        ? "skewX(calc(var(--drape, 0deg) * -1))"
                                        : "skewX(var(--drape, 0deg))",
                                  }}
                                >
                                  <Photo src={photo} alt="" sizes={photoSizes} />
                                  <span
                                    ref={
                                      face === "front"
                                        ? (node) => {
                                            shades.current[i] = node;
                                          }
                                        : undefined
                                    }
                                    className="pointer-events-none absolute inset-0 bg-foreground"
                                    style={{
                                      opacity: "var(--shade, 0.2)",
                                      WebkitMask: faceMask,
                                      mask: faceMask,
                                    }}
                                  />
                                </span>
                              </span>
                            );
                          },
                        )}
                      </span>
                      <span
                        ref={(node) => {
                          tagNodes.current[i] = node;
                        }}
                        aria-hidden="true"
                        dir="ltr"
                        className="pointer-events-none absolute left-1/2 origin-top"
                        style={{ top: (32 / VB_H) * h, transform: "rotate(-12deg)" }}
                      >
                        <span className="block h-3.5 w-px translate-x-0.75 bg-foreground/35" />
                        <span className="rail-tag block translate-x-0.75 type-micro whitespace-nowrap">
                          <span className="absolute top-0.75 left-1/2 size-0.75 -translate-x-1/2 rounded-full bg-foreground/30" />
                          {formatMoney(card.price, intl)}
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {size.carousel && count > 1 ? (
              <div
                className="relative z-10 mt-1 flex justify-center gap-1.5"
                role="group"
                aria-label={t("dotsLabel")}
              >
                {cards.map((card, i) => (
                  <button
                    key={card.id}
                    type="button"
                    aria-label={t("show", { name: card.name })}
                    aria-current={carouselIndex === i}
                    onClick={() => {
                      stop();
                      choose(i);
                    }}
                    className={cn(
                      "h-1.5 rounded-full transition-[width,background-color] duration-300 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                      carouselIndex === i
                        ? "w-6 bg-foreground"
                        : "w-1.5 bg-foreground/25 hover:bg-foreground/45",
                    )}
                  />
                ))}
              </div>
            ) : null}

            <div className="rail-label-track">
              <div
                data-rail-label
                className="rail-label"
                data-on={current ? "true" : undefined}
                style={{
                  width: labelWidth,
                  transform: `translate3d(${(labelX - labelWidth / 2).toFixed(1)}px,0,0)`,
                }}
                onPointerEnter={stop}
                onFocus={stop}
              >
                <div
                  id={`${uid}-caption`}
                  aria-live={playing ? "off" : "polite"}
                  className="min-w-0 flex-1"
                >
                  {current && active !== null ? (
                    <div key={current.id} className="rail-label-text">
                      <div className="rail-label-meta">
                        <p className="type-micro text-muted-foreground tabular-nums" dir="ltr">
                          {counterLabel(active, count, intl)}
                        </p>
                        <Price price={current.price} compareAt={current.compareAt} />
                      </div>
                      <p lang="en" dir="ltr" className="type-heading">
                        {current.name}
                      </p>
                      {current.subtitle ? (
                        <p className="mt-1 text-sm text-muted-foreground">{current.subtitle}</p>
                      ) : null}
                    </div>
                  ) : (
                    <>
                      <p className="rail-caption-brush text-balance">{t("caption")}</p>
                      <p className="rail-caption-touch text-balance">{t("captionTouch")}</p>
                    </>
                  )}
                </div>
                {current ? (
                  <div className="rail-label-buy">
                    <Button
                      type="button"
                      variant="signal"
                      onClick={() => openPreview(current.slug, current.colorId)}
                    >
                      {t("chooseSize")}
                    </Button>
                    <Link
                      href={`/product/${current.slug}`}
                      className={buttonVariants({ variant: "link" })}
                    >
                      {t("open")} <ButtonArrow />
                    </Link>
                  </div>
                ) : null}
              </div>
            </div>
          </>
        ) : null}

        {openCard && openIndex !== null ? (
          <RailDetail
            uid={uid}
            card={openCard}
            index={openIndex}
            total={count}
            material={hanger}
            reduced={reduced}
            source={() => turns.current[openIndex]?.getBoundingClientRect() ?? null}
            onLift={(lift) => setLifted(lift ? openIndex : null)}
            onClose={() => {
              const index = openIndex;
              returnFocus.current = index;
              close();
              impulse(index, (index % 2 ? 1 : -1) * 44);
            }}
            onQuickView={() => {
              const { slug, colorId } = openCard;
              close();
              requestAnimationFrame(() => openPreview(slug, colorId));
            }}
          />
        ) : null}
      </div>
    </div>
  );
}
