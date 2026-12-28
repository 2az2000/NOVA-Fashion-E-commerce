"use client";

import type * as React from "react";

import { MediaImage } from "@/components/shared/media-image";

import type { Crop, DossierView } from "../lib/dossier";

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

/** Layers of paper between the two sides: they give the card an edge while it turns. */
const EDGE_LAYERS = 5;

/**
 * The card that falls: a thick two-sided print. Even steps show its front, odd steps its back; the
 * parent writes its transform and marks the two views in use with `data-on`. It only repeats the
 * photographs that lie described in their places, so it is hidden from assistive technology.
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
    <div ref={cardRef} aria-hidden="true" className="fall-card">
      <div className="fall-lean">
        <div className="fall-body" data-phase={phase}>
          {Array.from({ length: EDGE_LAYERS }, (_, i) => (
            <span
              key={i}
              className="fall-edge"
              style={{ "--i": i - (EDGE_LAYERS - 1) / 2 } as React.CSSProperties}
            />
          ))}
          {[0, 1].map((side) => (
            <div key={side} className="fall-side" data-side={side}>
              <span className="fall-shadow" />
              <div className="relative size-full overflow-hidden rounded-lg bg-panel">
                {views.map((view, k) =>
                  k % 2 === side ? (
                    <span key={k} className="fall-view" data-view={k} data-on={k < 2}>
                      <ViewPhoto view={view} priority={k === 0} silent />
                    </span>
                  ) : null,
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
