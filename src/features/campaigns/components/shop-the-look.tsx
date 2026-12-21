import { useTranslations } from "next-intl";

import { TechLabel } from "@/components/shared/tech-label";
import type { ShopTheLook as ShopTheLookContent } from "@/types/content";

import { toLookPin } from "../lib/look-pins";
import { LookList, LookPhoto, LookProvider } from "./look-board";

/**
 * Shop the look (D-046): a framed photograph with numbered pins. A pin pulses lime; pointing at it,
 * focusing it or (on touch) tapping it lifts a tilting product tile, zooms the photograph toward the
 * piece and lights the same piece in the plain list beside it. The list stays a list of real links,
 * so keyboard, assistive technology and touch never depend on aiming at the picture.
 */
export function ShopTheLook({ look }: { look: ShopTheLookContent }) {
  const t = useTranslations("Home.shopTheLook");
  const pins = look.pins.map(toLookPin);
  return (
    <section
      id="shop-the-look"
      tabIndex={-1}
      aria-labelledby="shop-the-look-title"
      className="lk relative bg-background-alt outline-none"
    >
      <LookProvider>
        <div className="nv-grid items-center gap-y-8">
          <div className="lk-photo-col col-span-full md:col-span-4 lg:col-span-6 xl:col-span-5">
            <LookPhoto image={look.image} pins={pins} />
          </div>

          <div className="lk-copy col-span-full flex flex-col gap-8 md:col-span-4 lg:col-span-6 xl:col-span-6 xl:col-start-7">
            <div className="flex flex-col items-start gap-4">
              <TechLabel as="p">{look.kicker}</TechLabel>
              <h2 id="shop-the-look-title" className="type-display-lg">
                {look.title}
              </h2>
              <p className="max-w-copy text-muted-foreground">{look.body}</p>
              <p className="lk-count">{t("count", { count: pins.length })}</p>
            </div>
            <LookList pins={pins} />
          </div>
        </div>
      </LookProvider>
    </section>
  );
}
