"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { getImageProps } from "next/image";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { Badge } from "@/components/shared/badge";
import { MediaImage } from "@/components/shared/media-image";
import { Price } from "@/components/shared/price";
import { TechLabel } from "@/components/shared/tech-label";
import { Button, ButtonArrow, buttonVariants } from "@/components/ui/button";
import { useCartStore } from "@/features/cart/store/cart-store";
import { defaultColorId, getProductAvailability } from "@/features/catalog/lib/availability";
import { cardImages } from "@/features/catalog/lib/gallery";
import { WishlistButton } from "@/features/wishlist/components/wishlist-button";
import { getDirection, getIntlLocale, type Locale } from "@/config/i18n";
import { Link } from "@/i18n/navigation";
import { clamp, damp } from "@/lib/math";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Product, ProductImage } from "@/types/catalog";

import { visibleFraction } from "../lib/edit-motion";
import {
  apothemCss,
  buildFaces,
  colorOfFace,
  DECODE_WAIT_MS,
  directionOf,
  dragAngle,
  ENTRANCE_MS,
  ENTRANCE_THRESHOLD,
  faceOfColor,
  faceStep,
  inertiaAngle,
  LEAD_WAIT_MS,
  LIVE_DEBOUNCE_MS,
  nearestFace,
  offeredColors,
  quickAddDecision,
  RIPPLE_AT_MS,
  sheenOf,
  snapAngle,
  stepAngle,
  SWITCH_OUT_MS,
  turnTo,
} from "../lib/stage";
import { usePreviewStore } from "../store/preview-store";
import { ColorSwatches } from "./color-swatches";

const FACE_SIZES = "(min-width: 1024px) 28rem, (min-width: 768px) 22rem, 18rem";
const THUMB_SIZES = "(min-width: 1024px) 12vw, (min-width: 768px) 18vw, 40vw";
/** Pointer travel before a drag captures the pointer; below it a press is just a press. */
const DRAG_THRESHOLD = 8;
/** One turn of the disc per product switch. */
const DISC_SPIN_DEGREES = 140;

const subscribeNever = () => () => {};
/** False in the server markup and during hydration, true afterwards: gates the JS-only controls. */
const useHydrated = () =>
  useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );

// Warming ------------------------------------------------------------------------------------
// Rendering a face asks next/image for a specific resized file. To have it ready before the switch,
// ask the browser for exactly that file (same srcset and sizes), and keep the promise.
const warmed = new Map<string, Promise<void>>();

function warm(image: ProductImage): Promise<void> {
  const cached = warmed.get(image.url);
  if (cached) return cached;
  const { props } = getImageProps({
    src: image.url,
    alt: "",
    fill: true,
    sizes: FACE_SIZES,
    quality: 80,
  });
  const ready = new Promise<void>((resolve) => {
    const photo = new Image();
    photo.sizes = props.sizes ?? FACE_SIZES;
    if (props.srcSet) photo.srcset = props.srcSet;
    photo.src = props.src;
    photo.decode().then(
      () => resolve(),
      () => resolve(),
    );
  });
  warmed.set(image.url, ready);
  return ready;
}

const warmFaces = (product: Product, leadColor: string | undefined) =>
  buildFaces(product, leadColor).map((face) => warm(face.image));

interface StageApi {
  goToFace: (face: number) => void;
  step: (delta: number) => void;
  select: (index: number) => void;
  arrive: () => void;
}

/**
 * The Turntable Stage (DESIGN.md, MOTION.md): the homepage's best sellers as one object on a
 * turntable. A product's own photographs are the faces of a real 3D object; turning it (drag,
 * buttons, a colour swatch) swings the next real photograph round, and choosing another product from
 * the strip spins the plinth and swaps the object. Server-rendered it is the complete final state:
 * the flat first photograph on its matte, the label card with its link and the strip as links.
 * After hydration the strip, the turn buttons, swatches, quick add and wishlist come alive and one
 * rAF loop writes CSS variables. Nothing moves by itself; the loop sleeps when settled.
 */
export function BestSellersStage({ products }: { products: Product[] }) {
  const t = useTranslations("Home.bestSellers");
  const tp = useTranslations("Product");
  const tCategory = useTranslations("Categories");
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const intl = getIntlLocale(locale);
  const rtl = getDirection(locale) === "rtl";
  const hydrated = useHydrated();

  const openPreview = usePreviewStore((state) => state.open);
  const addToCart = useCartStore((state) => state.add);

  // `selected` is the strip's choice (immediate); `shown` is what the stage currently holds (it
  // follows after the outgoing print has left); `face` is the face turned to the front.
  const [selected, setSelected] = useState(0);
  const [shown, setShown] = useState(0);
  const [face, setFace] = useState(0);
  const [addedKey, setAddedKey] = useState("");
  const [live, setLive] = useState("");
  const [scrollable, setScrollable] = useState({ start: false, end: false });

  const root = useRef<HTMLDivElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const hit = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const api = useRef<StageApi | null>(null);
  const facesRef = useRef(1);
  const announced = useRef(false);

  const product = products[shown] ?? products[0];
  const leadColor = product ? defaultColorId(product) : undefined;
  const faces = useMemo(
    () => (product ? buildFaces(product, leadColor) : []),
    [product, leadColor],
  );
  const n = faces.length;
  const swatches = useMemo(() => (product ? offeredColors(product, faces) : []), [product, faces]);
  const colorId = colorOfFace(faces, face, leadColor ?? "");
  const color = product?.colors.find((c) => c.id === colorId);

  const stripImages = useMemo(
    () => products.map((p) => cardImages(p, defaultColorId(p)).primary),
    [products],
  );

  useLayoutEffect(() => {
    facesRef.current = n;
  }, [n]);

  // The engine: entrance, the one rAF loop, pointer light and drag, and the product switch.
  useLayoutEffect(() => {
    const rootEl = root.current;
    const roomEl = room.current;
    const hitEl = hit.current;
    if (!rootEl || !roomEl || !hitEl) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sign = getComputedStyle(rootEl).direction === "rtl" ? -1 : 1;
    const s = {
      angle: 0,
      aTarget: 0,
      face: 0,
      dragging: false,
      visible: true,
      opened: false,
      tx: 0,
      ty: 0,
      cx: 0,
      cy: 0,
      lx: 0,
      ly: 0,
      gain: 1,
      gainTarget: 1,
      spin: 0,
      pending: 0,
      arriving: false,
    };
    const timers: Record<"flow" | "swap" | "ripple" | "pulse" | "lead", number> = {
      flow: 0,
      swap: 0,
      ripple: 0,
      pulse: 0,
      lead: 0,
    };

    // The loop ----------------------------------------------------------------------------------
    const render = () => {
      const count = facesRef.current;
      roomEl.style.setProperty("--angle", s.angle.toFixed(2));
      roomEl.style.setProperty("--tx", s.cx.toFixed(3));
      roomEl.style.setProperty("--ty", s.cy.toFixed(3));
      roomEl.style.setProperty("--lx", s.lx.toFixed(3));
      roomEl.style.setProperty("--ly", s.ly.toFixed(3));
      roomEl.style.setProperty("--gain", s.gain.toFixed(3));
      const sheen = sheenOf(s.angle, count, sign);
      roomEl.style.setProperty("--shn", sheen.strength.toFixed(3));
      roomEl.style.setProperty("--shx", sheen.offset.toFixed(3));
      const front = nearestFace(s.angle, count, sign);
      if (front !== s.face) {
        s.face = front;
        setFace(front);
      }
    };
    let raf = 0;
    let last = 0;
    const settled = () =>
      !s.dragging &&
      Math.abs(s.angle - s.aTarget) < 0.05 &&
      Math.abs(s.cx - s.tx) < 0.002 &&
      Math.abs(s.cy - s.ty) < 0.002 &&
      Math.abs(s.lx - s.tx) < 0.002 &&
      Math.abs(s.ly - s.ty) < 0.002 &&
      Math.abs(s.gain - s.gainTarget) < 0.002;
    const sleep = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      delete roomEl.dataset.moving;
    };
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      s.angle = damp(s.angle, s.aTarget, s.dragging ? 22 : 5.5, dt);
      s.cx = damp(s.cx, s.tx, 4, dt);
      s.cy = damp(s.cy, s.ty, 4, dt);
      s.lx = damp(s.lx, s.tx, 2.2, dt);
      s.ly = damp(s.ly, s.ty, 2.2, dt);
      s.gain = damp(s.gain, s.gainTarget, 8, dt);
      if (settled()) {
        s.angle = s.aTarget;
        s.cx = s.tx;
        s.cy = s.ty;
        s.lx = s.tx;
        s.ly = s.ty;
        s.gain = s.gainTarget;
        render();
        sleep();
        return;
      }
      render();
      raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (raf || reduce || !s.visible) return;
      last = performance.now();
      roomEl.dataset.moving = "true";
      raf = requestAnimationFrame(frame);
    };
    /** Reduced motion, or a stage that is off screen (nothing to see), has no loop: values land at once. */
    const jump = () => {
      if (!reduce && s.visible) return wake();
      s.angle = s.aTarget;
      render();
    };

    // Entrance ----------------------------------------------------------------------------------
    const finishFlow = () => {
      window.clearTimeout(timers.flow);
      window.clearTimeout(timers.lead);
      delete rootEl.dataset.flow;
      rootEl.dataset.ready = "true";
    };
    const beginFlow = () => {
      rootEl.dataset.flow = "opening";
      timers.flow = window.setTimeout(finishFlow, ENTRANCE_MS);
    };
    const openFlow = () => {
      const photo = rootEl.querySelector<HTMLImageElement>("[data-stage-lead] img");
      if (!photo || photo.complete) return beginFlow();
      const go = () => {
        photo.removeEventListener("load", go);
        photo.removeEventListener("error", go);
        window.clearTimeout(timers.lead);
        beginFlow();
      };
      timers.lead = window.setTimeout(go, LEAD_WAIT_MS);
      photo.addEventListener("load", go);
      photo.addEventListener("error", go);
    };

    let io: IntersectionObserver | undefined;
    let near: IntersectionObserver | undefined;
    const inView = visibleFraction(roomEl.getBoundingClientRect(), window.innerHeight);
    if (reduce || inView >= ENTRANCE_THRESHOLD || typeof IntersectionObserver === "undefined") {
      s.opened = true;
      finishFlow();
    } else {
      rootEl.dataset.flow = "fold";
    }
    if (typeof IntersectionObserver !== "undefined") {
      try {
        io = new IntersectionObserver(
          (entries) => {
            const entry = entries[entries.length - 1];
            if (!entry) return;
            s.visible = entry.isIntersecting;
            if (!s.visible) return sleep();
            if (!s.opened && entry.intersectionRatio >= ENTRANCE_THRESHOLD - 0.01) {
              s.opened = true;
              openFlow();
            }
            wake();
          },
          { threshold: [0, ENTRANCE_THRESHOLD] },
        );
        io.observe(roomEl);
        // Within a viewport of the section: have the other faces and the neighbour's lead ready.
        near = new IntersectionObserver(
          ([entry]) => {
            if (!entry?.isIntersecting) return;
            near?.disconnect();
            const current = products[s.pending];
            const next = products[s.pending + 1];
            if (current) warmFaces(current, defaultColorId(current));
            const lead = next ? cardImages(next, defaultColorId(next)).primary : undefined;
            if (lead) void warm(lead);
          },
          { rootMargin: "100% 0px" },
        );
        near.observe(roomEl);
      } catch {
        s.opened = true;
        finishFlow();
      }
    }

    // Pointer light, tilt and drag ----------------------------------------------------------------
    const onHover = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reduce) return;
      const rect = roomEl.getBoundingClientRect();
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
    roomEl.addEventListener("pointermove", onHover);
    roomEl.addEventListener("pointerleave", onLeave);

    let startX = 0;
    let lastX = 0;
    let lastT = 0;
    let velocity = 0;
    let moved = 0;
    let captured = -1;
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      s.dragging = true;
      startX = event.clientX;
      lastX = event.clientX;
      lastT = event.timeStamp;
      velocity = 0;
      moved = 0;
      wake();
    };
    const onMove = (event: PointerEvent) => {
      if (!s.dragging) return;
      const dx = event.clientX - lastX;
      moved = Math.max(moved, Math.abs(event.clientX - startX));
      if (moved > DRAG_THRESHOLD && captured < 0) {
        captured = event.pointerId;
        hitEl.setPointerCapture(captured);
      }
      const dt = Math.max(event.timeStamp - lastT, 1) / 1000;
      velocity = velocity * 0.6 + (dx / dt) * 0.4;
      lastX = event.clientX;
      lastT = event.timeStamp;
      if (captured >= 0) {
        s.aTarget = dragAngle(s.aTarget, dx, hitEl.offsetWidth, facesRef.current);
        if (reduce) {
          s.angle = s.aTarget;
          render();
        } else wake();
      }
    };
    const onUp = () => {
      if (!s.dragging) return;
      s.dragging = false;
      if (captured >= 0) {
        hitEl.releasePointerCapture(captured);
        captured = -1;
        const count = facesRef.current;
        s.aTarget = reduce
          ? count > 1
            ? snapAngle(s.aTarget, count, sign)
            : 0
          : inertiaAngle(s.aTarget, velocity, hitEl.offsetWidth, count, sign);
      }
      jump();
    };
    const onDragStart = (event: Event) => event.preventDefault();
    hitEl.addEventListener("pointerdown", onDown);
    hitEl.addEventListener("pointermove", onMove);
    hitEl.addEventListener("pointerup", onUp);
    hitEl.addEventListener("pointercancel", onUp);
    hitEl.addEventListener("dragstart", onDragStart);

    // Turning ------------------------------------------------------------------------------------
    const goToFace = (target: number) => {
      s.aTarget = turnTo(s.aTarget, target, facesRef.current, sign);
      jump();
    };
    const step = (delta: number) => {
      s.aTarget = stepAngle(s.aTarget, delta, facesRef.current, sign);
      jump();
    };

    // Switching product ----------------------------------------------------------------------------
    const restart = (name: string, attr: string) => {
      const el = roomEl.querySelector<HTMLElement>(name);
      if (!el) return;
      el.dataset[attr] = "false";
      void el.offsetWidth;
      el.dataset[attr] = "true";
    };
    const commit = (next: number) => {
      s.angle = 0;
      s.aTarget = 0;
      s.face = 0;
      s.arriving = true;
      render();
      setShown(next);
      setFace(0);
    };
    const select = (next: number) => {
      if (next === s.pending) return;
      const direction = directionOf(s.pending, next, sign);
      s.pending = next;
      const incoming = products[next];
      if (incoming) warmFaces(incoming, defaultColorId(incoming));
      window.clearTimeout(timers.swap);
      window.clearTimeout(timers.ripple);
      window.clearTimeout(timers.pulse);
      if (reduce) return commit(next);
      // A product chosen while the entrance is still running cuts it short.
      if (rootEl.dataset.flow) finishFlow();

      rootEl.style.setProperty("--dir", String(direction));
      rootEl.dataset.phase = "out";
      s.spin += DISC_SPIN_DEGREES * direction;
      roomEl.style.setProperty("--spin", String(s.spin));
      s.aTarget = s.angle;
      timers.swap = window.setTimeout(async () => {
        const lead = incoming ? cardImages(incoming, defaultColorId(incoming)).primary : undefined;
        if (lead) {
          await Promise.race([
            warm(lead),
            new Promise<void>((resolve) => window.setTimeout(resolve, DECODE_WAIT_MS)),
          ]);
        }
        if (s.pending !== next) return;
        commit(next);
      }, SWITCH_OUT_MS);
      timers.ripple = window.setTimeout(() => {
        restart("[data-stage-ripple]", "go");
        s.gainTarget = 1.15;
        wake();
        timers.pulse = window.setTimeout(() => {
          s.gainTarget = 1;
          wake();
        }, 300);
      }, RIPPLE_AT_MS);
    };
    /** Called once the new faces are in the DOM: the new print swings in from the far side. */
    const arrive = () => {
      if (!s.arriving) return;
      s.arriving = false;
      if (reduce || !rootEl.dataset.phase) return;
      rootEl.dataset.phase = "pre";
      void rootEl.offsetWidth;
      delete rootEl.dataset.phase;
    };
    api.current = { goToFace, step, select, arrive };

    return () => {
      api.current = null;
      sleep();
      for (const id of Object.values(timers)) window.clearTimeout(id);
      io?.disconnect();
      near?.disconnect();
      roomEl.removeEventListener("pointermove", onHover);
      roomEl.removeEventListener("pointerleave", onLeave);
      hitEl.removeEventListener("pointerdown", onDown);
      hitEl.removeEventListener("pointermove", onMove);
      hitEl.removeEventListener("pointerup", onUp);
      hitEl.removeEventListener("pointercancel", onUp);
      hitEl.removeEventListener("dragstart", onDragStart);
      delete rootEl.dataset.flow;
      delete rootEl.dataset.ready;
      delete rootEl.dataset.phase;
    };
  }, [products]);

  // The new faces are in the DOM: let the incoming print arrive.
  useLayoutEffect(() => {
    api.current?.arrive();
  }, [shown]);

  // Polite announcement of product and colour changes, debounced so a drag does not spam.
  useEffect(() => {
    if (!announced.current) {
      announced.current = true;
      return;
    }
    if (!product) return;
    const timer = window.setTimeout(() => {
      const values = {
        name: product.name,
        color: color?.name ?? "",
        current: format.number(face + 1),
        total: format.number(n),
      };
      setLive(swatches.length > 1 ? t("liveColour", values) : t("live", values));
    }, LIVE_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
    // `format` and `t` are stable per locale; the announcement is about what is on stage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, face]);

  // Small scroll buttons at the strip's ends appear only when the strip overflows.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const measure = () => {
      const max = el.scrollWidth - el.clientWidth;
      const position = Math.abs(el.scrollLeft);
      setScrollable({ start: max > 2 && position > 2, end: max > 2 && position < max - 2 });
    };
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const observer =
      typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
    observer?.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      observer?.disconnect();
    };
  }, [hydrated, products.length]);

  if (!product) return null;

  const sign = rtl ? -1 : 1;
  const decision = quickAddDecision(product, colorId);
  const currentKey = `${product.id}:${colorId}`;
  const added = addedKey === currentKey;
  const soldOutProduct = getProductAvailability(product) === "sold_out";
  const category = tCategory(product.category);
  const href = {
    pathname: `/product/${product.slug}`,
    query: colorId && colorId !== product.colors[0]?.id ? { color: colorId } : {},
  };

  const choose = (index: number) => {
    if (index === selected) return;
    setSelected(index);
    if (api.current) api.current.select(index);
    else setShown(index);
  };
  const warmTile = (index: number) => {
    const target = products[index];
    if (target) warmFaces(target, defaultColorId(target));
  };
  const onStripKey = (event: KeyboardEvent<HTMLUListElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const tiles = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-tile]")];
    const at = tiles.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    // Arrow keys follow what the eye sees, so they are mirrored in RTL.
    const delta = (event.key === "ArrowRight" ? 1 : -1) * sign;
    tiles[clamp(at + delta, 0, tiles.length - 1)]?.focus();
    event.preventDefault();
  };
  const scrollStrip = (direction: 1 | -1) => {
    const el = list.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({
      left: direction * sign * el.clientWidth * 0.8,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  const lineStyle = (index: number) => ({ "--li": index }) as CSSProperties;
  const riseStyle = (index: number) => ({ "--i": index }) as CSSProperties;

  return (
    <section
      id="best-sellers"
      tabIndex={-1}
      aria-labelledby="best-sellers-title"
      className="relative overflow-x-clip bg-foreground rhythm-tight text-background outline-none"
    >
      <div ref={root} className="stage-scope">
        <div className="nv-grid items-start gap-y-8 lg:gap-y-0">
          <header className="relative z-10 col-span-full flex flex-col gap-5 stage-focus md:col-span-8 lg:col-span-3 lg:col-start-1 lg:row-start-1">
            <p className="stage-rise type-label text-hero" style={riseStyle(0)}>
              {t("kicker")}
            </p>
            <h2 id="best-sellers-title" className="stage-rise type-heading" style={riseStyle(1)}>
              {t("title")}
            </h2>
            <p
              className="max-w-statement stage-rise type-editorial text-balance text-hero"
              style={riseStyle(2)}
            >
              {t("lead")}
            </p>
            <div className="stage-rise border-t border-background/25 pt-4" style={riseStyle(3)}>
              <p className="type-label">{t("sampleRanking")}</p>
              <p className="mt-2 type-micro text-hero">{t("sampleNote")}</p>
              <p className="mt-2 type-micro text-hero">
                {t("startingWith", { name: products[0]?.name ?? "" })}
              </p>
            </div>
            <div className="stage-rise" style={riseStyle(4)}>
              <Link
                href="/shop?sort=popularity"
                className={cn(
                  buttonVariants({ variant: "link", size: "inline" }),
                  "self-start text-background",
                )}
              >
                {t("seeAll")} <ButtonArrow />
              </Link>
            </div>
          </header>

          <div
            ref={room}
            className="stage-room col-span-full stage-focus md:col-span-8 lg:col-span-7 lg:col-start-3 lg:row-start-1"
          >
            <div aria-hidden="true" className="stage-light" />
            <div aria-hidden="true" className="stage-ghost">
              <span
                className="stage-word"
                style={{ "--chars": Math.max(category.length, 4) } as CSSProperties}
              >
                {category}
              </span>
            </div>
            <div aria-hidden="true" className="stage-disc">
              <div className="stage-spin" />
              <div data-stage-ripple="" className="stage-ripple" />
            </div>

            <div aria-hidden="true" className="stage-tilt">
              <div className="stage-arrive">
                <div
                  className="stage-turn"
                  style={
                    {
                      "--apo": apothemCss(n),
                      "--step": faceStep(n),
                    } as CSSProperties
                  }
                >
                  {faces.map((item, k) => (
                    <div
                      key={item.image.id}
                      className="stage-face"
                      style={{ "--k": k } as CSSProperties}
                      data-stage-lead={k === 0 ? "" : undefined}
                    >
                      <div className="relative size-full overflow-hidden bg-panel">
                        <MediaImage image={item.image} sizes={FACE_SIZES} />
                        <span className="pointer-events-none absolute inset-0 stage-sheen" />
                      </div>
                      <div className="stage-reflection">
                        <div className="stage-mirror">
                          <div className="relative size-full overflow-hidden bg-panel">
                            <MediaImage image={{ ...item.image, alt: "" }} sizes={FACE_SIZES} />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div
              ref={hit}
              aria-hidden="true"
              data-stage-hit=""
              data-faces={n}
              className="stage-hit"
            />

            <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-1">
              <div className="flex min-h-11 items-center gap-1">
                {hydrated && n > 1 ? (
                  <>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={t("prev")}
                      onClick={() => api.current?.step(-1)}
                      className="text-background hover:bg-background/10"
                    >
                      <ChevronLeftIcon
                        aria-hidden="true"
                        strokeWidth={1.5}
                        className="rtl:-scale-x-100"
                      />
                    </Button>
                    <span aria-hidden="true" className="min-w-40 text-center type-micro text-hero">
                      {t("counter", { current: format.number(face + 1), total: format.number(n) })}
                      {" · "}
                      {t("dragHint")}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={t("next")}
                      onClick={() => api.current?.step(1)}
                      className="text-background hover:bg-background/10"
                    >
                      <ChevronRightIcon
                        aria-hidden="true"
                        strokeWidth={1.5}
                        className="rtl:-scale-x-100"
                      />
                    </Button>
                  </>
                ) : null}
              </div>
              <p className="type-micro text-hero">{t("caption")}</p>
            </div>
            <p className="sr-only" aria-live="polite" aria-atomic="true">
              {live}
            </p>
          </div>

          <div className="relative z-10 col-span-full stage-card rounded-2xl border border-border bg-background p-7 text-foreground md:col-span-6 md:col-start-2 lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:self-end">
            <div className="flex flex-col gap-4">
              <div
                className="flex stage-line items-center justify-between gap-3"
                style={lineStyle(0)}
              >
                <TechLabel>{category}</TechLabel>
                {soldOutProduct ? <Badge tone="soldOut">{t("soldOut")}</Badge> : null}
              </div>
              <h3
                dir="ltr"
                className="line-clamp-3 stage-line type-display-lg text-balance rtl:text-right"
                style={lineStyle(1)}
              >
                {product.name}
              </h3>
              {product.subtitle ? (
                <p className="stage-line type-body text-muted-foreground" style={lineStyle(2)}>
                  {product.subtitle}
                </p>
              ) : null}
              <div className="stage-line" style={lineStyle(3)}>
                <Price price={product.price} compareAt={product.compareAtPrice} size="lg" />
              </div>
              {hydrated && swatches.length > 1 ? (
                <div className="flex stage-line items-center gap-3" style={lineStyle(4)}>
                  <ColorSwatches
                    colors={swatches}
                    selected={colorId}
                    onSelect={(id) => {
                      const target = faceOfColor(faces, id);
                      if (target >= 0) api.current?.goToFace(target);
                    }}
                    productName={product.name}
                  />
                  <span className="type-micro text-muted-foreground">
                    {t("colour", { color: color?.name ?? "" })}
                  </span>
                </div>
              ) : null}
              <div className="flex min-h-12 stage-line items-center gap-2" style={lineStyle(5)}>
                {hydrated ? (
                  <>
                    {decision.kind === "soldOut" ? (
                      <p className="flex-1 type-label text-muted-foreground">{t("soldOutNote")}</p>
                    ) : decision.kind === "chooseSize" ? (
                      <Button className="flex-1" onClick={() => openPreview(product.slug, colorId)}>
                        {t("chooseSize")}
                      </Button>
                    ) : (
                      <Button
                        className="flex-1"
                        onClick={() => {
                          if (addToCart(product, decision.variant)) setAddedKey(currentKey);
                        }}
                      >
                        {added ? tp("added") : t("addToBag")}
                      </Button>
                    )}
                    <WishlistButton
                      productId={product.id}
                      productName={product.name}
                      colorId={colorId}
                      className="border border-border-strong"
                    />
                  </>
                ) : null}
              </div>
              <div className="stage-line" style={lineStyle(6)}>
                <Link
                  href={href}
                  className={cn(buttonVariants({ variant: "link", size: "inline" }), "self-start")}
                >
                  {t("open")} <ButtonArrow />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="nv-grid mt-8 lg:mt-6">
          <div className="relative col-span-full stage-focus">
            <ul
              ref={list}
              role="list"
              aria-label={t("stripLabel")}
              onKeyDown={onStripKey}
              className="stage-strip py-2"
            >
              {products.map((item, index) => {
                const current = index === selected;
                const image = stripImages[index];
                const body: ReactNode = (
                  <>
                    <span
                      className={cn(
                        "relative block aspect-4/5 overflow-hidden rounded-lg bg-panel transition-opacity duration-300 lg:aspect-square",
                        current
                          ? "outline-2 outline-offset-4 outline-stage-accent"
                          : "opacity-75 group-hover/tile:opacity-100",
                      )}
                    >
                      {image ? (
                        <MediaImage image={{ ...image, alt: "" }} sizes={THUMB_SIZES} />
                      ) : null}
                    </span>
                    <span className="mt-4 line-clamp-2 block type-product text-background">
                      {item.name}
                    </span>
                    <span className="mt-1 block type-micro text-hero">
                      {formatMoney(item.price, intl)}
                    </span>
                    {current && hydrated ? (
                      <span className="mt-1 block type-micro text-stage-accent">
                        {t("onStage")}
                      </span>
                    ) : null}
                  </>
                );
                return (
                  <li key={item.id} className="stage-tile" style={riseStyle(index)}>
                    {hydrated ? (
                      <button
                        type="button"
                        data-tile=""
                        aria-pressed={current}
                        aria-label={
                          current
                            ? t("stripCurrent", { name: item.name })
                            : t("stripItem", { name: item.name })
                        }
                        onClick={() => choose(index)}
                        onPointerEnter={() => warmTile(index)}
                        onPointerDown={() => warmTile(index)}
                        onFocus={() => warmTile(index)}
                        className="group/tile block w-full text-start outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-background"
                      >
                        {body}
                      </button>
                    ) : (
                      <Link
                        href={`/product/${item.slug}`}
                        data-tile=""
                        className="group/tile block w-full text-start outline-none"
                      >
                        {body}
                      </Link>
                    )}
                  </li>
                );
              })}
              <li className="stage-tile" style={riseStyle(products.length)}>
                <Link
                  href="/shop?sort=popularity"
                  className="group/tile flex aspect-4/5 flex-col justify-between rounded-lg border border-background/25 p-4 text-background transition-colors duration-300 hover:border-background lg:aspect-square"
                >
                  <span className="type-editorial text-balance">{t("seeAll")}</span>
                  <ButtonArrow className="self-end" />
                </Link>
              </li>
            </ul>
            {hydrated && scrollable.start ? (
              <StripScrollButton
                side="start"
                label={t("stripPrev")}
                onClick={() => scrollStrip(-1)}
              />
            ) : null}
            {hydrated && scrollable.end ? (
              <StripScrollButton side="end" label={t("stripNext")} onClick={() => scrollStrip(1)} />
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

function StripScrollButton({
  side,
  label,
  onClick,
}: {
  side: "start" | "end";
  label: string;
  onClick: () => void;
}) {
  const Icon = side === "start" ? ChevronLeftIcon : ChevronRightIcon;
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "absolute top-1/3 z-10 -translate-y-1/2 rounded-full bg-background text-foreground hover:bg-surface-raised max-md:hidden",
        side === "start" ? "start-0" : "end-0",
      )}
    >
      <Icon aria-hidden="true" strokeWidth={1.5} className="rtl:-scale-x-100" />
    </Button>
  );
}
