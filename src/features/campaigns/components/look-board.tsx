"use client";

import { ArrowUpRightIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

import { MediaImage } from "@/components/shared/media-image";
import { Price } from "@/components/shared/price";
import { attachCardTilt } from "@/features/products/lib/card-tilt";
import { Link } from "@/i18n/navigation";
import type { MediaImageData } from "@/types/media";

import type { LookPin } from "../lib/look-pins";

/**
 * Shop the look, interactive half (D-046). One piece of shared state, the active pin, ties three
 * things together: the numbered pins on the photograph, the product tile that rises beside the pin
 * and the plain list of the same links. Hover, keyboard focus and (on touch) a first tap set it.
 */
interface LookState {
  active: number | null;
  /** The pin that was active last: the photograph keeps zooming toward it while it settles back. */
  last: number;
  setActive: (index: number | null) => void;
}

const LookContext = createContext<LookState | null>(null);

function useLook(): LookState {
  const state = useContext(LookContext);
  if (!state) throw new Error("Look components must sit inside <LookProvider>");
  return state;
}

export function LookProvider({ children }: { children: ReactNode }) {
  const [active, setActiveState] = useState<number | null>(null);
  const [last, setLast] = useState(0);
  const setActive = (index: number | null) => {
    setActiveState(index);
    if (index !== null) setLast(index);
  };
  return (
    <LookContext.Provider value={{ active, last, setActive }}>{children}</LookContext.Provider>
  );
}

const imageData = (pin: LookPin): MediaImageData | null =>
  pin.image ? { ...pin.image, alt: "", source: "owned" } : null;

/** On a device that cannot hover, the first tap on a pin opens its tile and the second follows the link. */
const cannotHover = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: none)").matches;

function Tile({ pin, on }: { pin: LookPin; on: boolean }) {
  const t = useTranslations("Home.shopTheLook");
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const element = ref.current;
    return element ? attachCardTilt(element) : undefined;
  }, []);
  const image = imageData(pin);
  return (
    <div
      className="lk-tile"
      data-side={pin.placement.side}
      data-level={pin.placement.level}
      data-on={on ? "true" : undefined}
      // Out of sight is out of the tab order too (opacity alone would leave the link focusable).
      inert={!on}
      aria-hidden={on ? undefined : true}
    >
      <Link ref={ref} href={`/product/${pin.slug}`} className="lk-tile-in">
        <span className="lk-tile-photo">
          {image ? <MediaImage image={image} sizes="8rem" /> : null}
        </span>
        <span className="lk-tile-text">
          <span className="lk-tile-name" lang="en">
            {pin.name}
          </span>
          {pin.colorName ? <span className="lk-tile-color">{pin.colorName}</span> : null}
          <Price price={pin.price} compareAt={pin.compareAt} size="sm" />
          <span className="lk-tile-go">
            {t("view")}
            <ArrowUpRightIcon aria-hidden="true" className="lk-tile-arrow" />
          </span>
        </span>
        <span aria-hidden="true" className="lk-tile-glare" />
      </Link>
    </div>
  );
}

/** The framed photograph with its pins and tiles. */
export function LookPhoto({ image, pins }: { image: MediaImageData; pins: LookPin[] }) {
  const t = useTranslations("Home.shopTheLook");
  const format = useFormatter();
  const { active, last, setActive } = useLook();
  const origin = pins[last] ?? pins[0];

  const leave = (event: FocusEvent | PointerEvent) => {
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    setActive(null);
  };

  return (
    <div
      className="lk-frame"
      data-active={active !== null ? "true" : undefined}
      onClick={(event: MouseEvent) => {
        // A tap on the picture itself puts the tile away again.
        if (!(event.target as Element).closest(".lk-spot")) setActive(null);
      }}
    >
      <div
        className="lk-zoom"
        style={
          origin ? ({ "--ox": `${origin.x}%`, "--oy": `${origin.y}%` } as CSSProperties) : undefined
        }
      >
        <MediaImage
          image={image}
          sizes="(min-width: 1280px) 36rem, (min-width: 768px) 45vw, 92vw"
          className="lk-img"
        />
        <span aria-hidden="true" className="lk-scrim" />
        {pins.map((pin, i) => {
          const on = active === i;
          return (
            <div
              key={pin.id}
              className="lk-spot"
              data-on={on ? "true" : undefined}
              data-dim={active !== null && !on ? "true" : undefined}
              style={
                {
                  "--x": pin.x,
                  "--y": pin.y,
                  "--i": i,
                  ...(pin.tone ? { "--tone": pin.tone } : {}),
                } as CSSProperties
              }
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setActive(i);
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse") leave(event);
              }}
              onFocus={() => setActive(i)}
              onBlur={leave}
            >
              <Link
                href={`/product/${pin.slug}`}
                aria-label={t("pin", { index: i + 1, name: pin.name })}
                className="lk-pin"
                onClick={(event) => {
                  if (cannotHover() && active !== i) {
                    event.preventDefault();
                    setActive(i);
                  }
                }}
              >
                <span aria-hidden="true" className="lk-pin-ring" />
                <span aria-hidden="true" className="lk-pin-dot">
                  {format.number(i + 1)}
                </span>
              </Link>
              <Tile pin={pin} on={on} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** The plain, mirrored list: always a list of real links, and it lights the pin it belongs to. */
export function LookList({ pins }: { pins: LookPin[] }) {
  const t = useTranslations("Home.shopTheLook");
  const format = useFormatter();
  const { active, setActive } = useLook();
  return (
    <ol className="lk-list" role="list" aria-label={t("list")}>
      {pins.map((pin, i) => {
        const image = imageData(pin);
        return (
          <li
            key={pin.id}
            className="lk-row"
            data-on={active === i ? "true" : undefined}
            style={pin.tone ? ({ "--tone": pin.tone } as CSSProperties) : undefined}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setActive(i);
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") setActive(null);
            }}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
          >
            <Link href={`/product/${pin.slug}`} className="lk-row-link">
              <span aria-hidden="true" className="lk-row-num">
                {format.number(i + 1)}
              </span>
              <span className="lk-row-photo">
                {image ? <MediaImage image={image} sizes="6rem" /> : null}
              </span>
              <span className="lk-row-text">
                <span className="lk-row-name" lang="en">
                  {pin.name}
                </span>
                {pin.colorName ? <span className="lk-row-color">{pin.colorName}</span> : null}
              </span>
              <Price price={pin.price} compareAt={pin.compareAt} size="sm" />
              <ArrowUpRightIcon aria-hidden="true" className="lk-row-arrow" />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
