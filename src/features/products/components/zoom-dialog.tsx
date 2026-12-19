"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { MediaImage } from "@/components/shared/media-image";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { ProductImage } from "@/types/catalog";

/**
 * Full-screen view of a product's photographs: the keyboard and touch way to look closely. The
 * parent owns which photograph is shown.
 */
export function ZoomDialog({
  images,
  index,
  onIndexChange,
  open,
  onOpenChange,
  productName,
}: {
  images: ProductImage[];
  index: number;
  onIndexChange: (index: number) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productName: string;
}) {
  const t = useTranslations("ProductPage");
  const format = useFormatter();
  const image = images[index] ?? images[0];
  if (!image) return null;
  const go = (delta: number) => onIndexChange((index + delta + images.length) % images.length);
  const counter = t("imageCounter", {
    current: format.number(index + 1),
    total: format.number(images.length),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="h-[92svh] max-w-[min(92vw,70svh)]" closeLabel={t("closeZoom")}>
        <DialogTitle className="sr-only">{t("zoomTitle", { name: productName })}</DialogTitle>
        <div className="relative size-full">
          <MediaImage image={image} sizes="92vw" quality={90} />
          {images.length > 1 ? (
            <div className="absolute inset-x-0 bottom-9 flex items-center justify-center gap-3">
              <button
                type="button"
                aria-label={t("previousImage")}
                onClick={() => go(-1)}
                className="inline-flex size-11 items-center justify-center bg-background/70"
              >
                <ChevronLeftIcon
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className="size-5 rtl:-scale-x-100"
                />
              </button>
              <span className="type-label tabular-nums">{counter}</span>
              <button
                type="button"
                aria-label={t("nextImage")}
                onClick={() => go(1)}
                className="inline-flex size-11 items-center justify-center bg-background/70"
              >
                <ChevronRightIcon
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className="size-5 rtl:-scale-x-100"
                />
              </button>
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
