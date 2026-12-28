"use client";

import { useEffect, useRef, useState } from "react";
import type * as React from "react";

const LETTERS = ["N", "Ø", "V", "A"] as const;
/** Copies of the glyph one behind the other: together they are the thickness of the block. */
const LAYERS = 20;
/** A letter looks this many of its own widths away before it has turned all the way. */
const REACH = 1.6;

const clamp = (value: number) => Math.max(-1, Math.min(1, value));

/**
 * The footer's wordmark as four thick letters standing on the floor (D-057). They get up one by one
 * when the footer comes into view and turn towards the mouse. All movement is CSS (footer.css); this
 * component says whether they stand and where the mouse is. Decorative: the name is in the copyright
 * line. The server's markup has them standing.
 */
export function StandingLetters() {
  const stage = useRef<HTMLDivElement>(null);
  const [lying, setLying] = useState(false);

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    // They lie down again only when nobody can see it.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.intersectionRatio >= 0.35) setLying(false);
        else if (!entry.isIntersecting) setLying(true);
      },
      { threshold: [0, 0.35] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const node = stage.current;
    const footer = node?.closest("footer");
    if (!node || !footer) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = [...node.querySelectorAll<HTMLElement>(".fl-letter")];

    // Values go straight to CSS variables; the transition in footer.css does the smoothing.
    const look = (event: PointerEvent) => {
      const box = node.getBoundingClientRect();
      const width = box.width / LETTERS.length;
      const middle = box.top + box.height / 2;
      letters.forEach((letter, index) => {
        const dx = (event.clientX - (box.left + width * (index + 0.5))) / width;
        const dy = (event.clientY - middle) / box.height;
        const near = Math.max(0, 1 - Math.hypot(dx, dy * 1.5));
        letter.style.setProperty("--look-x", clamp(dx / REACH).toFixed(3));
        letter.style.setProperty("--look-y", clamp(dy).toFixed(3));
        letter.style.setProperty("--near", near.toFixed(3));
      });
      node.dataset.looking = "";
    };
    const rest = () => {
      delete node.dataset.looking;
      for (const letter of letters)
        for (const name of ["--look-x", "--look-y", "--near"]) letter.style.removeProperty(name);
    };
    footer.addEventListener("pointermove", look, { passive: true });
    footer.addEventListener("pointerleave", rest);
    footer.addEventListener("pointercancel", rest);
    return () => {
      footer.removeEventListener("pointermove", look);
      footer.removeEventListener("pointerleave", rest);
      footer.removeEventListener("pointercancel", rest);
    };
  }, []);

  return (
    <div
      ref={stage}
      aria-hidden="true"
      dir="ltr"
      lang="en"
      className="fl-stage"
      data-lying={lying ? "" : undefined}
    >
      {LETTERS.map((glyph, index) => (
        <span
          key={glyph}
          className="fl-place"
          style={{ "--n": index, "--layers": LAYERS } as React.CSSProperties}
        >
          <span className="fl-shadow">{glyph}</span>
          <span className="fl-letter">
            {Array.from({ length: LAYERS }, (_, layer) => (
              <span
                key={layer}
                className="fl-layer"
                style={{ "--i": layer } as React.CSSProperties}
                data-front={layer === LAYERS - 1 ? "" : undefined}
              >
                {glyph}
              </span>
            ))}
          </span>
        </span>
      ))}
    </div>
  );
}
