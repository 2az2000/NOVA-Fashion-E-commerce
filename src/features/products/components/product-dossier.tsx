"use client";

import { ExpandIcon } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type * as React from "react";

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
import { toneCss } from "@/features/catalog/lib/tone";
import { WishlistButton } from "@/features/wishlist/components/wishlist-button";
import { clamp } from "@/lib/math";
import { cn } from "@/lib/utils";
import type { Product, SizeGuide } from "@/types/catalog";

import {
  type ChapterId,
  dossierChapters,
  dossierViews,
  photographsOf,
  STEPS,
  stepOfChapter,
} from "../lib/dossier";
import { advance, fallPose, LAND, stepAt } from "../lib/fall";
import { recordRecentlyViewed } from "../lib/recently-viewed";
import { FallingPhoto, ViewPhoto } from "./falling-photo";
import { ProductBadgeLabel } from "./product-card";
import { SizeGuideDialog } from "./size-guide-dialog";
import { VariantPicker } from "./variant-picker";
import { ZoomDialog } from "./zoom-dialog";

/** Shows "only N left" at or below this per-variant stock. */
const LOW_VARIANT_STOCK = 3;
/** The card spins away for this long before its photographs change with the colour. */
const COLOUR_OUT_MS = 340;
const RECOLOUR_MS = 860;
const ENTRANCE_MS = 1100;
/** The line of the window (share of its height) the chapter being read stands on. */
const READING_LINE = 0.62;

/**
 * The product page's buy surface (D-052). Four moulds descend like stairs, each with one view of the
 * product and a chapter to read beside it, while the buy panel stays at hand. The server markup is
 * complete and still: every photograph lies in its mould. With motion the moulds are empty and one
 * thick two-sided card falls from step to step as the page is scrolled, turning over in the air so
 * the next view lands face up.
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
  const sign = getDirection(useLocale()) === "rtl" ? -1 : 1;
  const add = useCartStore((state) => state.add);
  const openBag = useCartStore((state) => state.setOpen);

  const [colorId, setColorId] = useState(() => defaultColorId(product) ?? "");
  const [shownColor, setShownColor] = useState(colorId);
  const [size, setSize] = useState<string | null>(null);
  const [falling, setFalling] = useState(false);
  const [phase, setPhase] = useState<"enter" | "recolour" | undefined>(undefined);
  const [chapter, setChapter] = useState(0);
  const [step, setStep] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoomIndex, setZoomIndex] = useState(0);
  const [barVisible, setBarVisible] = useState(false);

  const gridRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const mouldRefs = useRef<(HTMLDivElement | null)[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);
  const addRef = useRef<HTMLDivElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);

  const chapters = useMemo(() => dossierChapters(product), [product]);
  const views = useMemo(
    () => dossierViews(galleryImages(product, shownColor), product.category, product.code),
    [product, shownColor],
  );
  const photographs = useMemo(() => (views ? photographsOf(views) : []), [views]);
  const pad = (n: number) => format.number(n, { minimumIntegerDigits: 2 });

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
    else setPhase("recolour");
  };

  // Halfway through the spin the card is edge-on: change the photographs there.
  useEffect(() => {
    if (phase !== "recolour") return;
    const swap = window.setTimeout(() => setShownColor(colorId), COLOUR_OUT_MS);
    const done = window.setTimeout(() => setPhase(undefined), RECOLOUR_MS);
    return () => {
      window.clearTimeout(swap);
      window.clearTimeout(done);
    };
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

  // --- the staircase ----------------------------------------------------------------------------

  // The panel sticks below the header; one taller than the window sticks by its end instead, so the
  // add button can always be reached.
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const place = () => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const header = parseFloat(getComputedStyle(panel).getPropertyValue("--nv-header-h")) || 6.25;
      const top = Math.min(header * rem, window.innerHeight - panel.offsetHeight - rem);
      panel.style.setProperty("--stick", `${top}px`);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(panel);
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, []);

  // Which chapter is being read: the one nearest the reading line.
  useEffect(() => {
    const read = () => {
      const line = window.innerHeight * READING_LINE;
      let nearest = 0;
      let distance = Infinity;
      chapterRefs.current.forEach((node, index) => {
        if (!node) return;
        const box = node.getBoundingClientRect();
        const d = Math.abs(box.top + box.height / 2 - line);
        if (d < distance) {
          distance = d;
          nearest = index;
        }
      });
      setChapter(nearest);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [chapters]);

  const hasViews = views !== null;
  useLayoutEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const decide = () => setFalling(hasViews && !media.matches);
    decide();
    media.addEventListener("change", decide);
    return () => media.removeEventListener("change", decide);
  }, [hasViews]);

  // The fall (MOTION.md "The Falling Photograph"): scrolling picks the step, one rAF loop carries
  // the card there and sleeps when it has landed.
  useLayoutEffect(() => {
    const grid = gridRef.current;
    const card = cardRef.current;
    const moulds = mouldRefs.current.filter((node) => node !== null);
    if (!falling || !grid || !card || moulds.length < STEPS) return;

    let spots: { x: number; y: number; h: number }[] = [];
    const middles = () => {
      const top = grid.getBoundingClientRect().top;
      return spots.map((spot) => top + spot.y + spot.h / 2);
    };
    const measure = () => {
      const origin = grid.getBoundingClientRect();
      spots = moulds.map((node) => {
        const box = node.getBoundingClientRect();
        return { x: box.left - origin.left, y: box.top - origin.top, h: box.height };
      });
      card.style.width = `${moulds[0]!.offsetWidth}px`;
      card.style.height = `${moulds[0]!.offsetHeight}px`;
    };

    const sides = [...card.querySelectorAll<HTMLElement>("[data-view]")];
    let place = 0;
    let target = 0;
    let raf = 0;
    let last = 0;

    const draw = () => {
      const from = Math.min(Math.floor(place), STEPS - 1);
      const to = Math.min(from + 1, STEPS - 1);
      const pose = fallPose(place - from);
      const a = spots[from]!;
      const b = spots[to]!;
      const x = a.x + (b.x - a.x) * pose.slide;
      const y = a.y + (b.y - a.y) * pose.drop;
      card.style.transform =
        `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) perspective(70rem) ` +
        `translateZ(${(pose.depth * 7).toFixed(3)}rem) rotateX(${pose.pitch.toFixed(2)}deg) ` +
        `rotateZ(${(pose.roll * sign).toFixed(2)}deg) ` +
        `rotateY(${((from + pose.turn) * 180 * sign).toFixed(2)}deg)`;
      for (const node of sides) {
        const k = Number(node.dataset.view);
        node.dataset.on = String(k === from || k === from + 1);
      }
      moulds.forEach((node, k) => {
        // How close the card is, for the shadow it throws into the mould.
        const near = k === from ? 1 - pose.drop : k === to ? pose.drop : 0;
        node.style.setProperty("--near", near.toFixed(3));
        node.dataset.here = String(place === k);
      });
    };

    /** The step gives a little under the card. */
    const land = (k: number) => {
      const node = moulds[k]?.parentElement;
      if (!node) return;
      delete node.dataset.land;
      void node.offsetWidth;
      node.dataset.land = "true";
    };

    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const before = place;
      place = advance(place, target, dt);
      const step = Math.floor(before);
      if (place > before && before - step < LAND && place - step >= LAND) land(step + 1);
      draw();
      if (place === target) {
        raf = 0;
        last = 0;
        delete card.dataset.moving;
      } else raf = requestAnimationFrame(tick);
    };
    const read = () => {
      target = stepAt(middles(), window.innerHeight);
      setStep(target);
      if (target !== place && !raf) {
        card.dataset.moving = "true";
        raf = requestAnimationFrame(tick);
      }
    };
    const remeasure = () => {
      measure();
      read();
      if (!raf) draw();
    };

    measure();
    // A page opened further down starts with the card already there.
    place = stepAt(middles(), window.innerHeight);
    remeasure();

    if (place === 0) setPhase("enter");
    const settle = window.setTimeout(
      () => setPhase((now) => (now === "enter" ? undefined : now)),
      ENTRANCE_MS,
    );
    const observer = new ResizeObserver(remeasure);
    observer.observe(grid);
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", remeasure);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(settle);
      observer.disconnect();
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", remeasure);
    };
  }, [falling, sign]);

  // A mouse leans the resting card a little towards itself.
  const lean = (event: React.PointerEvent) => {
    const card = cardRef.current;
    if (!card || event.pointerType !== "mouse") return;
    const box = card.getBoundingClientRect();
    const part = (at: number, start: number, size: number) =>
      clamp(((at - start) / Math.max(1, size)) * 2 - 1, -1, 1).toFixed(3);
    card.style.setProperty("--tx", part(event.clientX, box.left, box.width));
    card.style.setProperty("--ty", part(event.clientY, box.top, box.height));
  };
  const straighten = () => {
    cardRef.current?.style.setProperty("--tx", "0");
    cardRef.current?.style.setProperty("--ty", "0");
  };

  // The bar with the price and add button shows while the panel's own button is off screen.
  useEffect(() => {
    const node = addRef.current;
    if (!node) return;
    const io = new IntersectionObserver(([entry]) => setBarVisible(!entry?.isIntersecting));
    io.observe(node);
    return () => io.disconnect();
  }, []);

  const scrollToLine = (node: Element | null | undefined, line: number) => {
    if (!node) return;
    const box = node.getBoundingClientRect();
    window.scrollTo({
      top: window.scrollY + box.top + box.height / 2 - window.innerHeight * line,
      behavior: falling ? "smooth" : "auto",
    });
  };
  const goToStep = (k: number) => scrollToLine(mouldRefs.current[k], 0.54);
  const goToChapter = (index: number) => {
    const own = stepOfChapter(index);
    // A step with several chapters is entered at the chapter, the others at the photograph.
    if (chapters.filter((_, i) => stepOfChapter(i) === own).length > 1)
      scrollToLine(chapterRefs.current[index], READING_LINE);
    else goToStep(own);
  };

  const openZoom = (view: number) => {
    const url = views?.[view]?.image.url;
    setZoomIndex(
      Math.max(
        0,
        photographs.findIndex((p) => p.url === url),
      ),
    );
    setZoomOpen(true);
  };

  const captionOf = (k: number) => {
    const view = views?.[k];
    if (!view?.crop || !view.caption) return null;
    return t(view.caption === "cloth" ? "cropCloth" : "cropDetail", {
      k: format.number(view.crop.k),
    });
  };
  const shownHex = product.colors.find((color) => color.id === colorId)?.hex;

  const chapterBody: Record<ChapterId, React.ReactNode> = {
    form: <p className="max-w-copy">{product.description}</p>,
    cloth: (
      <ul className="space-y-1">
        {product.materials.map((material) => (
          <li key={material}>{material}</li>
        ))}
      </ul>
    ),
    fit: (
      <div className="flex flex-col items-start gap-3">
        <p className="max-w-copy">{product.fit}</p>
        {sizeGuide && !oneSize ? (
          <SizeGuideDialog guide={sizeGuide} label={t("measurements")} />
        ) : null}
      </div>
    ),
    care: (
      <ul className="space-y-1">
        {product.careInstructions.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    ),
    delivery: <p className="max-w-copy">{deliveryBody}</p>,
  };

  const stepNode = (k: number) => {
    const view = views?.[k];
    const own = chapters
      .map((id, index) => ({ id, index }))
      .filter((c) => stepOfChapter(c.index) === k);
    const caption = captionOf(k);
    return (
      <div
        key={k}
        className="stairs-step"
        data-step={k}
        style={{ "--k": k } as React.CSSProperties}
      >
        {view ? (
          <figure className="stairs-stand">
            <div className="stairs-give">
              <div
                ref={(node) => {
                  mouldRefs.current[k] = node;
                }}
                className="stairs-mould"
              >
                <span aria-hidden="true" className="stairs-numeral">
                  {pad(k + 1)}
                </span>
                <div className="stairs-photo" aria-hidden={view.crop ? true : undefined}>
                  <div className="relative size-full overflow-hidden rounded-lg bg-panel">
                    <ViewPhoto view={view} priority={k === 0} />
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={t("zoomView", { n: format.number(k + 1) })}
                  onClick={() => openZoom(k)}
                  className="stairs-zoom"
                >
                  <ExpandIcon aria-hidden="true" strokeWidth={1.75} className="size-4" />
                </button>
              </div>
              <span aria-hidden="true" className="stairs-tread" />
            </div>
            <figcaption className="stairs-caption type-label tabular-nums">
              {t("view", { n: format.number(k + 1), total: format.number(STEPS) })}
              {caption ? (
                <>
                  <span aria-hidden="true"> · </span>
                  {caption}
                </>
              ) : null}
            </figcaption>
          </figure>
        ) : null}

        <div className="stairs-text">
          {k === 0 && views ? (
            <div className="stairs-lead">
              <ul className="stairs-strip" role="list">
                {views.map((item, n) => (
                  <li key={n}>
                    <button
                      type="button"
                      aria-label={t("showPhoto", { n: format.number(n + 1) })}
                      aria-pressed={n === step}
                      onClick={() => goToStep(n)}
                      className={cn(
                        "relative block aspect-4/5 w-11 overflow-hidden rounded-md border-2 bg-panel transition-colors",
                        n === step ? "border-foreground" : "border-surface hover:border-foreground",
                      )}
                    >
                      <ViewPhoto view={item} silent />
                    </button>
                  </li>
                ))}
              </ul>
              <p className="stairs-soft type-micro normal-case">{tMedia("sample")}</p>
              {falling ? <p className="stairs-hint type-micro normal-case">{t("hint")}</p> : null}
            </div>
          ) : null}
          {own.map(({ id, index }) => (
            <section
              key={id}
              ref={(node) => {
                chapterRefs.current[index] = node;
              }}
              aria-labelledby={`chapter-${id}`}
              className="stairs-chapter"
              data-active={index === chapter}
            >
              <h2 id={`chapter-${id}`} className="type-heading">
                {t(`chapters.${id}.title`)}
              </h2>
              <p className="mb-2 type-label">{t(`chapters.${id}.line`)}</p>
              {chapterBody[id]}
            </section>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div
      className="stairs"
      data-falling={falling}
      style={{ "--tone": shownHex ? toneCss(shownHex) : undefined } as React.CSSProperties}
    >
      <div ref={gridRef} className="stairs-grid" onPointerMove={lean} onPointerLeave={straighten}>
        {stepNode(0)}
        <div ref={panelRef} className="stairs-panel">
          <div className="flex flex-col gap-3">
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
            {product.subtitle ? <p className="text-muted-foreground">{product.subtitle}</p> : null}
            <Price price={price} compareAt={product.compareAtPrice} size="lg" />
            {badges.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {badges.map((badge) => (
                  <ProductBadgeLabel key={badge.kind} badge={badge} />
                ))}
              </div>
            ) : null}
          </div>

          <div ref={pickerRef} className="flex flex-col gap-3">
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

          <div ref={addRef} className="flex flex-col gap-3">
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

          <nav aria-label={t("chaptersLabel")} className="dossier-index">
            <span
              aria-hidden="true"
              className="dossier-progress"
              style={
                {
                  "--progress": chapters.length > 1 ? chapter / (chapters.length - 1) : 1,
                } as React.CSSProperties
              }
            />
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
        {Array.from({ length: STEPS - 1 }, (_, i) => stepNode(i + 1))}

        {views && falling ? <FallingPhoto views={views} cardRef={cardRef} phase={phase} /> : null}
      </div>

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
