import { cn } from "@/lib/utils";

/** NØVA wordmark set in the display face; the slashed O is the brand's single glyph motif. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-display font-semibold tracking-[-0.04em] uppercase", className)}>
      N<span className="text-accent">Ø</span>VA
    </span>
  );
}
