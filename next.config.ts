import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Native and WebAssembly modules: load them from node_modules instead of bundling them.
  serverExternalPackages: ["sharp", "@electric-sql/pglite"],
  images: {
    // Product images: uploaded to Vercel Blob, or served from our own /api/uploads route; samples in /seed.
    localPatterns: [{ pathname: "/api/uploads/**" }, { pathname: "/seed/**" }],
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com", pathname: "/products/**" }],
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    // Without DATABASE_URL the store uses PGlite, a database only one process may open:
    // build pages in a single worker then. With a real Postgres server, build in parallel.
    ...(process.env.DATABASE_URL || process.env.POSTGRES_URL ? {} : { cpus: 1 }),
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
