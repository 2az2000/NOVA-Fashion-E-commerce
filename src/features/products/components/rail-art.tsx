import Image from "next/image";
import type * as React from "react";

import { VB_H, VB_W } from "../lib/rail";

/**
 * The drawn parts of a hung piece (the hook and, for a garment photographed without one, a hanger)
 * and the photograph itself. Ported from the reference rail: same geometry, with its raw colours
 * replaced by tints of the foreground, background and metal tokens. Hangers sit behind the photo.
 */

export type HangerMaterial = "wood" | "matte";

/** The page colours as the reference rail's "white", "black" and "gray". */
const WHITE = "var(--color-background)";
const BLACK = "var(--color-foreground)";
const GRAY = "var(--color-metal)";

const HOOK = "M100,36 L100,-0.4 C100,-3.4 102.2,-4.2 103.9,-2.8 C104.9,-2 105.4,-1.2 105.6,-0.2";
const HOOK_HI = "M99.5,30 L99.5,-0.2 C99.5,-2.4 101,-3.2 102.4,-2.6";
/**
 * The top of a wooden hanger, like the one in the photographed pieces: its crown shows above the
 * collar and its arms slope down inside the garment, behind the photograph.
 */
const YOKE =
  "M94,27 L106,27 C111,30.5 119,35 132,45 L129,49 C119,42 110,39 100,38.5 C90,39 81,42 71,49 L68,45 C81,35 89,30.5 94,27 Z";
const YOKE_HI = "M95,28.4 L105,28.4 C110,31.5 117,35.5 127,43";

/** Gradients shared by every hook and hanger of one rail (referenced by `uid`). */
export function RailDefs({ uid }: { uid: string }) {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute" focusable="false">
      <defs>
        <linearGradient id={`${uid}-wood`} x1="0" x2="0" y1="0" y2="1">
          <stop
            offset="0"
            stopColor="color-mix(in oklab, var(--color-destructive) 55%, var(--color-accent))"
          />
          <stop
            offset="0.45"
            stopColor={`color-mix(in oklab, var(--color-destructive) 58%, ${BLACK})`}
          />
          <stop
            offset="1"
            stopColor={`color-mix(in oklab, var(--color-destructive) 34%, ${BLACK})`}
          />
        </linearGradient>
        <linearGradient
          id={`${uid}-woodgrain`}
          gradientUnits="userSpaceOnUse"
          spreadMethod="repeat"
          x1="0"
          x2="11"
          y1="0"
          y2="0.6"
        >
          <stop offset="0" stopColor={BLACK} stopOpacity="0" />
          <stop offset="0.45" stopColor={BLACK} stopOpacity="0.16" />
          <stop offset="0.6" stopColor={WHITE} stopOpacity="0.08" />
          <stop offset="1" stopColor={BLACK} stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id={`${uid}-chrome`}
          gradientUnits="userSpaceOnUse"
          x1="98.5"
          x2="101.7"
          y1="0"
          y2="0"
        >
          <stop offset="0" stopColor={`color-mix(in oklab, ${WHITE} 45%, ${GRAY})`} />
          <stop offset="0.35" stopColor={WHITE} />
          <stop offset="0.78" stopColor={`color-mix(in oklab, ${GRAY} 65%, ${BLACK})`} />
          <stop offset="1" stopColor={`color-mix(in oklab, ${GRAY} 75%, ${WHITE})`} />
        </linearGradient>
      </defs>
    </svg>
  );
}

function Hook({ uid }: { uid: string }) {
  return (
    <>
      <path
        d={HOOK}
        fill="none"
        stroke={BLACK}
        strokeOpacity="0.28"
        strokeWidth="3.4"
        strokeLinecap="round"
        transform="translate(0.9 1.1)"
      />
      <path
        d={HOOK}
        fill="none"
        stroke={`url(#${uid}-chrome)`}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d={HOOK_HI}
        fill="none"
        stroke={WHITE}
        strokeOpacity="0.6"
        strokeWidth="0.6"
        strokeLinecap="round"
      />
      <ellipse cx="105.9" cy="0.6" rx="1.9" ry="0.9" fill={BLACK} fillOpacity="0.4" />
      <rect x="96" y="27" width="8" height="9" rx="2" fill={`url(#${uid}-chrome)`} />
      <rect x="97.2" y="28.2" width="2" height="6.6" rx="1" fill={WHITE} fillOpacity="0.5" />
    </>
  );
}

const svgClass = (material: HangerMaterial) =>
  `absolute inset-0 size-full overflow-visible ${material === "matte" ? "text-foreground/85" : ""}`;

/**
 * Front or back of the hanger: the hook always, and the bar when `bar` is set (a garment that was
 * photographed on its own wooden hanger keeps that hanger in the photograph and needs only a hook).
 */
export function Hanger({
  uid,
  material,
  bar,
}: {
  uid: string;
  material: HangerMaterial;
  bar: boolean;
}) {
  const fill = material === "wood" ? `url(#${uid}-wood)` : "currentColor";
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      preserveAspectRatio="xMidYMin meet"
      className={svgClass(material)}
    >
      {bar ? (
        <>
          <path d={YOKE} fill={BLACK} fillOpacity="0.25" transform="translate(0.6 1.4)" />
          <path d={YOKE} fill={fill} />
          {material === "wood" ? <path d={YOKE} fill={`url(#${uid}-woodgrain)`} /> : null}
          <path
            d={YOKE_HI}
            fill="none"
            stroke={WHITE}
            strokeOpacity={material === "wood" ? 0.3 : 0.14}
            strokeWidth="0.9"
            strokeLinecap="round"
          />
        </>
      ) : null}
      <Hook uid={uid} />
    </svg>
  );
}

/** The hanger seen edge-on, behind a side photograph. */
export function SideHanger({
  uid,
  material,
  bar,
}: {
  uid: string;
  material: HangerMaterial;
  bar: boolean;
}) {
  const fill = material === "wood" ? `url(#${uid}-wood)` : "currentColor";
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      preserveAspectRatio="xMidYMin meet"
      className={svgClass(material)}
    >
      {bar ? (
        <>
          <path d="M97.8,35 L102.2,35 L104.5,50 L95.5,50 Z" fill={fill} />
          <path d="M98.6,36 L100,36 L100,49 L97.3,49 Z" fill={WHITE} fillOpacity="0.22" />
        </>
      ) : null}
      <Hook uid={uid} />
    </svg>
  );
}

/**
 * A real cut-out photograph filling its canvas (800 x 1240, collar or hanger top at (100, 34) of a
 * 200 x 310 box). Never draggable, never a pointer target.
 */
export function Photo({
  src,
  alt,
  sizes,
}: {
  src: string;
  alt: string;
  sizes: string;
}): React.ReactElement {
  return (
    <Image
      src={src}
      alt={alt}
      width={800}
      height={1240}
      sizes={sizes}
      // The cut-outs are already sized WebP files, and the shade and shadow masks use the same URL:
      // serving them directly keeps photo and mask identical (no stale optimiser cache).
      unoptimized
      draggable={false}
      className="pointer-events-none absolute inset-0 size-full object-contain object-top select-none"
    />
  );
}
