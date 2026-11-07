import { useTranslations } from "next-intl";
import { useId } from "react";

import { cn } from "@/lib/utils";
import type { PlaceholderShape, ProductImageType } from "@/types/media";

import { type FlatView, shapes, type ShapeGeometry } from "./shapes";

export interface PlaceholderArtProps {
  shape: PlaceholderShape;
  view: ProductImageType;
  alt: string;
  /** Variant colour (catalogue data) — tints the silhouette at low opacity. */
  tint?: string;
  /** Thumbnails: drawing only, no labels (the alt text still says "placeholder"). */
  compact?: boolean;
  className?: string;
}

const W = 400;
const H = 500;

/**
 * Tech-pack flat placeholder (DESIGN.md §9, D-018): a 1px line drawing on `panel` with a faint
 * measurement grid, composed per view and stamped "Placeholder — photography pending" so it can
 * never be mistaken for product photography. Pure SVG, no client JS. Fills its parent.
 */
export function PlaceholderArt({
  shape,
  view,
  alt,
  tint,
  compact = false,
  className,
}: PlaceholderArtProps) {
  const t = useTranslations("Media");
  const gridId = `nv-grid-${useId().replace(/[^\w-]/g, "")}`;
  const geometry = shapes[shape];
  const [dx, dy, dw, dh] = geometry.detail;
  const viewBox = view === "detail" ? `${dx} ${dy} ${dw} ${dh}` : `0 0 ${W} ${H}`;
  const gridSize = view === "detail" ? 12.5 : 25;

  return (
    <div
      role="img"
      aria-label={alt}
      className={cn("@container absolute inset-0 overflow-hidden bg-panel text-metal", className)}
      data-placeholder={`${shape}/${view}`}
    >
      <svg
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        className={cn("absolute inset-x-0 top-0 w-full", compact ? "bottom-0" : "bottom-7")}
        aria-hidden="true"
        focusable="false"
        fill="none"
        stroke="currentColor"
      >
        <defs>
          <pattern id={gridId} width={gridSize} height={gridSize} patternUnits="userSpaceOnUse">
            <path
              d={`M${gridSize} 0H0V${gridSize}`}
              strokeOpacity={0.07}
              vectorEffect="non-scaling-stroke"
            />
          </pattern>
        </defs>
        <rect x={-W} y={-H} width={W * 3} height={H * 3} fill={`url(#${gridId})`} stroke="none" />
        <Composition view={view} geometry={geometry} tint={tint} />
      </svg>

      {compact ? null : (
        // Title block (tech-pack convention): view + honest stamp, clear of the drawing.
        <div className="absolute inset-x-0 bottom-0 flex h-7 items-center justify-between gap-3 border-t border-border px-3">
          <span className="shrink-0 type-micro text-muted-foreground">
            <span aria-hidden="true" className="text-subtle-foreground">
              Ø —{" "}
            </span>
            {t(`views.${view}`)}
          </span>
          <span className="min-w-0 truncate type-micro text-subtle-foreground">
            <span className="@[16rem]:hidden">{t("placeholderShort")}</span>
            <span className="hidden @[16rem]:inline">{t("placeholder")}</span>
          </span>
        </div>
      )}
    </div>
  );
}

function Composition({
  view,
  geometry,
  tint,
}: {
  view: ProductImageType;
  geometry: ShapeGeometry;
  tint?: string;
}) {
  const bottom = geometry.dims.b[3];

  switch (view) {
    case "front":
      return (
        <>
          <Registration />
          <Flat flat={geometry.front} tint={tint} />
          <Dimensions dims={geometry.dims} />
        </>
      );
    case "back":
      return (
        <>
          <Registration />
          <Flat flat={geometry.back} tint={tint} />
        </>
      );
    case "side":
      return (
        <>
          <Registration />
          {geometry.side === "mirror" ? (
            <g transform={`translate(${W} 0) scale(-1 1)`}>
              <Flat flat={geometry.front} tint={tint} />
            </g>
          ) : (
            <Flat flat={geometry.side} tint={tint} />
          )}
        </>
      );
    case "detail": {
      const [x, y, w, h] = geometry.detail;
      return (
        <>
          <Flat flat={geometry.front} tint={tint} />
          <circle
            cx={x + w / 2}
            cy={y + h / 2}
            r={w * 0.3}
            className="text-accent"
            stroke="currentColor"
            strokeOpacity={0.6}
            strokeDasharray="3 3"
            vectorEffect="non-scaling-stroke"
          />
        </>
      );
    }
    case "lifestyle": {
      // A set, not a scene: light shaft, horizon, floor shadow, garment placed off-centre.
      const scale = 0.55;
      const floor = 420;
      return (
        <>
          <rect
            x={44}
            y={0}
            width={86}
            height={floor}
            fill="currentColor"
            fillOpacity={0.04}
            stroke="none"
          />
          <path d={`M0 ${floor} H${W}`} strokeOpacity={0.3} vectorEffect="non-scaling-stroke" />
          <ellipse
            cx={260}
            cy={floor}
            rx={92}
            ry={7}
            fill="currentColor"
            fillOpacity={0.06}
            stroke="none"
          />
          <g
            transform={`translate(${260 - 200 * scale} ${floor - bottom * scale}) scale(${scale})`}
          >
            <Flat flat={geometry.front} tint={tint} />
          </g>
        </>
      );
    }
    case "editorial": {
      // Brand moment: the portal ring behind an oversized, cropped flat.
      const scale = 1.4;
      return (
        <>
          <circle
            cx={200}
            cy={250}
            r={172}
            className="text-accent"
            stroke="currentColor"
            strokeOpacity={0.35}
            vectorEffect="non-scaling-stroke"
          />
          <circle
            cx={200}
            cy={250}
            r={150}
            strokeOpacity={0.15}
            strokeDasharray="2 6"
            vectorEffect="non-scaling-stroke"
          />
          <g transform={`translate(${200 - 200 * scale} ${250 - 250 * scale}) scale(${scale})`}>
            <Flat flat={geometry.front} tint={tint} />
          </g>
        </>
      );
    }
  }
}

function Flat({ flat, tint }: { flat: FlatView; tint?: string }) {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path
        d={flat.outline}
        fill={tint ?? "currentColor"}
        fillOpacity={tint ? 0.18 : 0.04}
        strokeOpacity={0.9}
        vectorEffect="non-scaling-stroke"
      />
      {flat.lines.map((d) => (
        <path key={d} d={d} strokeOpacity={0.55} vectorEffect="non-scaling-stroke" />
      ))}
      {flat.hidden?.map((d) => (
        <path
          key={d}
          d={d}
          strokeOpacity={0.3}
          strokeDasharray="4 4"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </g>
  );
}

function Dimensions({ dims }: { dims: ShapeGeometry["dims"] }) {
  return (
    <g strokeOpacity={0.4} className="text-subtle-foreground" stroke="currentColor">
      {(["a", "b"] as const).map((key) => {
        const [x1, y1, x2, y2] = dims[key];
        const horizontal = y1 === y2;
        const tick = horizontal
          ? `M${x1} ${y1 - 5} V${y1 + 5} M${x2} ${y2 - 5} V${y2 + 5}`
          : `M${x1 - 5} ${y1} H${x1 + 5} M${x2 - 5} ${y2} H${x2 + 5}`;
        return (
          <g key={key}>
            <path d={`M${x1} ${y1} L${x2} ${y2} ${tick}`} vectorEffect="non-scaling-stroke" />
            <text
              x={horizontal ? (x1 + x2) / 2 : x1 + 9}
              y={horizontal ? y1 - 8 : (y1 + y2) / 2}
              fill="currentColor"
              stroke="none"
              fontSize={11}
              textAnchor={horizontal ? "middle" : "start"}
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {key.toUpperCase()}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** Corner registration crosses — the tech-pack frame. */
function Registration() {
  const marks: [number, number][] = [
    [18, 18],
    [W - 18, 18],
    [18, H - 18],
    [W - 18, H - 18],
  ];
  return (
    <g strokeOpacity={0.25}>
      {marks.map(([x, y]) => (
        <path
          key={`${x}-${y}`}
          d={`M${x - 6} ${y} H${x + 6} M${x} ${y - 6} V${y + 6}`}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </g>
  );
}
