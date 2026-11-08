"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { ErrorBoundary } from "@/components/shared/error-boundary";
import { FrameCorners } from "@/components/shared/frame-corners";
import { getDirection } from "@/config/i18n";
import { motion, type IntroMode } from "@/config/motion";
import { type QualityTier, resolveQualityTier, stepDownTier } from "@/config/quality";
import { usePreviewStore } from "@/features/products/store/preview-store";
import { usePrefersReducedMotion } from "@/hooks/use-media-query";
import { browserStore, storageKeys } from "@/lib/browser-store";
import { readDeviceProfile } from "@/lib/device";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";
import type { GarmentModelId } from "@/types/commerce";

import { FINAL_STATE, HERO_READY_EVENT, heroSignals, resetHeroSignals } from "../lib/hero-signals";
import { readIntroMode } from "../lib/intro-mode";
import { buildIntroTimeline } from "../lib/intro-timeline";

// The 3D chunk (three + fiber + drei + scene) loads only after the capability check.
const HeroCanvas = dynamic(() => import("../scene/hero-canvas").then((m) => m.HeroCanvas), {
  ssr: false,
});

const TIERS: QualityTier[] = ["high", "medium", "low", "static"];
const isTier = (value: string | null): value is QualityTier => TIERS.includes(value as QualityTier);

export interface HeroStageProps {
  product: { slug: string; code: string; name: string; model: GarmentModelId; colorId: string };
  poster: ReactNode;
  children: ReactNode;
}

interface StageConfig {
  mode: IntroMode;
  tier: QualityTier;
  debug: boolean;
}

/**
 * Client controller of the hero: capability → tier, lazy canvas, intro timeline, scroll
 * push-in, pointer, hotspot, skip. Copy is server-rendered and passed as children.
 */
export function HeroStage({ product, poster, children }: HeroStageProps) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const hotspot = useRef<HTMLDivElement>(null);
  const loader = useRef<HTMLSpanElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);

  const [config, setConfig] = useState<StageConfig | null>(null);
  const [introDone, setIntroDone] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [active, setActive] = useState(true);
  const [canvasFailed, setCanvasFailed] = useState(false);
  // Runtime quality fallback lives apart from `config`: the intro timeline depends on `config`
  // and must never restart when PerformanceMonitor steps the tier down (it did on mobile).
  const [tierFallback, setTierFallback] = useState<QualityTier | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const openPreview = usePreviewStore((state) => state.open);
  const t = useTranslations("Hero");
  const format = useFormatter();
  const calibrating = (value: number) =>
    t("calibrating", { value: format.number(value, { minimumIntegerDigits: 2 }) });
  const mirrored = getDirection(useLocale()) === "rtl";

  // 1 — Resolve intro mode + quality tier once, client-side.
  useEffect(() => {
    window.__novaIntroStarted = true;
    const mode = readIntroMode();
    resetHeroSignals(mode === "static");
    heroSignals.frozen = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const params = new URLSearchParams(window.location.search);
    const forced = params.get("tier");
    // One-time, post-hydration read of client-only capabilities (WebGL, cores, media queries,
    // storage) that the server cannot know; runs once per mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setConfig({
      mode,
      tier: isTier(forced) ? forced : resolveQualityTier(readDeviceProfile()),
      debug: process.env.NODE_ENV !== "production" && params.get("debug") === "3d",
    });
  }, []);

  const tier = tierFallback ?? config?.tier ?? null;
  const renders3d = config !== null && tier !== null && tier !== "static" && !canvasFailed;

  // 2 — Intro timeline (MOTION_SYSTEM.md §1).
  useGSAP(
    () => {
      if (!config) return;
      const html = document.documentElement;
      const finish = () => {
        html.removeAttribute("data-intro");
        browserStore.set(storageKeys.intro, "seen");
        Object.assign(heroSignals, { scan: FINAL_STATE.scan, wire: 0, idle: 1 });
        if (loader.current)
          gsap.to(loader.current, { autoAlpha: 0, duration: motion.duration.fast });
        setIntroDone(true);
      };

      if (config.mode === "static") {
        Object.assign(heroSignals, FINAL_STATE);
        finish();
        return;
      }

      const q = gsap.utils.selector(stage);
      const tl = buildIntroTimeline({
        // The header lives outside this scope; GSAP selector text would be scoped to the stage.
        header: Array.from(document.querySelectorAll('[data-intro-el="header"]')),
        readouts: q('[data-intro-el="readout"]'),
        title: q('[data-intro-el="title"]')[0] ?? null,
        titleLines: q("[data-hero-line]"),
        lockup: q('[data-intro-el="lockup"]'),
        hotspot: q('[data-intro-el="hotspot"]')[0] ?? null,
        poster: q("[data-hero-poster]")[0] ?? null,
        skip: q("[data-skip-intro]")[0] ?? null,
      });
      tl.eventCallback("onComplete", finish);
      tl.timeScale(config.mode === "quick" ? motion.intro.quickTimeScale : 1);
      timeline.current = tl;

      const wait = !renders3d
        ? 0
        : config.mode === "full"
          ? motion.intro.sceneWaitFull
          : motion.intro.sceneWaitQuick;

      // Honest loader: shows elapsed wait, not fake asset progress.
      const progress = { value: 0 };
      const loaderTween =
        wait > 0 && loader.current
          ? gsap.to(progress, {
              value: 100,
              duration: wait,
              ease: "none",
              onUpdate: () => {
                if (loader.current)
                  loader.current.textContent = calibrating(Math.round(progress.value));
              },
            })
          : null;

      let started = false;
      const start = () => {
        if (started) return;
        started = true;
        loaderTween?.kill();
        gsap.to(loader.current, { autoAlpha: 0, duration: motion.duration.fast });
        // Skipped while waiting for the scene → the timeline is already complete; replaying it
        // would re-hide the headline and drop focus (audit D12).
        if (tl.progress() < 1) tl.play(0);
      };
      if (wait === 0 || heroSignals.ready) start();
      else {
        window.addEventListener(HERO_READY_EVENT, start, { once: true });
        gsap.delayedCall(wait, start);
      }

      return () => {
        window.removeEventListener(HERO_READY_EVENT, start);
        timeline.current = null;
      };
    },
    { dependencies: [config], scope: stage },
  );

  // 3 — Scroll push-in + copy fade + void overlay (MOTION_SYSTEM.md §2).
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let rendering = true;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            onUpdate: (self) => {
              heroSignals.scroll = self.progress;
              const shouldRender = self.progress < 0.985;
              if (shouldRender !== rendering) {
                rendering = shouldRender;
                setActive(shouldRender);
              }
            },
          },
        });
        tl.to(copy.current, { autoAlpha: 0, y: "-6vh", duration: 0.4 }, 0)
          .to(overlay.current, { autoAlpha: 1, duration: 0.45 }, 0.55)
          .set({}, {}, 1);
        return () => {
          heroSignals.scroll = 0;
        };
      });
      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", refresh, { once: true });
      return () => window.removeEventListener("load", refresh);
    },
    { scope: section },
  );

  // 4 — Pointer (fine pointers only; parallax is disabled for touch).
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (event: PointerEvent) => {
      heroSignals.pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      heroSignals.pointer.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // 5 — Skip intro (button + Esc).
  const skip = () => {
    timeline.current?.progress(1);
    document.getElementById("hero-title")?.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (introDone || !config || config.mode === "static") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        timeline.current?.progress(1);
        document.getElementById("hero-title")?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [introDone, config]);

  const inspect = () => openPreview(product.slug, product.colorId);
  const showSkip = config !== null && config.mode !== "static" && !introDone;

  return (
    <section
      ref={section}
      id="top"
      tabIndex={-1}
      aria-labelledby="hero-title"
      className="relative hero-track outline-none"
    >
      <div ref={stage} className="sticky top-0 h-svh overflow-hidden bg-background">
        <div data-hero-poster className="absolute inset-0">
          {poster}
        </div>

        {renders3d ? (
          <ErrorBoundary fallback={null} onError={() => setCanvasFailed(true)}>
            <HeroCanvas
              tier={tier}
              eventSource={stage}
              active={active}
              reducedMotion={reducedMotion}
              interactive={introDone}
              model={product.model}
              colorway="void"
              mirrored={mirrored}
              hotspotRef={hotspot}
              onHoverChange={setHovered}
              onSelect={inspect}
              onFallback={() => setTierFallback((current) => stepDownTier(current ?? config.tier))}
              debug={config.debug}
            />
          </ErrorBoundary>
        ) : null}

        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hero-scrim" />
        <p className="sr-only">{t("sceneDescription")}</p>

        <div ref={copy} className="relative z-10 h-full">
          {children}
        </div>

        <div
          ref={hotspot}
          data-intro-el="hotspot"
          // The 44px frame (not the whole button) is centred on the projected chest point.
          className="absolute top-[var(--hotspot-y,34%)] left-[var(--hotspot-x,50%)] z-10 w-max -translate-x-[1.375rem] -translate-y-1/2 lg:top-[var(--hotspot-y,42%)] lg:left-[var(--hotspot-x,64%)] rtl:lg:left-[var(--hotspot-x,36%)]"
        >
          <button
            type="button"
            onClick={inspect}
            data-active={hovered}
            className="group/hot flex items-center gap-1 text-foreground"
            aria-label={t("inspectLabel", { code: product.code, name: product.name })}
          >
            <span className="group/frame relative grid size-11 place-items-center">
              <FrameCorners tone="accent" />
              <span
                aria-hidden="true"
                className="size-1.5 bg-accent transition-transform duration-300 group-hover/hot:scale-150 group-data-[active=true]/hot:scale-150"
              />
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "grid overflow-hidden bg-background/70 type-label transition-[grid-template-columns,padding] duration-300 ease-out-soft",
                "grid-cols-[0fr] group-hover/hot:grid-cols-[1fr] group-hover/hot:px-3 group-focus-visible/hot:grid-cols-[1fr] group-focus-visible/hot:px-3",
                "group-data-[active=true]/hot:grid-cols-[1fr] group-data-[active=true]/hot:px-3",
                "max-lg:grid-cols-[1fr] max-lg:px-3",
              )}
            >
              <span className="min-w-0 py-2 whitespace-nowrap">
                <span dir="ltr">{product.code}</span>{" "}
                <span className="max-lg:hidden">— {product.name}</span>{" "}
                <span className="text-accent">{t("inspectShort")}</span>
              </span>
            </span>
          </button>
        </div>

        <div
          ref={overlay}
          aria-hidden="true"
          className="pointer-events-none invisible absolute inset-0 z-20 bg-background opacity-0"
        />

        {showSkip ? (
          <button
            type="button"
            data-skip-intro
            onClick={skip}
            className="absolute top-[calc(var(--nv-header-h)+1rem)] left-1/2 z-30 inline-flex h-11 -translate-x-1/2 items-center gap-3 border border-border-strong bg-background/60 px-4 type-label text-foreground transition-colors hover:border-foreground"
          >
            {t("skipIntro")} <kbd className="type-micro text-muted-foreground">Esc</kbd>
          </button>
        ) : null}

        <span
          ref={loader}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute top-1/2 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2 type-label text-muted-foreground",
            !showSkip && "hidden",
          )}
        />
      </div>
    </section>
  );
}
