import { cn } from "@/lib/utils";

/**
 * NØVA wordmark set in the display face. The slashed Ø is its own span (`wm-o`) so a parent can
 * animate it (the header turns it on hover); on its own it is plain text.
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span dir="ltr" className={cn("font-display font-extrabold tracking-[-0.05em]", className)}>
      N<span className="wm-o">Ø</span>VA
    </span>
  );
}
