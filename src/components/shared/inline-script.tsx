/**
 * Inline script that runs during HTML parsing, before first paint (Next.js guide
 * "Preventing flash before hydration"). `type` flips on the client so React does not warn
 * about rendering a <script>; suppressHydrationWarning accepts the difference.
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
