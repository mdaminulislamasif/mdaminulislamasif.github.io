/**
 * OMNIWORK ARENA — ULTRA-FAST ZERO-LAG SERVICE WORKER (sw.js v62.0.0)
 * Strategy:
 *  - Navigation (index.html): Network-First with fast 2000ms timeout fallback to cache
 *  - Versioned Static Assets (?v=62.0.0 JS/CSS) & Images: Cache-First (0ms instant reload!)
 *  - External APIs & /api/*: Network-Only (never stale)
 *  - Lightweight Install: Pre-caches only critical shell (no 59-file install storm!)
 */
const CACHE_NAME = "omniwork-arena-v62.0.0";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./themes.css?v=62.0.0",
  "./styles.css?v=62.0.0",
  "./antigravity-motion.css?v=62.0.0",
  "./assets/images/brand-emblem-pro.jpg",
  "./assets/images/hero-arena-banner.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

function fetchWithTimeout(req, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    fetch(req)
      .then((res) => { clearTimeout(timer); resolve(res); })
      .catch((err) => { clearTimeout(timer); reject(err); });
  });
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.endsWith("/version.json")) return;

  // 1. HTML Navigation: Network-First with fast 2000ms timeout so updates arrive immediately & slow networks never hang
  const isNav = req.mode === "navigate" || url.pathname === "/" || url.pathname.endsWith("/index.html");
  if (isNav) {
    event.respondWith(
      fetchWithTimeout(req, 2000)
        .then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone));
          }
          return res;
        })
        .catch(() => caches.match(req).then((c) => c || caches.match("./index.html")))
    );
    return;
  }

  // 2. Versioned Static Assets (?v=...) & Images: Cache-First for ~0ms instant reload!
  const isStaticAsset =
    url.searchParams.has("v") ||
    url.pathname.includes("/assets/images/") ||
    url.pathname.endsWith(".svg") ||
    url.pathname.endsWith(".woff2");

  if (isStaticAsset) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone));
          }
          return res;
        });
      })
    );
    return;
  }

  // 3. Other local files (JSON, unversioned assets): Stale-While-Revalidate
  event.respondWith(
    caches.match(req).then((cached) => {
      const netFetch = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone));
          }
          return res;
        })
        .catch(() => cached);
      return cached || netFetch;
    })
  );
});
