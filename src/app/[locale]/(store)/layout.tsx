import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SkipLink } from "@/components/layout/skip-link";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import { InlineScript } from "@/components/shared/inline-script";
import { introBootstrapScript } from "@/features/hero/lib/intro-mode";
import { storageKeys } from "@/lib/browser-store";

/** Storefront chrome. Checkout gets its own focused chrome in `(checkout)` (ROUTES_AND_FLOWS). */
export default function StoreLayout({ children }: LayoutProps<"/[locale]">) {
  return (
    <>
      {/* Runs before first paint: decides the intro mode (DECISION_LOG D-012). */}
      <InlineScript html={introBootstrapScript(storageKeys.intro)} />
      <SkipLink />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter />
      <SmoothScroll />
    </>
  );
}
