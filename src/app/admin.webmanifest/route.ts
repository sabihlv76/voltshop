import { store } from "@/lib/config";

/**
 * Manifest for the admin app (installed separately from the store app).
 * Linked only from admin pages; the app still needs the admin password to open anything.
 */
export function GET() {
  const manifest = {
    id: "/admin",
    name: `${store.name} Admin`,
    short_name: `${store.name} Admin`,
    description: `Products, orders and alerts for ${store.name}.`,
    start_url: "/admin?source=pwa",
    scope: "/admin",
    display: "standalone",
    background_color: "#0B1220",
    theme_color: "#0B1220",
    categories: ["business", "productivity"],
    icons: [
      { src: "/icons/admin-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/admin-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/admin-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Add product", url: "/admin/products/new", icons: [{ src: "/icons/admin-192.png", sizes: "192x192" }] },
      { name: "Orders", url: "/admin/orders", icons: [{ src: "/icons/admin-192.png", sizes: "192x192" }] },
    ],
  };
  return new Response(JSON.stringify(manifest), {
    headers: { "content-type": "application/manifest+json", "cache-control": "public, max-age=3600" },
  });
}
