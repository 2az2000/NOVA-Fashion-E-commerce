"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";

import { damp } from "@/lib/math";

import {
  ARRIVAL_MS,
  ARRIVAL_THRESHOLD,
  PHOTO_WAIT_MS,
  restingTilt,
  type TiltTarget,
  tiltSettled,
  tiltTarget,
  visibleFraction,
} from "../lib/edit-motion";

/**
 * The thin client layer of The Edit (MOTION.md "The Edit"). The section itself is a server
 * component and complete without this: this wrapper only adds two quiet effects.
 *
 * 1. Arrival: when the photograph is first seen it settles in, then the cards rise in one by one.
 *    CSS does the work; this sets `data-flow` (`fold` before paint, `opening` when seen, removed when
 *    done) and `data-ready` at the end. Reduced motion, a missing IntersectionObserver, or a section
 *    that is already on screen at hydration skip it and reveal everything immediately.
 * 2. Tilt: the photograph leans up to a few degrees toward a mouse pointer, with a soft light that
 *    follows it. A rAF loop runs only while something is still easing and sleeps at rest. Touch and
 *    pen never tilt.
 */
export function EditMotion({ className, children }: { className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const rootEl = root.current;
    const plate = rootEl?.querySelector<HTMLElement>("[data-edit-plate]");
    const tilt = rootEl?.querySelector<HTMLElement>("[data-edit-tilt]");
    if (!rootEl || !plate || !tilt) {
      if (rootEl) rootEl.dataset.ready = "true";
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let io: IntersectionObserver | undefined;
    let openTimer = 0;
    let raf = 0;
    const cleanups: (() => void)[] = [];

    // Arrival ---------------------------------------------------------------------------------
    const finish = () => {
      delete rootEl.dataset.flow;
      rootEl.dataset.ready = "true";
    };
    const begin = () => {
      rootEl.dataset.flow = "opening";
      openTimer = window.setTimeout(finish, ARRIVAL_MS);
    };
    // The photograph is lazy-loaded: let it arrive first so the settle never shows a blank panel.
    const open = () => {
      io?.disconnect();
      const photo = plate.querySelector("img");
      if (!photo || photo.complete) return begin();
      const go = () => {
        photo.removeEventListener("load", go);
        photo.removeEventListener("error", go);
        window.clearTimeout(waitTimer);
        begin();
      };
      const waitTimer = window.setTimeout(go, PHOTO_WAIT_MS);
      photo.addEventListener("load", go);
      photo.addEventListener("error", go);
      cleanups.push(() => {
        photo.removeEventListener("load", go);
        photo.removeEventListener("error", go);
        window.clearTimeout(waitTimer);
      });
    };
    if (
      reduce ||
      visibleFraction(plate.getBoundingClientRect(), window.innerHeight) >= ARRIVAL_THRESHOLD
    ) {
      // Nothing to wait for: a section already in view just stays as it is.
      finish();
    } else if (typeof IntersectionObserver === "undefined") {
      finish();
    } else {
      try {
        rootEl.dataset.flow = "fold";
        io = new IntersectionObserver(
          ([entry]) => {
            if (entry?.isIntersecting) open();
          },
          { threshold: ARRIVAL_THRESHOLD },
        );
        io.observe(plate);
      } catch {
        finish();
      }
    }

    // Tilt ------------------------------------------------------------------------------------
    if (!reduce) {
      const current: TiltTarget = { ...restingTilt };
      let target: TiltTarget = restingTilt;
      let last = 0;

      const render = () => {
        tilt.style.setProperty("--tx", current.x.toFixed(3));
        tilt.style.setProperty("--ty", current.y.toFixed(3));
        tilt.style.setProperty("--lx", current.lx.toFixed(1));
        tilt.style.setProperty("--ly", current.ly.toFixed(1));
        tilt.style.setProperty("--lit", current.lit.toFixed(3));
      };
      const frame = (now: number) => {
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        current.x = damp(current.x, target.x, 5, dt);
        current.y = damp(current.y, target.y, 5, dt);
        current.lx = damp(current.lx, target.lx, 9, dt);
        current.ly = damp(current.ly, target.ly, 9, dt);
        current.lit = damp(current.lit, target.lit, 4, dt);
        if (tiltSettled(current, target)) {
          Object.assign(current, target);
          render();
          raf = 0;
          return;
        }
        render();
        raf = requestAnimationFrame(frame);
      };
      const wake = () => {
        if (raf) return;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      };
      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        target = tiltTarget(plate.getBoundingClientRect(), event.clientX, event.clientY);
        wake();
      };
      const onLeave = () => {
        target = { ...restingTilt, lx: current.lx, ly: current.ly };
        wake();
      };
      plate.addEventListener("pointermove", onMove);
      plate.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        plate.removeEventListener("pointermove", onMove);
        plate.removeEventListener("pointerleave", onLeave);
        cancelAnimationFrame(raf);
        for (const name of ["--tx", "--ty", "--lx", "--ly", "--lit"])
          tilt.style.removeProperty(name);
      });
    }

    return () => {
      io?.disconnect();
      window.clearTimeout(openTimer);
      for (const cleanup of cleanups) cleanup();
      delete rootEl.dataset.flow;
      delete rootEl.dataset.ready;
    };
  }, []);

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
