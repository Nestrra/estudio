// Service worker: cachea la app para que funcione offline.
// Sube la versión cuando cambies archivos para forzar actualización.
const CACHE = "estudio-v4";
const ASSETS = [
  "./", "index.html", "css/styles.css",
  "js/registry.js", "js/widgets.js", "js/pyrunner.js", "js/app.js",
  "manifest.webmanifest", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network-first para la app (los archivos de courses/ se cachean al visitarlos).
// Pyodide (CDN) se cachea también para que Python funcione offline después del primer uso.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok || res.type === "opaque") {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
