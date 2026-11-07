import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SkipLink } from "@/components/layout/skip-link";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import { InlineScript } from "@/components/shared/inline-script";
import { motion } from "@/config/motion";
import { introBootstrapScript } from "@/features/hero/lib/intro-mode";

/** Storefront chrome. The studio route lives outside this group (no header/footer). */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {/* Runs before first paint: decides the intro mode (DECISION_LOG D-012). */}
      <InlineScript html={introBootstrapScript(motion.intro.storageKey)} />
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
