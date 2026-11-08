"use client";

import { useFormatter, useTranslations } from "next-intl";
import { type FocusEvent, useRef } from "react";

import { FrameCorners } from "@/components/shared/frame-corners";
import { MediaImage } from "@/components/shared/media-image";
import { TechLabel } from "@/components/shared/tech-label";
import { usePreviewStore } from "@/features/products/store/preview-store";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { getLenis } from "@/lib/motion/scroll";
import type { Campaign } from "@/types/content";

const DESKTOP_MOTION = "(min-width: 64rem) and (prefers-reduced-motion: no-preference)";

/**
 * Film-strip lookbook (MOTION_SYSTEM.md §3). Desktop + motion: sticky stage, vertical scroll
 * scrubs the strip horizontally. Otherwise: native horizontal scroll-snap (no scroll-jacking).
 * RTL (audit D4): the strip overflows to the inline start (left), so it travels the other way.
 */
export function LookbookTrack({ campaign }: { campaign: Campaign }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const openPreview = usePreviewStore((state) => state.open);
  const t = useTranslations("Lookbook");
  const tMedia = useTranslations("Media");
  const format = useFormatter();
  const pad = (value: number) => format.number(value, { minimumIntegerDigits: 2 });
  const total = campaign.looks.length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(DESKTOP_MOTION, () => {
        const wrap = wrapper.current;
        const strip = track.current;
        if (!wrap || !strip) return;
        const distance = () => Math.max(0, strip.scrollWidth - window.innerWidth);
        // +1 in LTR (travel left), -1 in RTL (travel right).
        const sign = getComputedStyle(strip).direction === "rtl" ? -1 : 1;
        const setHeight = () => {
          wrap.style.height = `${distance() + window.innerHeight}px`;
        };
        setHeight();
        ScrollTrigger.addEventListener("refreshInit", setHeight);

        const scrollTrigger = {
          trigger: wrap,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
          invalidateOnRefresh: true,
        };
        gsap.to(strip, {
          x: () => -distance() * sign,
          ease: "none",
          scrollTrigger: {
            ...scrollTrigger,
            onUpdate: (self) => {
              if (!counter.current) return;
              const index = Math.min(
                total,
                Math.max(1, Math.round(self.progress * (total - 1)) + 1),
              );
              counter.current.textContent = pad(index);
            },
          },
        });
        if (ghost.current) {
          gsap.to(ghost.current, {
            x: () => -distance() * 0.35 * sign,
            ease: "none",
            scrollTrigger,
          });
        }

        return () => {
          ScrollTrigger.removeEventListener("refreshInit", setHeight);
          wrap.style.height = "";
        };
      });
    },
    { scope: wrapper },
  );

  // Keyboard users tabbing into an off-screen frame: scroll the page so the frame is in view.
  // (No tweens are created here, so it does not need GSAP's contextSafe.)
  const onFocus = (event: FocusEvent<HTMLOListElement>) => {
    if (!window.matchMedia(DESKTOP_MOTION).matches || !wrapper.current) return;
    const item = (event.target as HTMLElement).closest("li[data-frame]") as HTMLElement | null;
    if (!item) return;
    const strip = track.current;
    if (!strip) return;
    const max = Math.max(0, strip.scrollWidth - window.innerWidth);
    // Distance of the frame from the inline start of the strip (left in LTR, right in RTL).
    const fromStart =
      getComputedStyle(strip).direction === "rtl"
        ? strip.offsetWidth - (item.offsetLeft + item.offsetWidth)
        : item.offsetLeft;
    const offset = Math.min(max, Math.max(0, fromStart - window.innerWidth * 0.1));
    const top = wrapper.current.getBoundingClientRect().top + window.scrollY + offset;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(top, { immediate: true });
    else window.scrollTo({ top, behavior: "auto" });
  };

  return (
    <div ref={wrapper} className="relative">
      <div className="flex flex-col justify-center gap-10 overflow-hidden py-16 lg:sticky lg:top-0 lg:h-svh lg:py-0">
        <div
          ref={ghost}
          aria-hidden="true"
          className="pointer-events-none absolute start-[4vw] top-1/2 hidden -translate-y-1/2 font-display text-[32vw] leading-none font-semibold tracking-[-0.05em] whitespace-nowrap text-outline uppercase select-none lg:block"
        >
          {campaign.title} {campaign.title}
        </div>

        <div className="relative z-10 flex items-baseline justify-between gap-6 px-page">
          <TechLabel index="Ø5">{campaign.kicker}</TechLabel>
          <TechLabel tone="foreground" aria-hidden="true">
            {t("frame")} <span ref={counter}>{pad(1)}</span> / {pad(total)}
          </TechLabel>
        </div>

        <ol
          ref={track}
          onFocus={onFocus}
          className="relative z-10 flex snap-x snap-mandatory [scrollbar-width:thin] gap-[var(--nv-gutter)] overflow-x-auto px-page pb-4 lg:snap-none lg:overflow-visible lg:pb-0"
          aria-label={t("looksLabel", { title: campaign.title, count: total })}
        >
          <li className="flex w-[78vw] shrink-0 snap-start flex-col justify-end gap-6 sm:w-[48vw] lg:w-[30vw]">
            <h2 id="lookbook-title" className="type-display-xl">
              {campaign.title}
            </h2>
            <p className="max-w-statement type-editorial text-muted-foreground">
              {campaign.statement}
            </p>
            <TechLabel tone="subtle" className="hidden lg:inline-flex">
              {t("scrollHint")}
            </TechLabel>
          </li>

          {campaign.looks.map((look) => (
            <li
              key={look.id}
              data-frame
              className="w-[78vw] shrink-0 snap-start sm:w-[48vw] lg:w-[min(30vw,58svh)]"
            >
              <figure className="flex flex-col gap-4">
                <div className="group/frame relative aspect-[3/4] overflow-hidden bg-surface">
                  <MediaImage
                    image={look.media}
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 48vw, 78vw"
                    showConceptLabel={false}
                  />
                  <FrameCorners className="m-3" />
                  <span aria-hidden="true" className="absolute start-4 top-4 z-10 type-label">
                    {pad(look.index)} / {pad(total)}
                  </span>
                  {look.media.isConcept ? (
                    <span className="absolute end-4 top-4 z-10 type-micro text-muted-foreground">
                      {tMedia("concept")}
                    </span>
                  ) : null}
                </div>
                <figcaption className="flex flex-col gap-2">
                  <p className="type-product">
                    <span className="sr-only">{t("lookLabel", { index: look.index })}</span>
                    {look.title}
                  </p>
                  <p className="text-muted-foreground">{look.caption}</p>
                  <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                    {look.products.map((product) => (
                      <li key={product.slug}>
                        <button
                          type="button"
                          onClick={() => openPreview(product.slug)}
                          className="inline-flex h-11 items-center gap-2 type-label text-foreground transition-colors hover:text-accent"
                        >
                          <span aria-hidden="true" dir="ltr" className="text-subtle-foreground">
                            {product.code}
                          </span>
                          {product.name} <span aria-hidden="true">+</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </figcaption>
              </figure>
            </li>
          ))}

          <li
            data-frame
            className="w-[86vw] shrink-0 snap-start sm:w-[70vw] lg:w-[min(56vw,100svh)]"
          >
            <FilmSlot campaign={campaign} />
          </li>
        </ol>
      </div>
    </div>
  );
}

function FilmSlot({ campaign }: { campaign: Campaign }) {
  const { film } = campaign;
  const t = useTranslations("Lookbook");
  const tMedia = useTranslations("Media");
  return (
    <figure className="flex flex-col gap-4">
      <div className="group/frame relative aspect-video overflow-hidden bg-surface">
        {film.src ? (
          <video
            src={film.src}
            poster={film.poster.url}
            controls
            muted
            playsInline
            preload="none"
            className="size-full object-cover"
          />
        ) : (
          <MediaImage
            image={film.poster}
            sizes="(min-width: 1024px) 56vw, 86vw"
            showConceptLabel={false}
          />
        )}
        <FrameCorners className="m-4" />
        <span className="absolute start-5 top-5 z-10 inline-flex items-center gap-2 type-label">
          <span aria-hidden="true" className="size-1.5 bg-accent" /> {t("film")}
        </span>
        <span className="absolute end-5 top-5 z-10 type-micro text-muted-foreground">
          {tMedia("concept")}
        </span>
      </div>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-3">
        <span className="type-product">{film.title}</span>
        <TechLabel>
          {film.durationLabel} <span aria-hidden="true">—</span>{" "}
          {film.src ? t("play") : t("inProduction")}
        </TechLabel>
      </figcaption>
    </figure>
  );
}
