const CACHE_NAME = "pandawa-pwa-20261205-015709";
const STATIC_ASSETS = [
  "/pandawa-app/manifest.json",
  "/pandawa-app/logo.png"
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
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;

  // Abaikan request non-GET, API Google Apps Script, dan pengecekan versi
  if (
    req.method !== "GET" ||
    req.url.includes("script.google.com") ||
    req.url.includes("googleusercontent.com") ||
    req.url.includes("version.json")
  ) {
    return;
  }

  // Untuk halaman utama (HTML), paksa ambil langsung dari server tanpa HTTP cache browser
  if (req.mode === "navigate" || req.destination === "document") {
    event.respondWith(
      fetch(req, { cache: "no-store" })
        .then((res) => {
          const resClone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Aset statis (logo, manifest, ikon)
  event.respondWith(
    fetch(req)
      .then((res) => {
        const resClone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
        return res;
      })
      .catch(() => caches.match(req))
  );
});