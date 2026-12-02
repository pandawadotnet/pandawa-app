const CACHE_NAME = "pandawa-pwa-v1";
const STATIC_ASSETS = [
  "/pandawa-app/",
  "/pandawa-app/index.html",
  "/pandawa-app/manifest.json"
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  // Lewati request API Google Apps Script agar data selalu real-time
  if (event.request.url.includes("script.google.com") || event.request.url.includes("googleusercontent.com")) {
    return;
  }

  // Network-first untuk HTML agar update GitHub langsung terbaca
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const resClone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, resClone));
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
