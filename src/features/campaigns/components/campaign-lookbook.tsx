import type { Campaign } from "@/types/content";

import { LookbookTrack } from "./lookbook-track";

/** Ø5 — Lookbook "Signal": the film strip (ART_DIRECTION.md section treatments). */
export function CampaignLookbook({ campaign }: { campaign: Campaign }) {
  return (
    <section
      id="lookbook"
      tabIndex={-1}
      aria-labelledby="lookbook-title"
      className="relative bg-background outline-none"
    >
      <LookbookTrack campaign={campaign} />
    </section>
  );
}
