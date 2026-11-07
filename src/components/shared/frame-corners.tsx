import { cn } from "@/lib/utils";

/**
 * Viewfinder corners (DESIGN.md §5.1). Decorative; sits inside a `relative` parent.
 * Corners extend on hover of the nearest `group/frame` ancestor.
 */
export function FrameCorners({
  className,
  tone = "metal",
}: {
  className?: string;
  tone?: "metal" | "accent";
}) {
  const color = tone === "accent" ? "border-accent" : "border-metal/60";
  const base = cn(
    "absolute size-3 transition-[width,height,border-color] duration-300 ease-out-soft",
    "group-focus-within/frame:size-5 group-hover/frame:size-5",
    color,
  );
  return (
    <span aria-hidden="true" className={cn("pointer-events-none absolute inset-0 z-10", className)}>
      <span className={cn(base, "start-0 top-0 border-s border-t")} />
      <span className={cn(base, "end-0 top-0 border-e border-t")} />
      <span className={cn(base, "start-0 bottom-0 border-s border-b")} />
      <span className={cn(base, "end-0 bottom-0 border-e border-b")} />
    </span>
  );
}
