import { cn } from "@/lib/utils";

/** NØVA wordmark set in the display face. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span dir="ltr" className={cn("font-display font-medium tracking-[0.08em]", className)}>
      NØVA
    </span>
  );
}
