import { useFormatter, useTranslations } from "next-intl";

import { MediaImage } from "@/components/shared/media-image";
import { Price } from "@/components/shared/price";
import { TechLabel } from "@/components/shared/tech-label";
import { Link } from "@/i18n/navigation";
import type { ShopTheLook as ShopTheLookContent } from "@/types/content";

const PIN =
  "inline-flex size-11 items-center justify-center rounded-full bg-background type-label shadow-md transition-colors group-hover:bg-lime";

/**
 * Shop the look: numbered pins on one photograph, mirrored by a plain list of the same links, so
 * touch and keyboard users are never asked to aim at the picture.
 */
export function ShopTheLook({ look }: { look: ShopTheLookContent }) {
  const t = useTranslations("Home.shopTheLook");
  const format = useFormatter();
  return (
    <section
      id="shop-the-look"
      tabIndex={-1}
      aria-labelledby="shop-the-look-title"
      className="relative bg-background-alt py-section outline-none"
    >
      <div className="nv-grid items-center gap-y-8">
        <div className="relative col-span-full aspect-[87/100] bg-panel md:col-span-5 lg:col-span-7">
          <MediaImage
            image={look.image}
            sizes="(min-width: 1024px) 58vw, (min-width: 768px) 62vw, 100vw"
            className="rounded-2xl"
          />
          {look.pins.map((pin, i) => (
            <Link
              key={pin.product.id}
              href={`/product/${pin.product.slug}`}
              aria-label={t("pin", { index: i + 1, name: pin.product.name })}
              className="group absolute -translate-x-1/2 -translate-y-1/2"
              // Pin coordinates are photo data, not layout; the picture is not mirrored in RTL.
              style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
            >
              <span aria-hidden="true" className={PIN}>
                {format.number(i + 1)}
              </span>
            </Link>
          ))}
        </div>

        <div className="col-span-full flex flex-col gap-6 md:col-span-3 lg:col-span-4 lg:col-start-9">
          <div className="flex flex-col gap-3">
            <TechLabel as="p">{look.kicker}</TechLabel>
            <h2 id="shop-the-look-title" className="type-display-lg">
              {look.title}
            </h2>
            <p className="text-muted-foreground">{look.body}</p>
          </div>
          <ol className="border-t border-border" role="list">
            {look.pins.map((pin, i) => (
              <li key={pin.product.id} className="border-b border-border">
                <Link
                  href={`/product/${pin.product.slug}`}
                  className="group flex items-center gap-4 py-3"
                >
                  <span aria-hidden="true" className="type-label text-muted-foreground">
                    {format.number(i + 1)}
                  </span>
                  <span className="flex-1 type-product underline-offset-4 group-hover:underline">
                    {pin.product.name}
                  </span>
                  <Price
                    price={pin.product.price}
                    compareAt={pin.product.compareAtPrice}
                    size="sm"
                  />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
