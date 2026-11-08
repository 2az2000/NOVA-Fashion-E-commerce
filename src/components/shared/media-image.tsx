import Image from "next/image";

import { cn } from "@/lib/utils";
import type { MediaImageData } from "@/types/media";

export interface MediaImageProps {
  image: MediaImageData;
  sizes: string;
  priority?: boolean;
  quality?: 80 | 90;
  className?: string;
}

/** The one way UI renders catalogue and editorial photography (D-018). Fills its parent. */
export function MediaImage({
  image,
  sizes,
  priority = false,
  quality = 80,
  className,
}: MediaImageProps) {
  return (
    <Image
      src={image.url}
      alt={image.alt}
      fill
      sizes={sizes}
      priority={priority}
      quality={quality}
      className={cn("object-cover", className)}
    />
  );
}
