import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Off: every route renders per request in the visitor's language (cookie `ah_locale`, read in the root layout).
  cacheComponents: false,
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
