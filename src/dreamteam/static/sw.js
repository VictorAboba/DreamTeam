/* Only a versioned, fixed set of public static assets is cached. Session HTML, APIs and workspace data never are. */
const VERSION = "1";
const CACHE_PREFIX = "dreamteam-static-";
const CACHE_NAME = CACHE_PREFIX + VERSION;
const STATIC_PATHS = new Set([
  "/static/app.js",
  "/static/folders.js",
  "/static/highlight.js",
  "/static/home.css",
  "/static/home.js",
  "/static/icons.css",
  "/static/markdown.js",
  "/static/offline.html",
  "/static/pwa-192.png",
  "/static/pwa-512.png",
  "/static/pwa.js",
  "/static/skills.js",
  "/static/style.css",
  "/static/traces.css",
  "/static/traces.js",
]);
const versioned = (path) => `${path}?v=${VERSION}`;
const PRECACHE = Array.from(STATIC_PATHS, versioned);
const OFFLINE_URL = versioned("/static/offline.html");

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map((key) => caches.delete(key)),
  )).then(() => self.clients.claim()));
});

function staticCacheKey(url) {
  if (url.origin !== self.location.origin || !STATIC_PATHS.has(url.pathname)) return null;
  if (url.search && url.search !== `?v=${VERSION}`) return null;
  return versioned(url.pathname);
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first navigation returns the live response directly and never writes it to a cache.
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        return await fetch(request);
      } catch (error) {
        return (await caches.match(OFFLINE_URL)) || Response.error();
      }
    })());
    return;
  }

  const key = staticCacheKey(url);
  if (key) event.respondWith(caches.match(key).then((response) => response || fetch(key)));
});
