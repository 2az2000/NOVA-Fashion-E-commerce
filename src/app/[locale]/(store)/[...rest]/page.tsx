import { notFound } from "next/navigation";

/** Unknown paths under a valid locale render the localised store 404 (next-intl pattern). */
export default function CatchAll() {
  notFound();
}
