// Simple offline cache so the app works with spotty island reception.
const CACHE = "kw-wedding-v109";
const FILES = ["./", "index.html", "styles.css", "app.js", "config.js", "props.js", "props2.js", "filters.js", "manifest.webmanifest", "vendor/leaflet/leaflet.js", "vendor/jspdf/jspdf.umd.min.js", "hunt.enc.json", "vendor/leaflet/leaflet.css", "assets/qr-venmo.jpg", "assets/qr-cashapp.jpg", "assets/couple.jpg", "assets/photos/hogs.jpg", "assets/photos/cruise.jpg", "assets/photos/pier.jpg", "assets/photos/tux.jpg", "assets/photos/balcony.jpg", "assets/filters/argyle.webp", "assets/winners/legend.jpg", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-180.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Network first (so edits show up), fall back to cache offline.
// Never cache failures, and never cache the hunt key (it must be re-checked every time).
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || /hunt-key\.txt$|\.mp3$/.test(new URL(e.request.url).pathname)) return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok && res.type === "basic") { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request))
  );
});
