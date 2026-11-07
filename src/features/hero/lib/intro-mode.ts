import type { IntroMode } from "@/config/motion";

declare global {
  interface Window {
    /** Set by the hero controller; cancels the pre-paint failsafe. */
    __novaIntroStarted?: boolean;
  }
}

export const INTRO_FAILSAFE_MS = 4000;

/**
 * Pre-paint bootstrap (DECISION_LOG D-012), injected via <InlineScript>. Resolves the intro mode
 * from ?intro=1|0, prefers-reduced-motion and the first-visit flag, and writes html[data-intro].
 * If the hero controller never starts (JS failure, very slow network) the attribute is removed
 * after INTRO_FAILSAFE_MS so content can never stay hidden.
 */
export function introBootstrapScript(storageKey: string): string {
  return `(function(){try{var d=document.documentElement,q=new URLSearchParams(location.search).get("intro"),r=matchMedia("(prefers-reduced-motion: reduce)").matches,s=null;try{s=localStorage.getItem(${JSON.stringify(storageKey)})}catch(e){}var m=q==="1"?"full":(q==="0"||r)?"static":s?"quick":"full";if(m!=="static")d.setAttribute("data-intro",m);setTimeout(function(){if(!window.__novaIntroStarted)d.removeAttribute("data-intro")},${INTRO_FAILSAFE_MS})}catch(e){}})();`;
}

/** Mode as decided pre-paint. Missing attribute (static, failsafe fired, soft navigation) = static. */
export function readIntroMode(): IntroMode {
  const value = document.documentElement.getAttribute("data-intro");
  return value === "full" || value === "quick" ? value : "static";
}
