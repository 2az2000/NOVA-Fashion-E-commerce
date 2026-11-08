import createMiddleware from "next-intl/middleware";

import { routing } from "./i18n/routing";

/** Next 16 proxy (formerly middleware): locale negotiation, prefix redirects, cookie. */
export default createMiddleware(routing);

export const config = {
  // Everything except API, Next internals, and files with an extension.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
