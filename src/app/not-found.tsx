import Link from "next/link";

import { TechLabel } from "@/components/shared/tech-label";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-svh flex-col items-start justify-end gap-8 px-page pb-16">
      <TechLabel index="404">Signal lost</TechLabel>
      <h1 className="type-display-xl">Nothing in this hall.</h1>
      <Link href="/" className={buttonVariants({ variant: "signal" })}>
        Return to NØVA
      </Link>
    </main>
  );
}
