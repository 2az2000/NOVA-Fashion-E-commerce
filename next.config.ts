import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Aliases `next-intl/config` to src/i18n/request.ts (DECISION_LOG D-017).
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // Next 16.4 defaults for new apps (see docs/DECISION_LOG.md D-001).
  cacheComponents: true,
  partialPrefetching: true,
  reactStrictMode: true,
  experimental: {
    // Two root layouts (`[locale]`, `studio`) and no top-level layout → a global 404 is needed
    // for URLs outside any root layout (DECISION_LOG D-021).
    globalNotFound: true,
  },
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // Dark, gradient-heavy concept renders band at low quality; 80 for grids, 90 for hero/poster.
    qualities: [80, 90],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
