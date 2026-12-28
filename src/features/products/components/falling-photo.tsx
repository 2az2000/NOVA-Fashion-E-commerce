"use client";

import type * as React from "react";

import { MediaImage } from "@/components/shared/media-image";

import type { Crop, DossierView } from "../lib/dossier";
import { STRIPS } from "../lib/print";

/** CSS that turns a photograph into an enlargement of one of its parts. */
export const cropStyle = (crop: Crop | undefined): React.CSSProperties | undefined =>
  crop ? { transform: `scale(${crop.k})`, transformOrigin: `${crop.x}% ${crop.y}%` } : undefined;

/** One view of the product, filling its parent. */
export function ViewPhoto({
  view,
  priority = false,
  silent = false,
}: {
  view: DossierView;
  priority?: boolean;
  /** A second copy of a photograph that is already described elsewhere. */
  silent?: boolean;
}) {
  return (
    <span className="absolute inset-0" style={cropStyle(view.crop)}>
      <MediaImage
        image={silent ? { ...view.image, alt: "" } : view.image}
        // An enlargement needs the pixels of a larger rendering.
        sizes={view.crop ? "(min-width: 64rem) 56rem, 160vw" : "(min-width: 64rem) 25rem, 70vw"}
        priority={priority}
        quality={90}
      />
    </span>
  );
}

/**
 * The print that falls: one sheet with a view on each side. Even steps show its front, odd steps its
 * back. The sheet is a row of narrow strips, each a window on the same whole sheet, so it can bend;
 * `use-falling-photo.ts` writes every transform. Under it lies its shadow, a flat thing of its own. It
 * only repeats the photographs that lie described in their places, so it is hidden from assistive
 * technology.
 */
export function FallingPhoto({
  views,
  cardRef,
  phase,
}: {
  views: readonly DossierView[];
  cardRef: React.Ref<HTMLDivElement>;
  /** `enter` once on arrival, `recolour` while it spins to another colour's photographs. */
  phase: "enter" | "recolour" | undefined;
}) {
  return (
    <>
      <div aria-hidden="true" className="fall-ground" data-fall-ground="">
        <span className="fall-shadow-near" />
        <span className="fall-shadow-far" />
      </div>
      <div ref={cardRef} aria-hidden="true" className="fall-card">
        <div className="fall-body" data-phase={phase}>
          {Array.from({ length: STRIPS }, (_, strip) => (
            <div key={strip} className="fall-strip" data-strip={strip}>
              {[0, 1].map((side) => (
                <div key={side} className="fall-side" data-side={side}>
                  <div className="fall-sheet">
                    <div className="relative size-full overflow-hidden rounded-lg bg-panel">
                      {views.map((view, k) =>
                        k % 2 === side ? (
                          <span key={k} className="fall-view" data-view={k} data-on={k < 2}>
                            <ViewPhoto view={view} priority={k === 0} silent />
                          </span>
                        ) : null,
                      )}
                    </div>
                    {/* Light at the strip's two edges; the gradients between them add up smoothly. */}
                    <span className="fall-light fall-shade" data-edge="start" />
                    <span className="fall-light fall-shade" data-edge="end" />
                    <span className="fall-light fall-shine" data-edge="start" />
                    <span className="fall-light fall-shine" data-edge="end" />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
