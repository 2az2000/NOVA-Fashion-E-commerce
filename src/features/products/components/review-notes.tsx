"use client";

import { StarIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type * as React from "react";

import type { Review } from "@/types/catalog";

import type { DossierView } from "../lib/dossier";
import { summariseRatings } from "../lib/notes";
import { ViewPhoto } from "./falling-photo";

/** These match the media queries in notes.css. Without FOLDING every note lies open in a grid. */
const FOLDING = "(prefers-reduced-motion: no-preference)";
/** Room and a mouse: the cards lie in a fan. Otherwise they are a row to swipe. */
const FAN = "(width >= 64rem) and (hover: hover)";
/** The cards have been dealt by then. */
const DEAL_MS = 1100;
const COVERS = ["tone", "lime", "ink", "amber", "flame"] as const;

/** `still`: the server's markup. `waiting`: below the window, not dealt yet. */
type Arrival = "still" | "waiting" | "dealing" | "here";

function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/**
 * Reviews as folded notes (D-056): photographs of the product lie in a crooked, overlapping fan, each
 * with a note folded over its lower part. The one under the mouse, in focus or in the middle of the
 * swiped row squares up and its note unfolds downwards. All movement is CSS (notes.css); this
 * component only says which note is open. The full text is in the document at all times.
 */
export function ReviewNotes({
  reviews,
  views,
  tone,
}: {
  reviews: Review[];
  /** One per review. */
  views: DossierView[];
  tone: string;
}) {
  const t = useTranslations("ReviewNotes");
  const tPage = useTranslations("ProductPage");
  const format = useFormatter();
  const folding = useMedia(FOLDING);
  const fan = useMedia(FAN);
  const summary = summariseRatings(reviews.map((review) => review.rating));

  const [open, setOpen] = useState<number | null>(null);
  const [arrival, setArrival] = useState<Arrival>("still");
  const row = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const node = row.current;
    if (!node || !folding) return;
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          observer.disconnect();
          setArrival((now) => (now === "waiting" ? "dealing" : now));
          timer = window.setTimeout(() => setArrival("here"), DEAL_MS);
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

  // Without a mouse the note in the middle of the row is the open one.
  useEffect(() => {
    const node = row.current;
    if (!node || !folding || fan || arrival !== "here") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const middle = entries.find((entry) => entry.isIntersecting);
        if (middle) setOpen(Number((middle.target as HTMLElement).dataset.index));
      },
      { root: node, rootMargin: "0px -49% 0px -49%" },
    );
    for (const card of node.children) observer.observe(card);
    return () => observer.disconnect();
  }, [folding, fan, arrival]);

  const reach = (index: number, card: HTMLElement) => {
    setOpen(index);
    if (!fan) card.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  };

  return (
    <section
      aria-labelledby="reviews-title"
      className="notes"
      style={{ "--tone": tone, "--count": reviews.length } as React.CSSProperties}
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
      </div>

      <ol ref={row} className="notes-row" role="list" data-count={reviews.length}>
        {reviews.map((review, index) => {
          const view = views[index];
          const isOpen = index === open;
          return (
            <li
              key={review.id}
              className="note"
              data-index={index}
              data-open={isOpen}
              data-side={open === null || isOpen ? undefined : index < open ? "before" : "after"}
              data-cover={COVERS[index % COVERS.length]}
              style={{ "--n": index } as React.CSSProperties}
              onPointerEnter={(event) => {
                if (fan && event.pointerType === "mouse") setOpen(index);
              }}
              onPointerLeave={(event) => {
                if (fan && event.pointerType === "mouse") setOpen(null);
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") setOpen(null);
              }}
            >
              <article className="note-card" aria-labelledby={`${review.id}-title`}>
                <div className="note-print">
                  <div className="note-photo">{view ? <ViewPhoto view={view} silent /> : null}</div>
                  <div className="note-name">
                    <h3 id={`${review.id}-title`} className="note-title">
                      {review.title}
                    </h3>
                    <Stars
                      rating={review.rating}
                      label={tPage("rating", { rating: review.rating })}
                    />
                  </div>
                </div>

                <span aria-hidden="true" className="note-sticker">
                  {format.number(review.rating)}
                  <StarIcon className="size-[0.85em] fill-current" strokeWidth={1.5} />
                </span>

                <div className="note-leaf">
                  <div className="note-face note-in">
                    <p className="note-body">{review.body}</p>
                  </div>
                  <div aria-hidden="true" className="note-face note-out">
                    <span className="note-title">{review.title}</span>
                    <span className="note-excerpt">{review.body}</span>
                  </div>
                  <div className="note-tail">
                    <div className="note-face note-in">
                      <span aria-hidden="true" lang="en" className="note-initial">
                        {review.author.charAt(0)}
                      </span>
                      <div>
                        <p className="font-semibold">{t("reviewer", { name: review.author })}</p>
                        <p className="text-muted-foreground">
                          {format.dateTime(new Date(review.createdAt), {
                            dateStyle: "medium",
                            timeZone: "UTC",
                          })}
                        </p>
                      </div>
                    </div>
                    <div aria-hidden="true" className="note-face note-out" />
                  </div>
                </div>

                <button
                  type="button"
                  className="note-open"
                  aria-expanded={isOpen}
                  aria-label={t("open", { title: review.title, name: review.author })}
                  onClick={(event) => reach(index, event.currentTarget)}
                  onFocus={(event) => {
                    if (event.currentTarget.matches(":focus-visible"))
                      reach(index, event.currentTarget);
                  }}
                  onBlur={() => {
                    if (fan) setOpen(null);
                  }}
                />
              </article>
            </li>
          );
        })}
      </ol>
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
