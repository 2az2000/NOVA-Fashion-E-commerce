"use client";

import Image from "next/image";
import { useId, useState } from "react";

import { FrameCorners } from "@/components/shared/frame-corners";
import { TechLabel } from "@/components/shared/tech-label";
import { Button, ButtonArrow } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useCartStore } from "@/features/cart/store/cart-store";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ColorwayId, Product, ProductView, SizeId } from "@/types/commerce";

import { usePreviewStore } from "../store/preview-store";

/** Quick view (PRODUCT_REQUIREMENTS FR-4). One instance per page; opened through the store. */
export function ProductPreviewDialog({ products }: { products: Product[] }) {
  const slug = usePreviewStore((state) => state.slug);
  const initialColor = usePreviewStore((state) => state.colorId);
  const close = usePreviewStore((state) => state.close);
  const product = products.find((p) => p.slug === slug) ?? null;

  return (
    <Dialog open={product !== null} onOpenChange={(open) => (open ? undefined : close())}>
      <DialogContent
        className="max-w-5xl"
        closeLabel="Close product preview"
        onCloseAutoFocus={(event) => {
          const opener = usePreviewStore.getState().opener;
          if (opener?.isConnected) {
            event.preventDefault();
            opener.focus();
          }
        }}
      >
        {product ? (
          // Keyed so selections reset when a different product opens.
          <PreviewBody
            key={`${product.slug}:${initialColor}`}
            product={product}
            initialColor={initialColor}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function PreviewBody({
  product,
  initialColor,
}: {
  product: Product;
  initialColor: ColorwayId | null;
}) {
  const add = useCartStore((state) => state.add);
  const openBag = useCartStore((state) => state.setOpen);
  const close = usePreviewStore((state) => state.close);
  const [colorId, setColorId] = useState<ColorwayId>(
    initialColor ?? product.colors[0]?.id ?? "void",
  );
  const [view, setView] = useState<ProductView>("front");
  const [sizeId, setSizeId] = useState<SizeId | null>(null);
  const [added, setAdded] = useState(false);
  const ids = useId();

  const color = product.colors.find((c) => c.id === colorId) ?? product.colors[0]!;
  const media = color.media.find((m) => m.view === view) ?? color.media[0]!;

  const addToBag = () => {
    if (!sizeId) return;
    add({
      productId: product.id,
      slug: product.slug,
      code: product.code,
      name: product.name,
      colorId: color.id,
      colorName: color.name,
      sizeId,
      unitPrice: product.price,
      image: color.media[0] ?? null,
    });
    setAdded(true);
  };

  return (
    <div className="grid md:grid-cols-2">
      <div className="group/frame relative aspect-[4/5] bg-background md:aspect-auto md:min-h-[36rem]">
        <Image
          src={media.src}
          alt={media.alt}
          fill
          sizes="(min-width: 768px) 512px, 100vw"
          quality={90}
          className="object-cover"
        />
        <FrameCorners className="m-4" />
        {product.isConcept ? (
          <span className="absolute start-5 top-5 z-10 type-micro text-muted-foreground">
            Concept render
          </span>
        ) : null}
        {color.media.length > 1 ? (
          <div
            className="absolute inset-x-0 bottom-0 z-10 flex gap-1 p-4"
            role="group"
            aria-label="Views"
          >
            {color.media.map((m) => (
              <button
                key={m.view}
                type="button"
                aria-pressed={m.view === view}
                onClick={() => setView(m.view)}
                className={cn(
                  "h-9 border px-3 type-label capitalize transition-colors",
                  m.view === view
                    ? "border-accent text-foreground"
                    : "border-border-strong text-muted-foreground hover:text-foreground",
                )}
              >
                {m.view}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-8 p-6 md:p-10">
        <div className="space-y-4 pe-10">
          <TechLabel index={product.code}>{product.category}</TechLabel>
          <DialogTitle className="type-display-lg">{product.name}</DialogTitle>
          <p className="type-heading tabular-nums">{formatMoney(product.price)}</p>
          <DialogDescription>{product.description}</DialogDescription>
        </div>

        <fieldset className="space-y-3">
          <legend className="mb-3 type-label text-muted-foreground">
            Colour — <span className="text-foreground">{color.name}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {product.colors.map((c) => (
              <label key={c.id} className="group/opt relative cursor-pointer">
                <input
                  type="radio"
                  name={`${ids}-color`}
                  value={c.id}
                  checked={c.id === colorId}
                  onChange={() => {
                    setColorId(c.id);
                    setView("front");
                  }}
                  className="peer sr-only"
                />
                <span className="inline-flex h-11 items-center gap-2 border border-border-strong px-3 type-label transition-colors group-hover/opt:border-foreground peer-checked:border-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                  <span
                    aria-hidden="true"
                    className="size-3"
                    style={{ backgroundColor: c.swatchHex }}
                  />
                  {c.name}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="mb-3 type-label text-muted-foreground">
            Size{" "}
            {sizeId ? (
              <>
                — <span className="text-foreground">{sizeId}</span>
              </>
            ) : null}
          </legend>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((size) => (
              <label
                key={size.id}
                className={cn("relative", size.available ? "cursor-pointer" : "cursor-not-allowed")}
              >
                <input
                  type="radio"
                  name={`${ids}-size`}
                  value={size.id}
                  checked={size.id === sizeId}
                  disabled={!size.available}
                  onChange={() => {
                    setSizeId(size.id);
                    setAdded(false);
                  }}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "inline-flex size-11 items-center justify-center border border-border-strong type-label transition-colors",
                    "peer-checked:border-accent peer-checked:text-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
                    size.available
                      ? "hover:border-foreground"
                      : "text-subtle-foreground line-through",
                  )}
                >
                  {size.id}
                  {!size.available ? <span className="sr-only"> (sold out)</span> : null}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="space-y-3">
          {added ? (
            <Button
              className="w-full"
              onClick={() => {
                close();
                openBag(true);
              }}
            >
              Added — view bag <ButtonArrow />
            </Button>
          ) : (
            <Button
              className="w-full"
              disabled={!sizeId}
              onClick={addToBag}
              aria-describedby={`${ids}-hint`}
            >
              Add to bag <ButtonArrow />
            </Button>
          )}
          <p id={`${ids}-hint`} className="type-label text-muted-foreground">
            {sizeId
              ? "Prototype bag — stored on this device only."
              : "Select a size to add to bag."}
          </p>
        </div>

        <dl className="divide-y divide-border border-y border-border">
          {product.specs.map((spec) => (
            <div key={spec.label} className="grid grid-cols-3 gap-4 py-3">
              <dt className="type-label text-muted-foreground">{spec.label}</dt>
              <dd className="col-span-2 type-body">{spec.value}</dd>
            </div>
          ))}
        </dl>
        {product.isConcept ? (
          <p className="type-label text-subtle-foreground">
            Imagery: NØVA concept renders. Final product photography pending.
          </p>
        ) : null}
      </div>
    </div>
  );
}
