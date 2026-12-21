"use client";

import { ChevronLeftIcon, ChevronRightIcon, ExpandIcon } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type * as React from "react";

import { MediaImage } from "@/components/shared/media-image";
import { Price } from "@/components/shared/price";
import { TechLabel } from "@/components/shared/tech-label";
import { Button } from "@/components/ui/button";
import { getDirection } from "@/config/i18n";
import { useCartStore } from "@/features/cart/store/cart-store";
import {
  defaultColorId,
  effectivePrice,
  findVariant,
  isVariantAvailable,
} from "@/features/catalog/lib/availability";
import { getProductBadges } from "@/features/catalog/lib/badges";
import { galleryImages } from "@/features/catalog/lib/gallery";
import { WishlistButton } from "@/features/wishlist/components/wishlist-button";
import { clamp, damp } from "@/lib/math";
import { cn } from "@/lib/utils";
import type { Product, SizeGuide } from "@/types/catalog";

import {
  activeChapter,
  angleAt,
  chapterOffset,
  type ChapterId,
  dossierChapters,
  dossierFaces,
  faceOfChapter,
  FACES,
  photographsOf,
  readingPosition,
  stopOf,
  trackHeight,
} from "../lib/dossier";
import { railKey, stepIndex } from "../lib/rail";
import { recordRecentlyViewed } from "../lib/recently-viewed";
import { dragAngle, inertiaAngle, nearestFace, stepAngle, turnTo } from "../lib/stage";
import { cropStyle, DossierStage } from "./dossier-stage";
import { ProductBadgeLabel } from "./product-card";
import { SizeGuideDialog } from "./size-guide-dialog";
import { VariantPicker } from "./variant-picker";
import { ZoomDialog } from "./zoom-dialog";

/** Shows "only N left" at or below this per-variant stock. */
const LOW_VARIANT_STOCK = 3;
/** The pinned turntable needs a wide and tall window, and motion. Otherwise the page just flows. */
const TURNTABLE_QUERY =
  "(min-width: 64rem) and (min-height: 48rem) and (prefers-reduced-motion: no-preference)";
/** The plate turns away for this long before its photographs change with the colour. */
const COLOUR_OUT_MS = 320;
const ENTRANCE_MS = 1600;
const LIVE_DEBOUNCE_MS = 600;
/** Pointer travel past this is a drag of the plate, not a click. */
const DRAG_SLOP = 6;

/**
 * The product page's buy surface, read as a dossier (D-034). The server markup is the "flow" layout:
 * the plate, the buy panel and the chapters one after another. On a large screen with motion the
 * same markup becomes a pinned turntable: scrolling turns the plate and changes the chapter while
 * the buy panel stays. On a phone the plate is turned by a drag or the arrows, and a bar keeps the
 * price and the add button at hand.
 */
export function ProductDossier({
  product,
  sizeGuide,
  deliveryBody,
}: {
  product: Product;
  sizeGuide: SizeGuide | null;
  /** Server-formatted shipping line (it carries a money amount). */
  deliveryBody: string;
}) {
  const t = useTranslations("Dossier");
  const tProduct = useTranslations("Product");
  const tPage = useTranslations("ProductPage");
  const tCategory = useTranslations("Categories");
  const tMedia = useTranslations("Media");
  const format = useFormatter();
  const rtl = getDirection(useLocale()) === "rtl";
  const sign = rtl ? -1 : 1;
  const add = useCartStore((state) => state.add);
  const openBag = useCartStore((state) => state.setOpen);

  const [colorId, setColorId] = useState(() => defaultColorId(product) ?? "");
  const [shownColor, setShownColor] = useState(colorId);
  const [size, setSize] = useState<string | null>(null);
  const [mode, setMode] = useState<"flow" | "turntable">("flow");
  const [chapter, setChapter] = useState(0);
  const [flowFace, setFlowFace] = useState(0);
  const [entrance, setEntrance] = useState<"fold" | "opening" | undefined>(undefined);
  const [phase, setPhase] = useState<"out" | undefined>(undefined);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoomIndex, setZoomIndex] = useState(0);
  const [barVisible, setBarVisible] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const scopeRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const addRef = useRef<HTMLDivElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  /** Screen angle of the plate (degrees of rotateY), kept outside React: it changes every frame. */
  const angle = useRef(0);
  const drag = useRef<{
    id: number;
    x: number;
    start: number;
    lastX: number;
    lastT: number;
    velocity: number;
    moved: boolean;
  } | null>(null);

  const chapters = useMemo(() => dossierChapters(product), [product]);
  const faces = useMemo(
    () => dossierFaces(galleryImages(product, shownColor), product.category),
    [product, shownColor],
  );
  const photographs = useMemo(() => (faces ? photographsOf(faces) : []), [faces]);
  const pad = (n: number) => format.number(n, { minimumIntegerDigits: 2 });

  const writeAngle = useCallback((value: number) => {
    angle.current = value;
    rigRef.current?.style.setProperty("--angle", value.toFixed(2));
    scopeRef.current?.style.setProperty("--angle", value.toFixed(2));
  }, []);

  // --- purchase state --------------------------------------------------------------------------

  useEffect(() => {
    recordRecentlyViewed(product.id);
    const requested = new URLSearchParams(window.location.search).get("color");
    if (requested && product.colors.some((color) => color.id === requested)) {
      // One-time, post-hydration read of the URL; the server page is static.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setColorId(requested);
      setShownColor(requested);
    }
  }, [product]);

  const changeColor = (id: string) => {
    setColorId(id);
    const url = new URL(window.location.href);
    url.searchParams.set("color", id);
    window.history.replaceState(null, "", url);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setShownColor(id);
    else setPhase("out");
  };

  // The plate has turned away: change the photographs and let it come back.
  useEffect(() => {
    if (phase !== "out") return;
    const timer = window.setTimeout(() => {
      setShownColor(colorId);
      setPhase(undefined);
    }, COLOUR_OUT_MS);
    return () => window.clearTimeout(timer);
  }, [phase, colorId]);

  const oneSize = product.sizes.length === 0;
  const variant =
    oneSize || size ? findVariant(product, colorId, oneSize ? null : size) : undefined;
  const available = variant ? isVariantAvailable(product, variant) : false;
  const price = effectivePrice(product, variant);
  const badges = getProductBadges(product);
  const label = !variant
    ? tProduct("selectSize")
    : !available
      ? tProduct("soldOut")
      : tProduct("addToBag");
  const addToBag = () => {
    if (variant && add(product, variant)) openBag(true);
  };

  // --- layout mode ------------------------------------------------------------------------------

  useLayoutEffect(() => {
    const media = window.matchMedia(TURNTABLE_QUERY);
    const panel = panelRef.current;
    const decide = () => {
      if (!panel) return;
      const header = parseFloat(getComputedStyle(panel).getPropertyValue("--nv-header-h")) || 6.25;
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      // The panel must fit the pinned frame, or pinning would hide the add button.
      const fits = panel.offsetHeight <= window.innerHeight - (header + 1) * rem;
      setMode(media.matches && fits ? "turntable" : "flow");
    };
    decide();
    const observer = new ResizeObserver(decide);
    if (panel) observer.observe(panel);
    media.addEventListener("change", decide);
    window.addEventListener("resize", decide);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", decide);
      window.removeEventListener("resize", decide);
    };
  }, []);

  // The plate arrives once, turning into place; the photograph is never hidden.
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEntrance("fold");
    const start = requestAnimationFrame(() => requestAnimationFrame(() => setEntrance("opening")));
    const done = window.setTimeout(() => setEntrance(undefined), ENTRANCE_MS);
    return () => {
      cancelAnimationFrame(start);
      window.clearTimeout(done);
    };
  }, []);

  // --- turntable: scroll turns the plate --------------------------------------------------------

  useEffect(() => {
    if (mode !== "turntable") return;
    const track = trackRef.current;
    if (!track) return;
    const stops = chapters.map(stopOf);
    const frame = track.firstElementChild as HTMLElement;
    /** The frame sticks this far below the top of the window. */
    const stick = parseFloat(getComputedStyle(frame).top) || 0;
    let target = angle.current;
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const next = damp(angle.current, target, 12, dt);
      const settled = Math.abs(next - target) < 0.05;
      writeAngle(settled ? target : next);
      if (settled) {
        raf = 0;
        last = 0;
      } else raf = requestAnimationFrame(tick);
    };
    const read = () => {
      const u = readingPosition(
        stick - track.getBoundingClientRect().top,
        window.innerHeight,
        chapters.length,
      );
      target = -sign * angleAt(u, stops);
      scopeRef.current?.style.setProperty(
        "--progress",
        (chapters.length > 1 ? u / (chapters.length - 1) : 1).toFixed(4),
      );
      setChapter(activeChapter(u, chapters.length));
      if (!raf) raf = requestAnimationFrame(tick);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [mode, chapters, sign, writeAngle]);

  // --- flow: the plate follows the chapter in view, the arrows and the finger -------------------

  const showFace = useCallback(
    (face: number) => {
      setFlowFace(face);
      writeAngle(turnTo(angle.current, face, FACES, sign));
    },
    [sign, writeAngle],
  );

  // On a wide screen the plate stays beside the chapters (sticky), so it turns to the one in view.
  useEffect(() => {
    if (mode !== "flow") return;
    if (!window.matchMedia("(min-width: 64rem)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = Number((entry.target as HTMLElement).dataset.index);
          setChapter(index);
          showFace(faceOfChapter(chapters[index] ?? "form"));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const node of chapterRefs.current) if (node) io.observe(node);
    return () => io.disconnect();
  }, [mode, chapters, showFace]);

  // The bar with the price and add button shows while the panel's own button is off screen.
  useEffect(() => {
    const node = addRef.current;
    if (!node) return;
    const io = new IntersectionObserver(([entry]) => setBarVisible(!entry?.isIntersecting));
    io.observe(node);
    return () => io.disconnect();
  }, []);

  const goToChapter = (index: number) => {
    const target = clamp(index, 0, chapters.length - 1);
    if (mode === "turntable") {
      const track = trackRef.current;
      if (!track) return;
      const stick = parseFloat(getComputedStyle(track.firstElementChild!).top) || 0;
      const top = track.getBoundingClientRect().top + window.scrollY - stick;
      window.scrollTo({ top: top + chapterOffset(target, window.innerHeight), behavior: "smooth" });
      return;
    }
    setChapter(target);
    showFace(faceOfChapter(chapters[target] ?? "form"));
    chapterRefs.current[target]?.scrollIntoView({ block: "center" });
  };

  const onStageKey = (event: React.KeyboardEvent) => {
    const action = railKey(event.key, rtl);
    if (!action) return;
    event.preventDefault();
    if (mode === "turntable") goToChapter(stepIndex(chapter, action, chapters.length));
    else showFace(stepIndex(flowFace, action, FACES));
  };

  const stepFlow = (delta: number) => {
    const next = stepAngle(angle.current, delta, FACES, sign);
    writeAngle(next);
    setFlowFace(nearestFace(next, FACES, sign));
  };

  const plateWidth = () => rigRef.current?.querySelector<HTMLElement>(".dossier-tilt")?.offsetWidth;

  const onPointerDown = (event: React.PointerEvent) => {
    if (mode === "turntable" || event.button !== 0) return;
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      start: angle.current,
      lastX: event.clientX,
      lastT: event.timeStamp,
      velocity: 0,
      moved: false,
    };
  };

  const onPointerMove = (event: React.PointerEvent) => {
    const rig = rigRef.current;
    if (!rig) return;
    const d = drag.current;
    if (d && d.id === event.pointerId) {
      const travel = event.clientX - d.x;
      if (!d.moved && Math.abs(travel) < DRAG_SLOP) return;
      if (!d.moved) {
        d.moved = true;
        rig.setPointerCapture(event.pointerId);
        rig.dataset.dragging = "true";
      }
      const dt = Math.max(1, event.timeStamp - d.lastT);
      d.velocity = ((event.clientX - d.lastX) / dt) * 1000;
      d.lastX = event.clientX;
      d.lastT = event.timeStamp;
      writeAngle(dragAngle(d.start, travel, plateWidth() ?? 300, FACES));
      return;
    }
    // A mouse leans the plate a little towards itself.
    if (event.pointerType !== "mouse" || mode !== "turntable") return;
    const box = rig.getBoundingClientRect();
    rig.style.setProperty(
      "--tx",
      clamp(((event.clientX - box.left) / box.width) * 2 - 1, -1, 1).toFixed(3),
    );
    rig.style.setProperty(
      "--ty",
      clamp(((event.clientY - box.top) / box.height) * 2 - 1, -1, 1).toFixed(3),
    );
  };

  const endDrag = (event: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    drag.current = null;
    if (!d.moved) return;
    delete rigRef.current?.dataset.dragging;
    const next = inertiaAngle(angle.current, d.velocity, plateWidth() ?? 300, FACES, sign);
    writeAngle(next);
    setFlowFace(nearestFace(next, FACES, sign));
  };

  const onPointerLeave = () => {
    rigRef.current?.style.setProperty("--tx", "0");
    rigRef.current?.style.setProperty("--ty", "0");
  };

  // --- what is on show --------------------------------------------------------------------------

  const current = chapters[chapter] ?? "form";
  const faceIndex = mode === "turntable" ? faceOfChapter(current) : flowFace;
  const face = faces?.[faceIndex];
  const photoNumber = face ? photographs.findIndex((p) => p.url === face.image.url) + 1 : 1;
  const crop = face?.crop;

  const liveText = t("live", {
    chapter: format.number(chapter + 1),
    chapters: format.number(chapters.length),
    title: t(`chapters.${current}.title`),
    photo: format.number(photoNumber),
    photos: format.number(photographs.length),
  });
  useEffect(() => {
    if (entrance) return;
    const timer = window.setTimeout(() => setAnnouncement(liveText), LIVE_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [liveText, entrance]);

  const openZoom = () => {
    setZoomIndex(Math.max(0, photoNumber - 1));
    setZoomOpen(true);
  };

  const chapterBody: Record<ChapterId, React.ReactNode> = {
    form: <p className="max-w-copy text-muted-foreground">{product.description}</p>,
    cloth: (
      <ul className="space-y-1 text-muted-foreground">
        {product.materials.map((material) => (
          <li key={material}>{material}</li>
        ))}
      </ul>
    ),
    fit: (
      <div className="flex flex-col items-start gap-3">
        <p className="max-w-copy text-muted-foreground">{product.fit}</p>
        {sizeGuide && !oneSize ? (
          <SizeGuideDialog guide={sizeGuide} label={t("measurements")} />
        ) : null}
      </div>
    ),
    care: (
      <ul className="space-y-1 text-muted-foreground">
        {product.careInstructions.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    ),
    delivery: <p className="max-w-copy text-muted-foreground">{deliveryBody}</p>,
  };

  return (
    <div ref={scopeRef} className="dossier-scope" data-mode={mode} data-entrance={entrance}>
      <div
        ref={trackRef}
        className="dossier-track"
        style={{ "--track": `${trackHeight(chapters.length)}svh` } as React.CSSProperties}
      >
        <div className="dossier-frame">
          <div className="dossier-plate">
            <div aria-hidden="true" className="dossier-ground">
              <div className="dossier-daylight" />
              <span className="dossier-numeral">{pad(chapter + 1)}</span>
              <span className="dossier-marks" />
            </div>

            {faces ? (
              <DossierStage
                faces={faces}
                rigRef={rigRef}
                flow={entrance}
                phase={phase}
                label={t("turntableLabel", { name: product.name, count: format.number(FACES) })}
                onKeyDown={onStageKey}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onPointerLeave={onPointerLeave}
              />
            ) : null}

            <div className="dossier-controls">
              <div className="flex min-w-0 flex-col gap-1">
                <p className="type-label text-muted-foreground tabular-nums">
                  {t("plate", { n: format.number(faceIndex + 1), total: format.number(FACES) })}
                  <span aria-hidden="true"> · </span>
                  {crop && face?.caption
                    ? t(face.caption === "cloth" ? "cropCloth" : "cropDetail", {
                        k: format.number(crop.k),
                      })
                    : mode === "turntable"
                      ? t("hintScroll")
                      : t("hintDrag")}
                </p>
                <p className="type-micro text-subtle-foreground normal-case">{tMedia("sample")}</p>
              </div>

              <ul className="dossier-strip" role="list">
                {faces?.map((item, k) => (
                  <li key={k}>
                    <button
                      type="button"
                      aria-label={t("showPhoto", { n: format.number(k + 1) })}
                      aria-pressed={k === faceIndex}
                      onClick={() => {
                        if (mode === "turntable") {
                          const target = chapters.findIndex((id) => faceOfChapter(id) === k);
                          goToChapter(target < 0 ? 0 : target);
                        } else showFace(k);
                      }}
                      className={cn(
                        "relative block aspect-4/5 w-11 overflow-hidden rounded-md border-2 bg-panel transition-colors",
                        k === faceIndex
                          ? "border-foreground"
                          : "border-border hover:border-foreground",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={cropStyle(item.crop)}
                      >
                        <MediaImage image={item.image} sizes="96px" />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              <div className="flex items-center gap-1">
                <div className="dossier-turners">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t("previous")}
                    onClick={() => stepFlow(-1)}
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
                    onClick={() => stepFlow(1)}
                  >
                    <ChevronRightIcon
                      aria-hidden="true"
                      strokeWidth={1.5}
                      className="rtl:-scale-x-100"
                    />
                  </Button>
                </div>
                <button
                  type="button"
                  aria-label={tPage("zoom")}
                  onClick={openZoom}
                  className="inline-flex size-11 items-center justify-center transition-colors hover:text-accent"
                >
                  <ExpandIcon aria-hidden="true" strokeWidth={1.5} className="size-4" />
                </button>
              </div>
            </div>
          </div>

          <div ref={panelRef} className="dossier-panel">
            <div
              className="flex dossier-row flex-col gap-3"
              style={{ "--i": 0 } as React.CSSProperties}
            >
              <div className="flex items-start justify-between gap-4">
                <TechLabel>
                  {tCategory(product.category)} · <span dir="ltr">{product.code}</span>
                </TechLabel>
                <WishlistButton
                  productId={product.id}
                  productName={product.name}
                  colorId={colorId}
                  className="-me-3 -mt-3"
                />
              </div>
              {/* Product names are Latin: marked so Persian pages keep the display face. */}
              <h1 lang="en" className="type-display-lg">
                {product.name}
              </h1>
              {product.subtitle ? (
                <p className="text-muted-foreground">{product.subtitle}</p>
              ) : null}
              <Price price={price} compareAt={product.compareAtPrice} size="lg" />
              {badges.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {badges.map((badge) => (
                    <ProductBadgeLabel key={badge.kind} badge={badge} />
                  ))}
                </div>
              ) : null}
            </div>

            <div
              ref={pickerRef}
              className="flex dossier-row flex-col gap-3"
              style={{ "--i": 1 } as React.CSSProperties}
            >
              <VariantPicker
                product={product}
                colorId={colorId}
                size={size}
                onColorChange={changeColor}
                onSizeChange={setSize}
              />
              <div className="flex min-h-6 flex-wrap items-center justify-between gap-3">
                {sizeGuide && !oneSize ? <SizeGuideDialog guide={sizeGuide} /> : <span />}
                {size ? (
                  <p key={size} className="dossier-wipe type-micro text-muted-foreground">
                    {t("sizeChosen", { size })}
                  </p>
                ) : null}
              </div>
            </div>

            <div
              ref={addRef}
              className="flex dossier-row flex-col gap-3"
              style={{ "--i": 2 } as React.CSSProperties}
            >
              {variant && available && variant.stock <= LOW_VARIANT_STOCK ? (
                <p className="type-label text-accent">
                  {tProduct("lowStockNote", { count: variant.stock })}
                </p>
              ) : null}
              <Button className="w-full" disabled={!variant || !available} onClick={addToBag}>
                {label}
              </Button>
              {variant ? (
                <p className="type-micro text-subtle-foreground">
                  {tPage("skuLabel")} <span dir="ltr">{variant.sku}</span>
                </p>
              ) : null}
            </div>

            <nav
              aria-label={t("chaptersLabel")}
              className="dossier-index dossier-row"
              style={{ "--i": 3 } as React.CSSProperties}
            >
              <span aria-hidden="true" className="dossier-progress" />
              <ol>
                {chapters.map((id, index) => (
                  <li key={id}>
                    <button
                      type="button"
                      aria-current={index === chapter ? "step" : undefined}
                      aria-label={t("chapterNav", {
                        n: format.number(index + 1),
                        title: t(`chapters.${id}.title`),
                      })}
                      onClick={() => goToChapter(index)}
                      className={cn(
                        "flex w-full items-baseline gap-3 py-1.5 text-start type-label transition-colors",
                        index === chapter
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <span className="tabular-nums">{pad(index + 1)}</span>
                      <span>{t(`chapters.${id}.title`)}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
          </div>

          <div className="dossier-chapters">
            {chapters.map((id, index) => {
              const own = faces?.[faceOfChapter(id)];
              return (
                <section
                  key={id}
                  ref={(node) => {
                    chapterRefs.current[index] = node;
                  }}
                  aria-labelledby={`chapter-${id}`}
                  className="dossier-chapter"
                  data-index={index}
                  data-active={index === chapter}
                >
                  <p className="type-label text-accent tabular-nums">{pad(index + 1)}</p>
                  <h2 id={`chapter-${id}`} className="type-heading">
                    {t(`chapters.${id}.title`)}
                  </h2>
                  <p className="type-editorial text-muted-foreground">{t(`chapters.${id}.line`)}</p>
                  {own && (id === "cloth" || id === "fit") ? (
                    <figure className="dossier-figure">
                      <div className="relative aspect-4/5 overflow-hidden bg-panel">
                        <div className="absolute inset-0" style={cropStyle(own.crop)}>
                          <MediaImage image={own.image} sizes="(min-width: 64rem) 0px, 180vw" />
                        </div>
                      </div>
                      {own.crop && own.caption ? (
                        <figcaption className="mt-2 type-micro text-subtle-foreground">
                          {t(own.caption === "cloth" ? "cropCloth" : "cropDetail", {
                            k: format.number(own.crop.k),
                          })}
                        </figcaption>
                      ) : null}
                    </figure>
                  ) : null}
                  {chapterBody[id]}
                </section>
              );
            })}
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      {barVisible ? (
        <div className="dossier-bar">
          <div className="flex min-w-0 flex-col">
            <span lang="en" dir="ltr" className="truncate type-micro text-muted-foreground">
              {product.name}
            </span>
            <Price price={price} compareAt={product.compareAtPrice} size="sm" />
          </div>
          {variant && available ? (
            <Button
              size="sm"
              aria-label={tProduct("quickAddLabel", {
                name: product.name,
                color: product.colors.find((c) => c.id === colorId)?.name ?? "",
              })}
              onClick={addToBag}
            >
              {tProduct("quickAdd")}
            </Button>
          ) : variant ? (
            <span className="type-label text-muted-foreground">{tProduct("soldOut")}</span>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() => pickerRef.current?.scrollIntoView({ block: "center" })}
            >
              {t("chooseSize")}
            </Button>
          )}
        </div>
      ) : null}

      <ZoomDialog
        images={photographs}
        index={zoomIndex}
        onIndexChange={setZoomIndex}
        open={zoomOpen}
        onOpenChange={setZoomOpen}
        productName={product.name}
      />
    </div>
  );
}
