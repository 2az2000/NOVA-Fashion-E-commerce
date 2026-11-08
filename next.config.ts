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
    // The only root layout is under `[locale]`, so URLs outside it need a global 404 (D-021).
    globalNotFound: true,
  },
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // 80 for grids, 90 for the hero and enlarged product photographs.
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
