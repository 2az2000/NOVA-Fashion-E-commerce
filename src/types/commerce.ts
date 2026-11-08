/**
 * Shared commerce primitives. Catalogue models live in `types/catalog.ts` (D-019); the
 * milestone-1 `Product` was retired when the homepage moved onto the catalogue (D-025).
 */

export type CurrencyCode = "USD" | "EUR";

export interface Money {
  /** Integer amount in minor units (cents). */
  amountMinor: number;
  currency: CurrencyCode;
}

/** A file-backed image as `next/image` needs it (see `ConceptImage`). */
export interface MediaAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** True for concept renders / temporary imagery — must be labelled in UI. */
  isConcept: boolean;
}
