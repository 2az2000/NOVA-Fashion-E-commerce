import { createNavigation } from "next-intl/navigation";

import { routing } from "./routing";

/**
 * Locale-aware navigation APIs. Use these instead of `next/link` / `next/navigation` so every
 * internal URL keeps the active locale (enforced by ESLint `no-restricted-imports`).
 */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
