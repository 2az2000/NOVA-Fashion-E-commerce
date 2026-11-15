import { getProductAvailability } from "@/features/catalog/lib/availability";
import { cardImages } from "@/features/catalog/lib/gallery";
import type { Product } from "@/types/catalog";
import type { EditPiece, EditPlacement, EditRole, TheEdit } from "@/types/content";
import type { MediaImageData } from "@/types/media";

/**
 * Selection rules for the homepage "The Edit" (DESIGN.md "The Edit"). The editor's pieces are data;
 * these pure functions decide what is actually shown: a piece must be photographed and in stock
 * (the lead piece may be sold out, since the photograph depends on it), a missing partner is
 * replaced by the newest qualifying piece of the same collection, and the edit never exceeds four.
 */

export const EDIT_LIMIT = 4;

export interface EditSpec {
  productSlug: string;
  role: EditRole;
}

export interface EditSelection {
  product: Product;
  role: EditRole;
}

const photographed = (product: Product): boolean =>
  cardImages(product, undefined).primary !== undefined;

/** A partner must be photographed and purchasable; the lead only has to be photographed. */
function qualifies(product: Product, role: EditRole): boolean {
  if (!photographed(product)) return false;
  return role === "piece" || getProductAvailability(product) !== "sold_out";
}

const newestFirst = (a: Product, b: Product): number => b.createdAt.localeCompare(a.createdAt);

/**
 * Picks the pieces in editor order. A partner that fails the rules is replaced, in place, by the
 * newest photographed, in-stock piece of one of its collections that the edit does not already use
 * (the editor's own picks are reserved, so a stand-in never duplicates a later slot). A lead that
 * fails is simply dropped: nothing stands in for the piece the photograph shows.
 */
export function selectEditPieces(specs: EditSpec[], products: Product[]): EditSelection[] {
  const bySlug = new Map(products.map((product) => [product.slug, product]));
  const reserved = new Set(specs.map((spec) => spec.productSlug));
  const newest = [...products].sort(newestFirst);
  const used = new Set<string>();
  const picks: EditSelection[] = [];

  for (const spec of specs) {
    if (picks.length >= EDIT_LIMIT) break;
    const own = bySlug.get(spec.productSlug);
    if (own && qualifies(own, spec.role)) {
      if (!used.has(own.id)) {
        used.add(own.id);
        picks.push({ product: own, role: spec.role });
      }
      continue;
    }
    if (spec.role === "piece") continue;

    // Same collection as the piece being replaced; if that piece is gone, as the other picks.
    const scope = new Set(
      own
        ? own.collectionIds
        : specs.flatMap((s) => bySlug.get(s.productSlug)?.collectionIds ?? []),
    );
    const standIn = newest.find(
      (candidate) =>
        !reserved.has(candidate.slug) &&
        !used.has(candidate.id) &&
        qualifies(candidate, "styled") &&
        candidate.collectionIds.some((id) => scope.has(id)),
    );
    if (standIn) {
      used.add(standIn.id);
      picks.push({ product: standIn, role: spec.role });
    }
  }
  return picks;
}

const PLACEMENTS: Record<number, EditPlacement[]> = {
  1: ["start-both"],
  2: ["start-both", "end-both"],
  3: ["start-both", "end-top", "end-bottom"],
  4: ["start-top", "start-bottom", "end-top", "end-bottom"],
};

/** One card on a rail is centred between the two rows; four are paired by row. */
export function placeEditCards(count: number): EditPlacement[] {
  return PLACEMENTS[Math.min(Math.max(count, 1), EDIT_LIMIT)] ?? [];
}

/**
 * Labels above the cards: the lead is "The piece", the last of two or more partners "Complete the
 * look", every other partner "Styled with". The editor's roles only decide which pick is the lead.
 */
export function labelRoles(count: number, hasLead: boolean): EditRole[] {
  const partners = hasLead ? count - 1 : count;
  const roles = Array.from({ length: partners }, (_, index): EditRole => {
    return partners >= 2 && index === partners - 1 ? "complete" : "styled";
  });
  return hasLead ? ["piece", ...roles] : roles;
}

/** Oldest and newest `createdAt` of the pieces shown (ISO strings). */
export function editDateRange(products: Product[]): { from: string; to: string } | null {
  const times = products
    .map((product) => ({ iso: product.createdAt, time: Date.parse(product.createdAt) }))
    .filter((entry) => Number.isFinite(entry.time))
    .sort((a, b) => a.time - b.time);
  const first = times[0];
  const last = times[times.length - 1];
  return first && last ? { from: first.iso, to: last.iso } : null;
}

/**
 * "15 – 22 October 2026" in the reader's locale and calendar. Computed in UTC so a date never
 * slips a day with the server's time zone; a single day collapses to one date.
 */
export function formatEditRange(range: { from: string; to: string }, intlLocale: string): string {
  const format = new Intl.DateTimeFormat(intlLocale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return format.formatRange(new Date(range.from), new Date(range.to));
}

export interface BuildEditInput {
  specs: EditSpec[];
  statement: string;
  /** Listed products. */
  products: Product[];
  /** The look photograph the lead piece is worn in; `undefined` when it is not available. */
  look: MediaImageData | undefined;
}

/**
 * Builds the edit, or `null` when fewer than two pieces qualify (the homepage then shows the plain
 * new-arrivals rail). With the look photograph the lead piece keeps its card; without it the first
 * piece's own photograph takes the centre and its card is removed from the rails.
 */
export function buildEdit({ specs, statement, products, look }: BuildEditInput): TheEdit | null {
  const picks = selectEditPieces(specs, products);
  const [first] = picks;
  if (!first || picks.length < 2) return null;
  const hasLead = first.role === "piece";

  let lead: TheEdit["lead"];
  let cards = picks;
  if (hasLead && look) {
    lead = { image: look, subject: first.product.name };
  } else {
    const image = cardImages(first.product, undefined).primary;
    if (!image) return null;
    lead = { image };
    cards = picks.slice(1);
  }

  const withLead = hasLead && look !== undefined;
  const roles = labelRoles(cards.length, withLead);
  const places = placeEditCards(cards.length);
  const pieces: EditPiece[] = cards.flatMap((card, index) => {
    const role = roles[index];
    const placement = places[index];
    return role && placement ? [{ product: card.product, role, placement }] : [];
  });

  const dateRange = editDateRange(picks.map((pick) => pick.product));
  if (!dateRange) return null;
  return { statement, lead, pieces, dateRange };
}
