import { TechLabel } from "@/components/shared/tech-label";

/**
 * The shop's masthead (D-037): a slim title and brief with the size of the catalogue set as a ghost
 * numeral, so the page opens on the list instead of on a picture. Server-rendered and still.
 */
export function ShopMasthead({
  kicker,
  title,
  description,
  count,
}: {
  kicker: string;
  title: string;
  description: string;
  /** Already formatted for the locale. */
  count: string;
}) {
  return (
    <header className="relative overflow-hidden">
      <span aria-hidden="true" className="shop-numeral">
        {count}
      </span>
      <div className="relative nv-grid gap-y-4 pt-[calc(var(--nv-header-h)+clamp(1rem,3vw,2rem))] pb-6 lg:pb-8">
        <TechLabel as="p" className="col-span-full animate-rise">
          {kicker}
        </TechLabel>
        <h1 className="col-span-full parallax-mask type-display-xl">
          <span>{title}</span>
        </h1>
        <p className="col-span-full max-w-copy animate-rise text-muted-foreground [animation-delay:240ms] lg:col-span-6">
          {description}
        </p>
      </div>
    </header>
  );
}
