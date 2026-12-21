"use client";

import { useTranslations } from "next-intl";
import type * as React from "react";

import { MediaImage } from "@/components/shared/media-image";

import type { Crop, DossierFace } from "../lib/dossier";

/** CSS that turns a photograph into an enlargement of one of its parts. */
export const cropStyle = (crop: Crop | undefined): React.CSSProperties | undefined =>
  crop ? { transform: `scale(${crop.k})`, transformOrigin: `${crop.x}% ${crop.y}%` } : undefined;

/**
 * The plate: three of the product's photographs on the sides of a prism standing on a measured
 * ring. Purely presentational: the parent drives `--angle`, `--tx` and `--ty` on `rigRef` and owns
 * the gestures. Enlarged faces repeat a photograph, so only one copy of it is announced.
 */
export function DossierStage({
  faces,
  rigRef,
  label,
  flow,
  phase,
  ...handlers
}: {
  faces: readonly DossierFace[];
  rigRef: React.Ref<HTMLDivElement>;
  label: string;
  /** Entrance state: `fold` before, `opening` while it settles. */
  flow: "fold" | "opening" | undefined;
  /** Colour switch: `out` while the plate turns away to change its photographs. */
  phase: "out" | undefined;
} & Pick<
  React.ComponentProps<"div">,
  | "onKeyDown"
  | "onPointerDown"
  | "onPointerMove"
  | "onPointerUp"
  | "onPointerCancel"
  | "onPointerLeave"
>) {
  const t = useTranslations("Dossier");
  return (
    <div
      ref={rigRef}
      className="dossier-stage"
      role="group"
      aria-roledescription={t("roleDescription")}
      aria-label={label}
      tabIndex={0}
      data-flow={flow}
      data-phase={phase}
      {...handlers}
    >
      <div aria-hidden="true" className="dossier-ring" />
      <div className="dossier-tilt">
        <div className="dossier-arrive">
          <div className="dossier-turn">
            {faces.map((face, k) => (
              <div
                key={k}
                className="dossier-face"
                data-face={k}
                style={{ "--k": k } as React.CSSProperties}
                aria-hidden={face.crop ? true : undefined}
              >
                <div className="relative size-full overflow-hidden rounded-md bg-panel">
                  <div className="absolute inset-0" style={cropStyle(face.crop)}>
                    <MediaImage
                      image={face.image}
                      // An enlargement needs the pixels of a larger rendering.
                      sizes={
                        face.crop
                          ? "(min-width: 64rem) 60rem, 180vw"
                          : "(min-width: 64rem) 28rem, 80vw"
                      }
                      priority={k === 0}
                      quality={90}
                    />
                  </div>
                </div>
                <div aria-hidden="true" className="dossier-shade" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
