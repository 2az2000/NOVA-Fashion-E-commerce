import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MediaImage } from "@/components/shared/media-image";
import { placeholderUrl } from "@/lib/media";
import { placeholderShapes, productImageTypes } from "@/types/media";

/** DEV-ONLY review sheet: every placeholder shape × view (DESIGN.md §9). 404 in production. */
export const metadata: Metadata = { title: "Placeholder art — studio" };

const TINTS = ["#1a1d24", "#8a93a3", "#3b4a5c"];

export default function PlaceholderSheet() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="space-y-12 p-8">
      {placeholderShapes.map((shape, row) => (
        <section key={shape} className="space-y-3">
          <h2 className="type-label">{shape}</h2>
          <div className="grid grid-cols-6 gap-3">
            {productImageTypes.map((type) => (
              <div key={type} className="relative aspect-[4/5]">
                <MediaImage
                  image={{
                    url: placeholderUrl(shape, type),
                    alt: `${shape} ${type} — placeholder illustration`,
                    source: "placeholder",
                    type,
                  }}
                  tint={TINTS[row % TINTS.length]}
                  sizes="16vw"
                />
              </div>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
