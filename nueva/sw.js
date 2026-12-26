/* Service worker: la app funciona sin conexión.
   - Archivos de la app: red primero (así siempre ves la última versión) y, si no hay red, la copia guardada.
   - Fuentes de Google: copia guardada primero.
   - La API de GitHub (sincronización) nunca se cachea. */
const CACHE = "alquileres-3d-v13";
const APP = ["./", "index.html", "manifest.webmanifest", "../icons/logo.svg", "../icons/icon-192.png",
  "../icons/icon-512.png", "../icons/apple-touch-icon.png", "../icons/favicon-32.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(APP)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k.startsWith("alquileres-3d-")).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname === "api.github.com" || url.hostname.endsWith("githubusercontent.com")) return;
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res;
    })));
    return;
  }
  if (url.origin !== location.origin) return;
  if (url.pathname.endsWith(".mp4")) return; // los vídeos los gestiona el navegador
  /* los dibujos no cambian: se guardan y no se vuelven a pedir */
  if (url.pathname.includes("/nueva/img10/")) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; })));
    return;
  }
  /* siempre se pregunta al servidor (sin caché del navegador) para ver los cambios al momento */
  e.respondWith(fetch(req, { cache: "no-cache" }).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match("index.html"))));
});
