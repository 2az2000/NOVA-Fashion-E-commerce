/** First focusable element on every page (ACCESSIBILITY.md §1). */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="fixed start-4 top-4 z-[100] -translate-y-24 bg-foreground px-4 py-3 type-label text-background transition-transform focus-visible:translate-y-0"
    >
      Skip to content
    </a>
  );
}
