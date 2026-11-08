import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SkipLink } from "@/components/layout/skip-link";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import { StoreHydrator } from "@/features/cart/components/store-hydrator";
import { IntroRouteGuard } from "@/features/hero/components/intro-route-guard";

/** Storefront chrome. Checkout gets its own focused chrome in `(checkout)` (ROUTES_AND_FLOWS). */
export default function StoreLayout({ children }: LayoutProps<"/[locale]">) {
  return (
    <>
      <SkipLink />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter />
      <SmoothScroll />
      <StoreHydrator />
      <IntroRouteGuard />
    </>
  );
}
