"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { type CSSProperties, useLayoutEffect, useRef, useState } from "react";

import { MediaImage } from "@/components/shared/media-image";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { clamp, damp } from "@/lib/math";
import type { ProductCategory, ProductImage } from "@/types/catalog";

import { cardPose, inertiaTarget, nearestIndex, rubberBand, stepTarget } from "../lib/carousel";

export interface CarouselItem {
  category: ProductCategory;
  href: string;
  label: string;
  countLabel: string;
  image: ProductImage;
}

interface CarouselApi {
  goTo: (index: number) => void;
  step: (delta: number) => void;
}

const SIZES = "(min-width: 1024px) 21vw, (min-width: 768px) 28vw, 54vw";
/** Horizontal wheel / trackpad distance (px) per card. */
const WHEEL_PER_CARD = 320;
const DRAG_THRESHOLD = 8;
const OPEN_MS = 1500;

/**
 * Category carousel: arched photographs in a straight 3D row (CSS transforms, no WebGL). The front
 * card faces you; its neighbours swing round and sit behind it, fogging towards the page colour.
 * Scrolling leans the whole row (it never changes the selected card), drag and trackpad swipes carry
 * inertia, the row tilts toward the pointer, and a name link brings its card to the front. Only the cards near the front are visible,
 * so any number of categories works. The cards are decorative (`aria-hidden`); the real controls are
 * the name links and the prev / next buttons, which work without a pointer. Nothing moves on its
 * own, so there is nothing to pause. Reduced motion and no-JS keep a still row with the same links.
 */
export function CategoryCarousel({ items }: { items: CarouselItem[] }) {
  const t = useTranslations("Home.categories");
  const format = useFormatter();
  const n = items.length;
  const pad = (value: number) => format.number(value, { minimumIntegerDigits: 2 });

  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const api = useRef<CarouselApi | null>(null);
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState("");

  useLayoutEffect(() => {
    const rootEl = root.current;
    const stageEl = stage.current;
    const tiltEl = tilt.current;
    const trackEl = track.current;
    if (!rootEl || !stageEl || !tiltEl || !trackEl || n === 0) return;

    const cards = [...trackEl.children] as HTMLElement[];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sign = getComputedStyle(rootEl).direction === "rtl" ? -1 : 1;
    const s = {
      pos: 0,
      target: 0,
      loose: false,
      dragging: false,
      visible: false,
      opened: reduce,
      lastInput: 0,
      shown: 0,
      tx: 0,
      ty: 0,
      cx: 0,
      cy: 0,
      sy: 0,
      cs: 0,
    };

    const render = () => {
      cards.forEach((card, i) => {
        const pose = cardPose(i - s.pos);
        card.style.setProperty("--x", pose.x.toFixed(3));
        card.style.setProperty("--z", pose.z.toFixed(3));
        card.style.setProperty("--r", pose.r.toFixed(2));
        card.style.setProperty("--fog", pose.fog.toFixed(3));
        card.style.setProperty("--sheen", pose.sheen.toFixed(3));
        card.style.setProperty("--alpha", pose.alpha.toFixed(3));
      });
      tiltEl.style.setProperty("--tx", s.cx.toFixed(3));
      tiltEl.style.setProperty("--ty", s.cy.toFixed(3));
      tiltEl.style.setProperty("--sy", s.cs.toFixed(3));
      if (s.opened) {
        const index = nearestIndex(s.pos, n);
        if (index !== s.shown) {
          s.shown = index;
          setActive(index);
        }
      }
    };

    // The loop only runs while something is moving, and only while the section is on screen.
    let raf = 0;
    let last = performance.now();
    const settled = () =>
      Math.abs(s.pos - s.target) < 0.0008 &&
      Math.abs(s.cx - s.tx) < 0.002 &&
      Math.abs(s.cy - s.ty) < 0.002 &&
      Math.abs(s.cs - s.sy) < 0.002;
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (s.loose && !s.dragging && now - s.lastInput > 520) {
        s.target = nearestIndex(s.target, n);
        s.loose = false;
      }
      s.pos = damp(s.pos, s.target, s.dragging ? 20 : 5.4, dt);
      s.cx = damp(s.cx, s.tx, 4, dt);
      s.cy = damp(s.cy, s.ty, 4, dt);
      s.cs = damp(s.cs, s.sy, 5, dt);
      render();
      raf = settled() && !s.loose && !s.dragging ? 0 : requestAnimationFrame(frame);
    };
    const wake = () => {
      if (raf || reduce || !s.visible) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const touch = () => {
      s.lastInput = performance.now();
      wake();
    };
    const jump = () => {
      if (!reduce) return;
      s.pos = s.target;
      render();
    };
    const goTo = (index: number) => {
      s.target = clamp(index, 0, n - 1);
      touch();
      jump();
    };
    const step = (delta: number) => {
      s.target = stepTarget(s.target, delta, n);
      touch();
      jump();
    };
    api.current = { goTo, step };

    // Entrance: the cards start stacked in the middle, then fan out when the section is seen.
    // `data-ready` marks the end of the entrance (immediately with reduced motion); tests wait on it.
    let openTimer = 0;
    if (reduce) {
      rootEl.dataset.ready = "true";
    } else {
      trackEl.dataset.flow = "fold";
      s.pos = 1.5;
      s.target = 1.5;
    }
    render();

    const io = new IntersectionObserver(
      ([entry]) => {
        s.visible = entry?.isIntersecting ?? false;
        if (!s.visible) {
          cancelAnimationFrame(raf);
          raf = 0;
          return;
        }
        if (!s.opened) {
          s.opened = true;
          trackEl.dataset.flow = "opening";
          s.target = 0;
          openTimer = window.setTimeout(() => {
            delete trackEl.dataset.flow;
            rootEl.dataset.ready = "true";
          }, OPEN_MS);
        }
        onScroll();
        wake();
      },
      { threshold: 0.25 },
    );
    io.observe(stageEl);

    // Scrolling leans the row: it tips back as the section rises into view and forward as it leaves.
    const onScroll = () => {
      if (!s.visible || reduce) return;
      const rect = stageEl.getBoundingClientRect();
      const centre = rect.top + rect.height / 2;
      s.sy = clamp(
        (centre - window.innerHeight / 2) / (window.innerHeight / 2 + rect.height / 2),
        -1,
        1,
      );
      wake();
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    // Trackpad / wheel swipes sideways. Vertical wheel stays the page's.
    const onWheel = (event: WheelEvent) => {
      if (!s.visible || !s.opened || reduce) return;
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      s.target = rubberBand(s.target + (sign * event.deltaX) / WHEEL_PER_CARD, n);
      s.loose = true;
      touch();
    };
    stageEl.addEventListener("wheel", onWheel, { passive: false });

    // Drag with inertia. Capture only starts once the pointer has really moved, so a plain click
    // still reaches the link underneath.
    let startX = 0;
    let lastX = 0;
    let lastT = 0;
    let velocity = 0;
    let moved = 0;
    let captured = -1;
    const cardPx = () => (cards[0]?.offsetWidth ?? 240) * 0.75;
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      s.dragging = true;
      startX = event.clientX;
      lastX = event.clientX;
      lastT = event.timeStamp;
      velocity = 0;
      moved = 0;
      touch();
    };
    const onMove = (event: PointerEvent) => {
      if (!s.dragging) return;
      const dx = event.clientX - lastX;
      moved = Math.max(moved, Math.abs(event.clientX - startX));
      if (moved > DRAG_THRESHOLD && captured < 0) {
        captured = event.pointerId;
        stageEl.setPointerCapture(captured);
      }
      const dt = Math.max(event.timeStamp - lastT, 1) / 1000;
      velocity = velocity * 0.6 + (dx / dt) * 0.4;
      lastX = event.clientX;
      lastT = event.timeStamp;
      if (captured >= 0) {
        s.target = rubberBand(s.target - (sign * dx) / cardPx(), n);
        touch();
      }
    };
    const onUp = () => {
      if (!s.dragging) return;
      s.dragging = false;
      if (captured >= 0) {
        stageEl.releasePointerCapture(captured);
        captured = -1;
        s.target = inertiaTarget(s.target, (-sign * velocity) / cardPx(), n);
        jump();
      }
      touch();
    };
    // A click on a card that is not at the front brings it to the front first; a click on the
    // front card follows its link. A drag never counts as a click.
    const onClickCapture = (event: MouseEvent) => {
      if (moved > DRAG_THRESHOLD) {
        event.preventDefault();
        event.stopPropagation();
        moved = 0;
        return;
      }
      const card = (event.target as Element | null)?.closest<HTMLElement>("[data-index]");
      const index = card ? Number(card.dataset.index) : -1;
      if (index >= 0 && index !== nearestIndex(s.pos, n)) {
        event.preventDefault();
        event.stopPropagation();
        goTo(index);
      }
    };
    const onDragStart = (event: Event) => event.preventDefault();
    stageEl.addEventListener("pointerdown", onDown);
    stageEl.addEventListener("pointermove", onMove);
    stageEl.addEventListener("pointerup", onUp);
    stageEl.addEventListener("pointercancel", onUp);
    stageEl.addEventListener("click", onClickCapture, true);
    stageEl.addEventListener("dragstart", onDragStart);

    // The row tilts a few degrees towards the mouse.
    const onHoverMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reduce) return;
      const rect = stageEl.getBoundingClientRect();
      s.tx = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
      s.ty = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
      wake();
    };
    const onLeave = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      s.tx = 0;
      s.ty = 0;
      wake();
    };
    rootEl.addEventListener("pointermove", onHoverMove);
    rootEl.addEventListener("pointerleave", onLeave);

    return () => {
      api.current = null;
      cancelAnimationFrame(raf);
      window.clearTimeout(openTimer);
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      stageEl.removeEventListener("wheel", onWheel);
      stageEl.removeEventListener("pointerdown", onDown);
      stageEl.removeEventListener("pointermove", onMove);
      stageEl.removeEventListener("pointerup", onUp);
      stageEl.removeEventListener("pointercancel", onUp);
      stageEl.removeEventListener("click", onClickCapture, true);
      stageEl.removeEventListener("dragstart", onDragStart);
      rootEl.removeEventListener("pointermove", onHoverMove);
      rootEl.removeEventListener("pointerleave", onLeave);
      delete trackEl.dataset.flow;
      delete rootEl.dataset.ready;
    };
  }, [n]);

  const announce = (index: number) =>
    setStatus(
      t("position", {
        name: items[index]?.label ?? "",
        current: format.number(index + 1),
        total: format.number(n),
      }),
    );
  const move = (delta: number) => {
    api.current?.step(delta);
    announce(clamp(active + delta, 0, n - 1));
  };

  return (
    <div ref={root} className="mt-8 lg:mt-6">
      <div className="overflow-x-clip">
        <div ref={stage} className="flow-stage touch-pan-y select-none [&_img]:pointer-events-none">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-4 mx-auto h-10 w-2/3 flow-floor"
          />
          <div ref={tilt} className="flow-tilt">
            <ul ref={track} aria-hidden="true" className="flow-track">
              {items.map((item, i) => {
                const pose = cardPose(i);
                return (
                  <li
                    key={item.category}
                    data-index={i}
                    className="flow-card"
                    style={
                      {
                        "--i": i,
                        "--x": pose.x,
                        "--z": pose.z,
                        "--r": pose.r,
                        "--fog": pose.fog,
                        "--sheen": pose.sheen,
                        "--alpha": pose.alpha,
                      } as CSSProperties
                    }
                  >
                    <Link href={item.href} tabIndex={-1} className="block flow-fog outline-none">
                      <span className="relative block aspect-4/5 flow-float overflow-hidden arch-top bg-panel">
                        <MediaImage image={{ ...item.image, alt: "" }} sizes={SIZES} />
                        <span className="pointer-events-none absolute inset-0 flow-sheen" />
                        <span className="pointer-events-none absolute inset-3 arch-top border border-background/80" />
                      </span>
                      <span className="mt-4 flex flex-col gap-1 border-t border-border pt-3">
                        <span className="type-heading">{item.label}</span>
                        <span className="type-micro text-muted-foreground">{item.countLabel}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center gap-3 px-page lg:mt-4 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
        <nav aria-label={t("navLabel")} className="lg:col-start-2">
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-1" role="list">
            {items.map((item, i) => (
              <li key={item.category}>
                <Link
                  href={item.href}
                  aria-current={active === i ? "true" : undefined}
                  onMouseEnter={() => api.current?.goTo(i)}
                  onFocus={() => {
                    api.current?.goTo(i);
                    announce(i);
                  }}
                  className="relative inline-flex h-11 items-center type-product text-muted-foreground transition-colors after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-500 hover:text-foreground aria-[current=true]:text-foreground aria-[current=true]:after:scale-x-100 rtl:after:origin-right"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1 lg:col-start-3 lg:row-start-1 lg:justify-self-end">
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("prev")}
            disabled={active === 0}
            onClick={() => move(-1)}
          >
            <ChevronLeftIcon aria-hidden="true" strokeWidth={1.5} className="rtl:-scale-x-100" />
          </Button>
          <span aria-hidden="true" className="min-w-20 text-center type-label tabular-nums">
            {pad(active + 1)} / {pad(n)}
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("next")}
            disabled={active === n - 1}
            onClick={() => move(1)}
          >
            <ChevronRightIcon aria-hidden="true" strokeWidth={1.5} className="rtl:-scale-x-100" />
          </Button>
        </div>
        <p className="sr-only" aria-live="polite">
          {status}
        </p>
      </div>
    </div>
  );
}
