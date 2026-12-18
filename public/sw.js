/* VoltShop service worker: makes the store installable and usable on weak or no network. */
const VERSION = "v4";
const STATIC_CACHE = `static-${VERSION}`;
const PAGE_CACHE = `pages-${VERSION}`;
const IMAGE_CACHE = `images-${VERSION}`;
// Store pages live under their language: /en/… and /rw/…
const OFFLINE_URLS = { en: "/en/offline", rw: "/rw/offline", fr: "/fr/offline" };
const PRECACHE = [...Object.values(OFFLINE_URLS), "/icons/icon-192.png", "/icons/icon-512.png"];
const MAX_IMAGES = 150;
const MAX_PAGES = 40;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGE_CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => ![STATIC_CACHE, PAGE_CACHE, IMAGE_CACHE].includes(k)).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache the admin portal, APIs (except images) or checkout flows.
  const lang = url.pathname.match(/^\/(en|rw|fr)(?=\/|$)/)?.[1] ?? "en";
  const page = url.pathname.replace(/^\/(en|rw|fr)(?=\/|$)/, "") || "/";
  if (
    url.pathname.startsWith("/admin") ||
    page.startsWith("/order") ||
    page.startsWith("/checkout") ||
    (url.pathname.startsWith("/api/") && !url.pathname.startsWith("/api/uploads/"))
  ) {
    return;
  }

  // Hashed build assets never change: cache first.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((res) => {
            if (res.ok) caches.open(STATIC_CACHE).then((c) => c.put(request, res.clone()));
            return res;
          }),
      ),
    );
    return;
  }

  // Product images: show cached copy instantly, refresh in the background.
  if (
    url.pathname.startsWith("/_next/image") ||
    url.pathname.startsWith("/api/uploads/") ||
    url.pathname.startsWith("/seed/") ||
    url.pathname.startsWith("/icons/")
  ) {
    event.respondWith(
      caches.open(IMAGE_CACHE).then(async (cache) => {
        const hit = await cache.match(request);
        const network = fetch(request)
          .then((res) => {
            if (res.ok) {
              cache.put(request, res.clone());
              trim(IMAGE_CACHE, MAX_IMAGES);
            }
            return res;
          })
          .catch(() => hit);
        return hit || network;
      }),
    );
    return;
  }

  // Pages: try the network, fall back to the last copy, then the offline page.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(PAGE_CACHE).then((c) => c.put(request, copy).then(() => trim(PAGE_CACHE, MAX_PAGES)));
          }
          return res;
        })
        .catch(
          async () =>
            (await caches.match(request)) ||
            (await caches.match(OFFLINE_URLS[lang])),
        ),
    );
  }
});

// Push notifications (deals, order updates). Send them from your server with web-push.
self.addEventListener("push", (event) => {
  let data = { title: "VoltShop", body: "You have a new update", url: "/" };
  try {
    data = { ...data, ...event.data.json() };
  } catch {}
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icons/icon-192.png",
      badge: "/icons/badge-96.png",
      data: { url: data.url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(event.notification.data?.url || "/"));
});
