import Image from "next/image";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import type { MediaAsset } from "@/types/commerce";

export interface ConceptImageProps {
  media: MediaAsset;
  sizes: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  quality?: 80 | 90;
  /** Show the "Concept render" label when the asset is concept imagery (ASSETS.md §5). */
  showLabel?: boolean;
  labelPosition?: "top-end" | "bottom-start";
}

/** next/image wrapper that keeps concept imagery honestly labelled. Fills its parent. */
export function ConceptImage({
  media,
  sizes,
  className,
  imageClassName,
  priority = false,
  quality = 80,
  showLabel = true,
  labelPosition = "top-end",
}: ConceptImageProps) {
  const t = useTranslations("Media");
  return (
    <div className={cn("absolute inset-0", className)}>
      <Image
        src={media.src}
        alt={media.alt}
        fill
        sizes={sizes}
        quality={quality}
        priority={priority}
        className={cn("object-cover", imageClassName)}
      />
      {media.isConcept && showLabel ? (
        <span
          className={cn(
            "absolute z-10 type-micro text-muted-foreground",
            labelPosition === "top-end" ? "end-3 top-3" : "start-3 bottom-3",
          )}
        >
          {t("concept")}
        </span>
      ) : null}
    </div>
  );
}
