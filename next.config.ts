import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // better-sqlite3 and sharp are native modules: keep them out of the bundle.
  serverExternalPackages: ["better-sqlite3", "sharp"],
  images: {
    // Product images are served from our own /api/uploads route and /seed.
    localPatterns: [{ pathname: "/api/uploads/**" }, { pathname: "/seed/**" }],
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    // Admins upload several product photos at once.
    serverActions: { bodySizeLimit: "25mb" },
    proxyClientMaxBodySize: "25mb",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        // The service worker must never be cached by the browser's HTTP cache.
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default nextConfig;
