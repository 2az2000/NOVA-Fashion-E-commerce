import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next 16.4 defaults for new apps (see docs/DECISION_LOG.md D-001).
  cacheComponents: true,
  partialPrefetching: true,
  reactStrictMode: true,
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

export default nextConfig;
