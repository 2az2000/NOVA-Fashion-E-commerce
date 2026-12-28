"use client";

import { type PointerEvent, type RefObject, useCallback, useLayoutEffect, useRef } from "react";

import { clamp } from "@/lib/math";

import { STEPS } from "../lib/dossier";
import {
  fallPose,
  follow,
  FOLLOW_RATE,
  HOME_RATE,
  mannerOf,
  placeAt,
  SETTLE_MS,
  settleOn,
} from "../lib/fall";
import { bendStrips, lightOn, pull, resting, spring, stripEdges } from "../lib/print";

/** rem towards the viewer at the top of a fall. */
const RISE = 7;
/** Steps per second above which the print is as bent, tipped and thrown as it gets. */
const FULL_SPEED = 3.2;

/** Writes a style only when it changes: most strips keep their light from frame to frame. */
function write(node: HTMLElement, property: "transform" | "opacity", value: string) {
  if (node.style[property] !== value) node.style[property] = value;
}

const px = (value: number) => `${value.toFixed(2)}px`;
const deg = (value: number) => `${value.toFixed(2)}deg`;

/**
 * Moves the falling print (MOTION.md "The Falling Photograph", D-054). Two layers of motion are added
 * together. The choreography (`fall.ts`) belongs to the scroll: where on the stairs, which way round.
 * The physics (`print.ts`) belongs to time: the paper bends against the air by its speed, tips, and
 * rocks to rest after it lands. One rAF loop writes transforms and opacities only, reads no layout,
 * and sleeps when everything lies still.
 */
export function useFallingPhoto({
  falling,
  sign,
  gridRef,
  cardRef,
  spotRefs,
  onStep,
  onStartAtTop,
}: {
  falling: boolean;
  /** -1 in RTL: mirrors every sideways motion. */
  sign: 1 | -1;
  gridRef: RefObject<HTMLDivElement | null>;
  cardRef: RefObject<HTMLDivElement | null>;
  spotRefs: RefObject<(HTMLDivElement | null)[]>;
  onStep: (step: number) => void;
  onStartAtTop: () => void;
}) {
  const tilt = useRef<((x: number, y: number) => void) | null>(null);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    const card = cardRef.current;
    const ground = grid?.querySelector<HTMLElement>("[data-fall-ground]");
    const spotNodes = (spotRefs.current ?? []).filter((node) => node !== null);
    if (!falling || !grid || !card || !ground || spotNodes.length < STEPS) return;

    const [near, far] = [...ground.children] as [HTMLElement, HTMLElement];
    const views = [...card.querySelectorAll<HTMLElement>("[data-view]")];
    const strips = [...card.querySelectorAll<HTMLElement>("[data-strip]")].map((node) => ({
      node,
      sides: [...node.querySelectorAll<HTMLElement>("[data-side]")].map((side) => ({
        shade: [...side.querySelectorAll<HTMLElement>(".fall-shade")],
        shine: [...side.querySelectorAll<HTMLElement>(".fall-shine")],
      })),
    }));

    // --- layout, measured only when it changes ---------------------------------------------------

    let spots: { x: number; y: number; h: number }[] = [];
    let width = 0;
    let rem = 16;
    /** The staircase's top on the page: scrolling then needs no layout to be read. */
    let pageTop = 0;
    const middles = () => {
      const top = pageTop - window.scrollY;
      return spots.map((spot) => top + spot.y + spot.h / 2);
    };
    const measure = () => {
      const origin = grid.getBoundingClientRect();
      pageTop = origin.top + window.scrollY;
      rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      spots = spotNodes.map((node) => {
        const box = node.getBoundingClientRect();
        return { x: box.left - origin.left, y: box.top - origin.top, h: box.height };
      });
      width = Math.round(spotNodes[0]!.offsetWidth);
      for (const node of [card, ground]) {
        node.style.width = `${width}px`;
        node.style.height = `${spotNodes[0]!.offsetHeight}px`;
      }
      card.style.setProperty("--sheet", String(width));
      const edges = stripEdges(width);
      strips.forEach(({ node }, i) => {
        node.style.setProperty("--at", String(edges[i]!));
        node.style.setProperty("--cut", String(edges[i + 1]! - edges[i]!));
      });
    };

    // --- state -----------------------------------------------------------------------------------

    const place = spring(FOLLOW_RATE, 1);
    let target = 0;
    /** The paper's own motion: curl, S-shape, tip, lean, hop, and the lean towards a mouse. */
    const bend = spring(15, 0.34);
    const wave = spring(19, 0.3);
    const tip = spring(11, 0.42);
    const rock = spring(10, 0.4);
    const hop = spring(17, 0.45);
    const leanX = spring(9, 0.75);
    const leanY = spring(9, 0.75);
    let mouseX = 0;
    let mouseY = 0;

    let raf = 0;
    let last = 0;
    let scrolled = window.scrollY;
    let direction = 1;
    let settling = 0;
    let shownFrom = -1;
    let shownOver = false;

    // --- drawing ---------------------------------------------------------------------------------

    /** Which views the two sides carry. Changes only at a step, or when a somersault begins. */
    const dress = (from: number, over: boolean) => {
      if (from === shownFrom && over === shownOver) return;
      shownFrom = from;
      shownOver = over;
      for (const node of views) {
        const k = Number(node.dataset.view);
        node.dataset.on = String(k === from || k === from + 1);
        // Head over heels the next view would arrive upside down: it is hung the other way up.
        node.dataset.over = String(over && k === from + 1);
      }
    };

    const draw = () => {
      const at = clamp(place.value, 0, STEPS - 1);
      const from = Math.min(Math.floor(at), STEPS - 1);
      const f = at - from;
      const manner = mannerOf(from);
      const pose = fallPose(f, manner);
      const a = spots[from]!;
      const b = spots[Math.min(from + 1, STEPS - 1)]!;

      const x = a.x + (b.x - a.x) * pose.slide + pose.sway * width * sign;
      const y = a.y + (b.y - a.y) * pose.drop;
      const height = Math.max(0, pose.depth + hop.value);
      const turnY = pose.turnY * sign;
      const turnX = pose.turnX + tip.value - leanY.value;
      const roll = pose.roll * sign + rock.value;
      const yaw = turnY + leanX.value;

      card.style.transform =
        `translate(${px(x)}, ${px(y)}) perspective(70rem) translateZ(${px(height * RISE * rem)}) ` +
        `rotateZ(${deg(roll)}) rotateX(${deg(turnX)}) rotateY(${deg(yaw)}) rotateY(${from * 180}deg)`;

      // The bend belongs to the sheet, so it reads the other way when the back is in front.
      const flipped = from % 2 === 0 ? 1 : -1;
      const curl = (pose.bend + bend.value) * flipped;
      const curve = bendStrips(width, curl, (pose.wave * sign + wave.value) * flipped);
      strips.forEach(({ node, sides }, i) => {
        const strip = curve[i]!;
        write(
          node,
          "transform",
          `translate3d(${px(strip.x)}, 0, ${px(strip.z)}) rotateY(${deg(strip.angle)})`,
        );
        // Only the side that is seen is lit; the other one catches up when it comes round.
        const around = yaw + from * 180;
        const facing =
          Math.cos(((around + strip.angle) * Math.PI) / 180) * Math.cos((turnX * Math.PI) / 180);
        const side = sides[facing >= 0 ? 0 : 1]!;
        [strip.start, strip.end].forEach((angle, edge) => {
          const { shade, shine } = lightOn(around + angle, turnX);
          write(side.shade[edge]!, "opacity", String(Number(shade.toFixed(3))));
          write(side.shine[edge]!, "opacity", String(Number(shine.toFixed(3))));
        });
      });

      // The shadow falls away from the light, spreads with height and narrows as the print turns.
      const air = clamp(height, 0, 1);
      const narrow = (turn: number) => 0.3 + 0.7 * Math.abs(Math.cos((turn * Math.PI) / 180));
      write(near, "opacity", String(Number((0.42 * (1 - air)).toFixed(3))));
      write(far, "opacity", String(Number((0.3 * air).toFixed(3))));
      ground.style.transform =
        `translate(${px(x + height * 2.6 * rem)}, ${px(y + height * 4.2 * rem)}) ` +
        `rotate(${deg(roll)}) scale(${narrow(yaw).toFixed(3)}, ${narrow(turnX).toFixed(3)})`;

      dress(from, manner === "somersault" && f > 0);
    };

    const markPlaces = () => {
      spotNodes.forEach((node, k) => {
        const here = String(place.value === k);
        if (node.dataset.here !== here) node.dataset.here = here;
      });
    };

    // --- the loop --------------------------------------------------------------------------------

    /** The print meets its step: the speed it arrives with goes into the paper. */
    const land = (speed: number) => {
      const force = clamp(Math.abs(speed) / FULL_SPEED, 0, 1);
      const way = Math.sign(speed) || 1;
      hop.speed += 3.4 * force;
      bend.speed -= 420 * force;
      wave.speed += 150 * force * way * sign;
      tip.speed += 95 * force * way;
      rock.speed -= 55 * force * way * sign;
    };

    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;

      const before = place.value;
      pull(place, target, dt);
      // Reaching the step it was sent to is a landing, not something to swing past.
      const reached =
        (before - target) * (place.value - target) <= 0 || Math.abs(place.value - target) < 0.004;
      if (Number.isInteger(target) && before !== target && reached) {
        land(place.speed);
        place.value = target;
        place.speed = 0;
      }

      // Air resistance: the faster it goes, the more it curls and trails.
      const speed = clamp(place.speed / FULL_SPEED, -1, 1);
      pull(bend, 30 * Math.abs(speed), dt);
      pull(wave, 12 * speed * sign, dt);
      pull(tip, -11 * speed, dt);
      pull(rock, 6 * speed * sign, dt);
      pull(hop, 0, dt);
      pull(leanX, mouseX, dt);
      pull(leanY, mouseY, dt);

      const still =
        place.value === target &&
        resting(bend, 0, 0.06) &&
        resting(wave, 0, 0.06) &&
        resting(tip, 0, 0.04) &&
        resting(rock, 0, 0.04) &&
        resting(hop, 0, 0.002) &&
        resting(leanX, mouseX, 0.03) &&
        resting(leanY, mouseY, 0.03);
      if (still) {
        for (const s of [bend, wave, tip, rock, hop]) {
          s.value = 0;
          s.speed = 0;
        }
        leanX.value = mouseX;
        leanY.value = mouseY;
      }
      draw();
      markPlaces();
      if (still) {
        raf = 0;
        last = 0;
        delete card.dataset.moving;
        delete ground.dataset.moving;
      } else raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (raf) return;
      card.dataset.moving = "true";
      ground.dataset.moving = "true";
      raf = requestAnimationFrame(tick);
    };

    // --- the scroll ------------------------------------------------------------------------------

    const go = (next: number, rate: number) => {
      target = next;
      place.rate = rate;
      onStep(Math.round(target));
      if (target !== place.value) wake();
    };
    const read = () => {
      const moved = window.scrollY - scrolled;
      scrolled = window.scrollY;
      if (moved !== 0) {
        direction = moved;
        go(follow(target, placeAt(middles(), window.innerHeight), direction), FOLLOW_RATE);
      }
      window.clearTimeout(settling);
      settling = window.setTimeout(() => {
        // Already resting on a step: the last of the way keeps its pace.
        if (!Number.isInteger(target)) go(settleOn(target, direction), HOME_RATE);
      }, SETTLE_MS);
    };
    const remeasure = () => {
      measure();
      go(Math.round(placeAt(middles(), window.innerHeight)), HOME_RATE);
      if (!raf) draw();
    };

    // The later views are unpacked ahead of time, not in the middle of a fall.
    for (const photo of card.querySelectorAll("img")) {
      photo.loading = "eager";
      photo.decode().catch(() => undefined);
    }

    measure();
    // A page opened further down starts with the print already there.
    target = Math.round(placeAt(middles(), window.innerHeight));
    place.value = target;
    onStep(target);
    draw();
    markPlaces();
    if (target === 0) onStartAtTop();

    tilt.current = (x, y) => {
      mouseX = x * 5;
      mouseY = y * 3;
      wake();
    };

    const observer = new ResizeObserver(remeasure);
    observer.observe(grid);
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", remeasure);
    return () => {
      tilt.current = null;
      cancelAnimationFrame(raf);
      window.clearTimeout(settling);
      observer.disconnect();
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", remeasure);
    };
  }, [falling, sign, gridRef, cardRef, spotRefs, onStep, onStartAtTop]);

  /** A mouse leans the print a little towards itself. */
  const lean = useCallback(
    (event: PointerEvent) => {
      const card = cardRef.current;
      if (!card || event.pointerType !== "mouse") return;
      const box = card.getBoundingClientRect();
      const part = (at: number, start: number, size: number) =>
        clamp(((at - start) / Math.max(1, size)) * 2 - 1, -1, 1);
      tilt.current?.(
        part(event.clientX, box.left, box.width),
        part(event.clientY, box.top, box.height),
      );
    },
    [cardRef],
  );
  const straighten = useCallback(() => tilt.current?.(0, 0), []);

  return { lean, straighten };
}
