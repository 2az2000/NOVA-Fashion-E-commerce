/**
 * The only GSAP entry point (MOTION.md §2). Plugins are registered exactly once, client-side.
 * Import { gsap, ScrollTrigger, SplitText, useGSAP } from here — never from "gsap" directly.
 */
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
