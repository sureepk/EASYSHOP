/* sw.js — Service Worker: offline support + installability.
   Strategy: cache the app shell on install; serve cache-first, refresh in
   background. Bump CACHE_VERSION whenever you upload new files. */
const CACHE_VERSION = "easyshop-v1";
const APP_SHELL = [
  "./",
  "./index.html",
  "./logo.svg",
  "./manifest.webmanifest",
  "./config.js",
  "./css/styles.css",
  "./js/icons.js",
  "./js/utils.js",
  "./js/calc.js",
  "./js/db.js",
  "./js/auth.js",
  "./js/products.js",
  "./js/settings.js",
  "./js/app.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/icon-180.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE_VERSION)
      .then((c) => c.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET") return;
  if (request.url.includes("supabase.co") || request.url.includes("/functions/")) return;

  e.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      const network = fetch(request)
        .then((res) => {
          if (res && res.status === 200 && new URL(request.url).origin === self.location.origin) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(() => cached || caches.match("./index.html"));
      return cached || network;
    })
  );
});
