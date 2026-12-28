"use client";

import { ArrowLeftIcon, ArrowRightIcon, StarIcon } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type * as React from "react";

import { getDirection } from "@/config/i18n";
import type { Review } from "@/types/catalog";

import { levelInPile, stepNote, summariseRatings } from "../lib/notes";

/** Must match the media query in notes.css: without it the notes lie open in a plain grid. */
const FOLDING = "(prefers-reduced-motion: no-preference)";
/** The pile has landed by then and the first note may open. */
const LANDING_MS = 900;
/** A sideways pull this long turns to the next note. */
const PULL_PX = 56;
const PULL_MAX_PX = 110;
const COVERS = ["tone", "lime", "ink", "amber", "flame"] as const;

/** `still`: the server's markup. `waiting`: off screen, before the pile drops. */
type Arrival = "still" | "waiting" | "landing" | "here";

function useFolding(): boolean {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(FOLDING);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => window.matchMedia(FOLDING).matches,
    () => false,
  );
}

/**
 * Reviews as folded notes (D-055). Each review is a sheet folded in three; closed notes lie in a
 * pile and the one being read lifts off, turns to face the reader and unfolds. All movement is CSS
 * (notes.css); this component only says which note is open.
 */
export function ReviewNotes({ reviews, tone }: { reviews: Review[]; tone: string }) {
  const t = useTranslations("ReviewNotes");
  const tPage = useTranslations("ProductPage");
  const format = useFormatter();
  const sign = getDirection(useLocale()) === "rtl" ? -1 : 1;
  const folding = useFolding();
  const total = reviews.length;
  const summary = summariseRatings(reviews.map((review) => review.rating));

  const [active, setActive] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [arrival, setArrival] = useState<Arrival>("still");
  const [announced, setAnnounced] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const sheets = useRef<(HTMLElement | null)[]>([]);
  const pull = useRef<{ id: number; x: number } | null>(null);

  useEffect(() => {
    const node = stage.current;
    if (!node || !folding) return;
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          observer.disconnect();
          setArrival((now) => (now === "waiting" ? "landing" : now));
          timer = window.setTimeout(() => setArrival("here"), LANDING_MS);
        } else if (entry.boundingClientRect.top > window.innerHeight) {
          setArrival("waiting");
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [folding]);

  const settled = arrival === "still" || arrival === "here";

  const open = (index: number) => {
    if (index === active) return;
    setLeaving(active);
    setActive(index);
    setAnnounced(true);
  };

  // The pull is written straight to CSS variables: no render, no animation loop.
  const lean = (event: React.PointerEvent<HTMLDivElement>) => {
    const node = stage.current;
    if (!node || !folding) return;
    if (pull.current?.id === event.pointerId) {
      const dx = event.clientX - pull.current.x;
      node.style.setProperty("--pull", String(Math.max(-1, Math.min(1, dx / PULL_MAX_PX))));
    } else if (event.pointerType === "mouse") {
      const box = node.getBoundingClientRect();
      node.style.setProperty("--tx", ((event.clientX - box.left) / box.width - 0.5).toFixed(3));
      node.style.setProperty("--ty", ((event.clientY - box.top) / box.height - 0.5).toFixed(3));
    }
  };

  const letGo = (event: React.PointerEvent<HTMLDivElement>, turned: boolean) => {
    if (pull.current?.id !== event.pointerId) return;
    const dx = event.clientX - pull.current.x;
    pull.current = null;
    stage.current?.removeAttribute("data-pulled");
    stage.current?.style.setProperty("--pull", "0");
    // Pulled towards the start of the line is "next", as with a page.
    if (turned && Math.abs(dx) > PULL_PX) open(stepNote(active, dx * sign < 0 ? 1 : -1, total));
  };

  const current = reviews[active];

  return (
    <section
      aria-labelledby="reviews-title"
      className="notes"
      style={{ "--tone": tone } as React.CSSProperties}
      data-arrival={arrival}
    >
      <div className="notes-side">
        <h2 id="reviews-title" className="type-display-lg">
          {tPage("reviews")}
        </h2>
        <p className="mt-3 max-w-copy type-body text-muted-foreground">{tPage("sampleReviews")}</p>

        <div className="mt-8 flex items-end gap-4">
          <p className="notes-average">
            <span aria-hidden="true">
              {format.number(summary.average, { minimumFractionDigits: 1 })}
            </span>
            <span className="sr-only">
              {t("average", { average: summary.average, count: summary.count })}
            </span>
          </p>
          <div aria-hidden="true" className="flex flex-col gap-2 pb-1">
            <Stars rating={summary.average} />
            <span className="type-body text-muted-foreground">
              {t("count", { count: summary.count })}
            </span>
          </div>
        </div>

        <ul className="mt-6 flex max-w-80 flex-col gap-2" role="list">
          {summary.spread.map((row, index) => (
            <li key={row.stars} className="flex items-center gap-3 type-body tabular-nums">
              <span className="sr-only">{t("spread", { stars: row.stars, count: row.count })}</span>
              <span aria-hidden="true" className="w-3 font-semibold">
                {format.number(row.stars)}
              </span>
              <span
                aria-hidden="true"
                className="notes-bar"
                style={{ "--share": row.share, "--n": index } as React.CSSProperties}
              />
              <span aria-hidden="true" className="w-3 text-muted-foreground">
                {format.number(row.count)}
              </span>
            </li>
          ))}
        </ul>

        <div className="notes-controls">
          <button
            type="button"
            className="notes-turn"
            aria-label={t("previous")}
            onClick={() => open(stepNote(active, -1, total))}
          >
            <ArrowLeftIcon aria-hidden="true" className="size-5 rtl:rotate-180" />
          </button>
          <button
            type="button"
            className="notes-turn"
            data-next=""
            aria-label={t("next")}
            onClick={() => open(stepNote(active, 1, total))}
          >
            <ArrowRightIcon aria-hidden="true" className="size-5 rtl:rotate-180" />
          </button>
          <p aria-hidden="true" className="ms-2 type-body font-semibold tabular-nums">
            {t("position", { n: active + 1, total })}
          </p>
        </div>
        <p aria-live="polite" className="sr-only">
          {announced && current
            ? `${t("position", { n: active + 1, total })}. ${current.title}. ${current.body}`
            : ""}
        </p>
      </div>

      <div
        ref={stage}
        className="notes-stage"
        onPointerDown={(event) => {
          if (!folding || !settled || !event.isPrimary || event.button !== 0) return;
          if (!(event.target as Element).closest("[data-open='true']")) return;
          pull.current = { id: event.pointerId, x: event.clientX };
          event.currentTarget.setPointerCapture(event.pointerId);
          event.currentTarget.setAttribute("data-pulled", "");
        }}
        onPointerMove={lean}
        onPointerUp={(event) => letGo(event, true)}
        onPointerCancel={(event) => letGo(event, false)}
        onPointerLeave={(event) => {
          event.currentTarget.style.setProperty("--tx", "0");
          event.currentTarget.style.setProperty("--ty", "0");
        }}
      >
        <ol className="notes-table" role="list">
          {reviews.map((review, index) => {
            const isOpen = index === active && settled;
            return (
              <li
                key={review.id}
                className="note"
                // The cover is the button; its click arrives here, as does one on the sheet's edges.
                onClick={
                  folding && !isOpen
                    ? () => {
                        open(index);
                        sheets.current[index]?.focus({ preventScroll: true });
                      }
                    : undefined
                }
                data-open={isOpen}
                data-leaving={index === leaving && !isOpen ? "" : undefined}
                data-cover={COVERS[index % COVERS.length]}
                style={
                  {
                    "--level": levelInPile(index, active, total),
                    "--depth": total - 1,
                    "--n": index,
                  } as React.CSSProperties
                }
              >
                <article
                  ref={(node) => {
                    sheets.current[index] = node;
                  }}
                  tabIndex={-1}
                  className="note-sheet"
                  aria-labelledby={`${review.id}-title`}
                >
                  <div className="note-flap" data-side="top">
                    <div className="note-face note-in" inert={folding && !isOpen}>
                      <Stars
                        rating={review.rating}
                        label={tPage("rating", { rating: review.rating })}
                      />
                      <h3 id={`${review.id}-title`} className="note-title mt-auto">
                        {review.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      className="note-face note-out"
                      inert={!folding || isOpen}
                      aria-label={t("open", { title: review.title, name: review.author })}
                    >
                      <Stars rating={review.rating} />
                      <span aria-hidden="true" className="note-title mt-auto">
                        {review.title}
                      </span>
                    </button>
                  </div>
                  <div className="note-face note-mid" inert={folding && !isOpen}>
                    <p className="note-body">{review.body}</p>
                  </div>
                  <div className="note-flap" data-side="bottom">
                    <div className="note-face note-in" inert={folding && !isOpen}>
                      <div className="mt-auto flex items-center gap-3">
                        <span aria-hidden="true" lang="en" className="note-initial">
                          {review.author.charAt(0)}
                        </span>
                        <div>
                          <p className="type-body font-semibold">
                            {t("reviewer", { name: review.author })}
                          </p>
                          <p className="type-body text-muted-foreground">
                            {format.dateTime(new Date(review.createdAt), {
                              dateStyle: "medium",
                              timeZone: "UTC",
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div aria-hidden="true" className="note-face note-out" />
                  </div>
                  <div aria-hidden="true" className="note-face note-back" />
                </article>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/** Five stars, filled as far as the rating goes. Decorative unless it has a label. */
function Stars({ rating, label }: { rating: number; label?: string }) {
  return (
    <span className="notes-stars">
      {label ? <span className="sr-only">{label}</span> : null}
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} aria-hidden="true" className="relative">
          <StarIcon className="size-[1em] opacity-30" strokeWidth={1.5} />
          <span
            className="notes-star-fill"
            style={{ "--fill": Math.max(0, Math.min(1, rating - star + 1)) } as React.CSSProperties}
          >
            <StarIcon className="size-[1em] fill-current" strokeWidth={1.5} />
          </span>
        </span>
      ))}
    </span>
  );
}
