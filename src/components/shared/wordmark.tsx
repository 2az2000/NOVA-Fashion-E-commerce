import { cn } from "@/lib/utils";

/** NØVA wordmark set in the display face. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span dir="ltr" className={cn("font-display font-extrabold tracking-[-0.05em]", className)}>
      NØVA
    </span>
  );
}
