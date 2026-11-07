"use client";

import Image from "next/image";
import { useState } from "react";

import { FrameCorners } from "@/components/shared/frame-corners";
import { formatMoney } from "@/lib/format";
import type { ColorwayId, Product } from "@/types/commerce";

import { usePreviewStore } from "../store/preview-store";

import { ColorSwatches } from "./color-swatches";

const SIZES = "(min-width: 1024px) 22vw, (min-width: 768px) 45vw, 50vw";

/**
 * Specimen card (DESIGN.md §6). The product name is a button stretched over the card
 * (one accessible trigger); swatches sit above it. Hover (pointer only) wipes in the back view
 * behind a scan line; touch users reach every view via swatches and the preview dialog.
 */
export function ProductCard({ product }: { product: Product }) {
  const open = usePreviewStore((state) => state.open);
  const [colorId, setColorId] = useState<ColorwayId>(product.colors[0]?.id ?? "void");
  const color = product.colors.find((c) => c.id === colorId) ?? product.colors[0];
  if (!color) return null;

  const front = color.media.find((m) => m.view === "front") ?? color.media[0];
  const back = color.media.find((m) => m.view === "back");

  return (
    <article className="group/frame relative flex flex-col gap-4">
      <div className="relative aspect-[4/5] overflow-hidden bg-surface">
        {front ? (
          <Image
            src={front.src}
            alt={front.alt}
            fill
            sizes={SIZES}
            quality={80}
            className="object-cover transition-transform duration-700 ease-out-expo group-hover/frame:scale-[1.03]"
          />
        ) : null}
        {back ? (
          <>
            <Image
              src={back.src}
              alt=""
              fill
              sizes={SIZES}
              quality={80}
              className="object-cover transition-[clip-path] duration-700 ease-out-expo [clip-path:inset(0_0_100%_0)] group-hover/frame:[clip-path:inset(0_0_0%_0)]"
            />
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-px bg-accent opacity-0 shadow-[0_0_12px_var(--nv-cyan)] transition-[top,opacity] duration-700 ease-out-expo group-hover/frame:top-full group-hover/frame:opacity-100"
            />
          </>
        ) : null}
        <FrameCorners className="m-3" />
        <span aria-hidden="true" className="absolute start-4 top-4 z-10 type-label text-foreground">
          {product.code}
        </span>
        {product.isConcept ? (
          <span className="absolute end-3 bottom-3 z-10 type-micro text-muted-foreground md:end-4 md:top-4 md:bottom-auto">
            Concept render
          </span>
        ) : null}
        <span
          aria-hidden="true"
          className="absolute start-4 bottom-4 z-10 translate-y-2 type-label text-foreground opacity-0 transition-[opacity,transform] duration-300 ease-out-soft group-focus-within/frame:translate-y-0 group-focus-within/frame:opacity-100 group-hover/frame:translate-y-0 group-hover/frame:opacity-100"
        >
          View product +
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <h3 className="type-product">
            <button
              type="button"
              onClick={() => open(product.slug, colorId)}
              className="text-start outline-none after:absolute after:inset-0 after:z-10 focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent"
            >
              <span className="sr-only">View product: </span>
              {product.name}
            </button>
          </h3>
          <p className="shrink-0 type-label tabular-nums">{formatMoney(product.price)}</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <p className="type-label text-muted-foreground">
            {product.category} <span aria-hidden="true">/</span> {color.name}
          </p>
          <ColorSwatches
            colors={product.colors}
            selected={colorId}
            onSelect={setColorId}
            productName={product.name}
          />
        </div>
      </div>
    </article>
  );
}
