import { isPlaceholderUrl, parsePlaceholderUrl } from "@/lib/media";
import { cn } from "@/lib/utils";
import type { MediaImageData } from "@/types/media";

import { ConceptImage } from "./concept-image";
import { PlaceholderArt } from "./placeholder-art/placeholder-art";

export interface MediaImageProps {
  image: MediaImageData;
  sizes: string;
  /** Variant colour for placeholder art (catalogue data). Ignored for photographs. */
  tint?: string;
  /** Thumbnail mode: no overlay labels (alt text still discloses placeholders). */
  compact?: boolean;
  /** Set false when the caller positions its own "Concept render" label. */
  showConceptLabel?: boolean;
  priority?: boolean;
  quality?: 80 | 90;
  className?: string;
  imageClassName?: string;
}

/**
 * The one way UI renders catalogue/editorial imagery (D-018). Fills its parent.
 * - `placeholder:{shape}/{type}` → tech-flat `PlaceholderArt` (stamped, never a "photo").
 * - files → `next/image`; concept renders keep their "Concept render" label.
 * Replacing placeholders with photography changes data only.
 */
export function MediaImage({
  image,
  sizes,
  tint,
  compact = false,
  showConceptLabel = true,
  priority = false,
  quality = 80,
  className,
  imageClassName,
}: MediaImageProps) {
  if (isPlaceholderUrl(image.url)) {
    const parsed = parsePlaceholderUrl(image.url);
    if (!parsed) {
      // Unknown shape/view: a neutral well, never a broken image.
      return (
        <div
          role="img"
          aria-label={image.alt}
          className={cn("absolute inset-0 bg-panel", className)}
        />
      );
    }
    return (
      <PlaceholderArt
        shape={parsed.shape}
        view={parsed.type}
        alt={image.alt}
        tint={tint}
        compact={compact}
        className={className}
      />
    );
  }

  return (
    <ConceptImage
      media={{
        src: image.url,
        alt: image.alt,
        width: image.width ?? 1200,
        height: image.height ?? 1500,
        isConcept: image.isConcept ?? false,
      }}
      sizes={sizes}
      priority={priority}
      quality={quality}
      showLabel={!compact && showConceptLabel}
      className={className}
      imageClassName={imageClassName}
    />
  );
}
