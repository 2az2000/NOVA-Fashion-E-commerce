"use client";

import { ChevronLeftIcon, ChevronRightIcon, ExpandIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { type PointerEvent, useRef, useState } from "react";

import { FrameCorners } from "@/components/shared/frame-corners";
import { MediaImage } from "@/components/shared/media-image";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { ProductImage } from "@/types/catalog";

const MAIN_SIZES = "(min-width: 1024px) 50vw, 100vw";

/**
 * Product gallery (DESIGN.md §9). Desktop: vertical thumbnails + main image with 2× pointer zoom.
 * Mobile: swipe strip with counter. Everywhere: an explicit zoom button opens a full-screen
 * dialog, so zoom has a keyboard and touch equivalent. Parent keys it by colour.
 */
export function ProductGallery({
  images,
  tint,
  productName,
}: {
  images: ProductImage[];
  tint?: string;
  productName: string;
}) {
  const t = useTranslations("ProductPage");
  const tMedia = useTranslations("Media");
  const format = useFormatter();
  const [index, setIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const image = images[index] ?? images[0];
  if (!image) return null;

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || !stage.current) return;
    const rect = stage.current.getBoundingClientRect();
    stage.current.style.setProperty("--zx", `${((event.clientX - rect.left) / rect.width) * 100}%`);
    stage.current.style.setProperty("--zy", `${((event.clientY - rect.top) / rect.height) * 100}%`);
  };
  const go = (delta: number) => setIndex((index + delta + images.length) % images.length);
  const counter = t("imageCounter", {
    current: format.number(index + 1),
    total: format.number(images.length),
  });

  return (
    <section aria-label={t("gallery")}>
      {/* Mobile / tablet: swipe strip */}
      <div className="lg:hidden">
        <ul
          className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto"
          role="list"
          onScroll={(event) => {
            const el = event.currentTarget;
            setIndex(Math.round(Math.abs(el.scrollLeft) / el.clientWidth));
          }}
        >
          {images.map((item, i) => (
            <li key={item.id} className="relative aspect-[4/5] w-full shrink-0 snap-start bg-panel">
              <MediaImage image={item} tint={tint} sizes="100vw" priority={i === 0} quality={90} />
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between pt-3">
          <span className="type-label text-muted-foreground tabular-nums">{counter}</span>
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            className="inline-flex h-11 items-center gap-2 type-label"
          >
            <ExpandIcon aria-hidden="true" strokeWidth={1.5} className="size-4" />
            {t("zoom")}
          </button>
        </div>
      </div>

      {/* Desktop: thumbnails + stage */}
      <div className="hidden gap-3 lg:flex">
        <ul className="flex w-20 shrink-0 flex-col gap-2" role="list">
          {images.map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={i === index}
                aria-label={t("showImage", { view: tMedia(`views.${item.type}`) })}
                onClick={() => setIndex(i)}
                className={cn(
                  "relative block aspect-[4/5] w-full overflow-hidden border bg-panel transition-colors",
                  i === index ? "border-accent" : "border-border hover:border-foreground",
                )}
              >
                <span aria-hidden="true" className="absolute inset-0">
                  <MediaImage image={item} tint={tint} sizes="80px" compact />
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div
          ref={stage}
          onPointerMove={onPointerMove}
          onClick={() => setZoomOpen(true)}
          className="group/frame relative aspect-[4/5] flex-1 cursor-zoom-in overflow-hidden bg-panel"
        >
          <div className="absolute inset-0 [transform-origin:var(--zx,50%)_var(--zy,50%)] transition-transform duration-300 ease-out-soft group-hover/frame:scale-200 motion-reduce:transition-none">
            <MediaImage image={image} tint={tint} sizes={MAIN_SIZES} priority quality={90} />
          </div>
          <FrameCorners className="m-4" />
          <button
            type="button"
            aria-label={t("zoom")}
            onClick={(event) => {
              event.stopPropagation();
              setZoomOpen(true);
            }}
            className="absolute end-3 top-3 z-10 inline-flex size-11 items-center justify-center bg-background/60 transition-colors hover:text-accent"
          >
            <ExpandIcon aria-hidden="true" strokeWidth={1.5} className="size-4" />
          </button>
        </div>
      </div>

      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="h-[92svh] max-w-[min(92vw,70svh)]" closeLabel={t("closeZoom")}>
          <DialogTitle className="sr-only">{t("zoomTitle", { name: productName })}</DialogTitle>
          <div className="relative size-full">
            <MediaImage image={image} tint={tint} sizes="92vw" quality={90} />
            {images.length > 1 ? (
              <div className="absolute inset-x-0 bottom-9 flex items-center justify-center gap-3">
                <button
                  type="button"
                  aria-label={t("previousImage")}
                  onClick={() => go(-1)}
                  className="inline-flex size-11 items-center justify-center bg-background/70"
                >
                  <ChevronLeftIcon
                    aria-hidden="true"
                    strokeWidth={1.5}
                    className="size-5 rtl:-scale-x-100"
                  />
                </button>
                <span className="type-label tabular-nums">{counter}</span>
                <button
                  type="button"
                  aria-label={t("nextImage")}
                  onClick={() => go(1)}
                  className="inline-flex size-11 items-center justify-center bg-background/70"
                >
                  <ChevronRightIcon
                    aria-hidden="true"
                    strokeWidth={1.5}
                    className="size-5 rtl:-scale-x-100"
                  />
                </button>
              </div>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
