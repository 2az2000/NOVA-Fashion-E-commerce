import { motion } from "@/config/motion";
import { gsap } from "@/lib/motion/gsap";

import { heroSignals } from "./hero-signals";

export interface IntroTargets {
  header: Element[];
  readouts: Element[];
  title: Element | null;
  titleLines: Element[];
  lockup: Element[];
  hotspot: Element | null;
  poster: Element | null;
  skip: Element | null;
}

const { duration: d, ease, stagger } = motion;

/**
 * "Calibration" — the 6s hero storyboard (docs/MOTION_SYSTEM.md §1). Light before matter,
 * matter before type. DOM via autoAlpha/transforms; 3D only through `heroSignals` numbers.
 * Built paused; the caller plays it once the scene is ready.
 */
export function buildIntroTimeline(t: IntroTargets): gsap.core.Timeline {
  const tl = gsap.timeline({ paused: true });
  const s = heroSignals;

  // Phase 1 — Scene awakening
  tl.addLabel("awaken", 0.2)
    .to(s, { light: 0.35, duration: 1.2, ease: ease.inOut }, "awaken")
    .to(s, { particles: 1, duration: d.cinematic, ease: ease.out }, "awaken+=0.2")
    .to(s, { architecture: 1, duration: 1.4, ease: ease.out }, "awaken+=0.3")
    .fromTo(
      t.poster,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: d.cinematic, ease: ease.inOut },
      "awaken",
    )
    .fromTo(
      t.header,
      { autoAlpha: 0, y: -8 },
      { autoAlpha: 1, y: 0, duration: d.base, ease: ease.outSoft, stagger: stagger.line },
      "awaken+=0.4",
    )
    .fromTo(
      t.readouts,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: d.fast, stagger: 0.06 },
      "awaken+=0.8",
    );

  // Phase 2 — Portal formation (+ camera dolly)
  tl.addLabel("portal", 1.2)
    .to(s, { portal: 1, duration: 1.4, ease: ease.out }, "portal")
    .to(s, { camera: 0.7, duration: 2.6, ease: ease.inOut }, "portal-=0.2");

  // Phase 3 — Garment reveal through rim light
  tl.addLabel("garment", 2.3)
    .to(s, { garment: 1, duration: d.cinematic, ease: ease.out }, "garment")
    .to(s, { rim: 1, duration: 1.2, ease: ease.inOut }, "garment+=0.3")
    .fromTo(t.hotspot, { autoAlpha: 0 }, { autoAlpha: 1, duration: d.base }, "garment+=1.1");

  // Phase 4 — Digital scan + headline
  tl.addLabel("scan", 3.7)
    .to(s, { scan: 1, duration: 1.2, ease: ease.scan }, "scan")
    .to(s, { wire: 1, duration: 0.3, ease: "none" }, "scan")
    .to(s, { wire: 0, duration: 0.9, ease: ease.outSoft }, "scan+=0.3")
    .set(t.title, { autoAlpha: 1 }, "scan+=0.2")
    .fromTo(
      t.titleLines,
      { yPercent: 110 },
      { yPercent: 0, duration: 0.9, ease: ease.outSoft, stagger: stagger.line },
      "scan+=0.2",
    );

  // Phase 5 — Lockup → interactive idle
  tl.addLabel("lockup", 4.7)
    .fromTo(
      t.lockup,
      { autoAlpha: 0, y: 16 },
      { autoAlpha: 1, y: 0, duration: d.base, ease: ease.outSoft, stagger: stagger.line },
      "lockup",
    )
    .to(s, { light: 1, duration: 0.8, ease: ease.inOut }, "lockup")
    .to(s, { camera: 1, duration: d.slow, ease: ease.inOut }, "lockup")
    .to(s, { idle: 1, duration: d.slow, ease: "none" }, "lockup+=0.3")
    .to(t.skip, { autoAlpha: 0, duration: d.fast }, "lockup+=0.8");

  return tl;
}
