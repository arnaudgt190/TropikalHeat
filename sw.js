/* Tropikal Heat · appli installable (PWA)
   - pages : réseau d'abord (toujours à jour), copie de secours hors connexion
   - images, polices, CSS et JS versionnés : cache d'abord (rapide)
   - rien d'autre n'est touché : paiement Stripe, Google Apps Script, envois de formulaires */
const CACHE = "th-v2";
const BASE = ["/", "/index.html", "/karukera.html", "/panier.html", "/manifest.webmanifest", "/assets/app-icon2-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;                // Stripe, Google, polices externes : pas touché
  if (r.mode === "navigate" || r.destination === "document") {
    e.respondWith(fetch(r).then((rep) => {
      if (rep.ok) { const copie = rep.clone(); caches.open(CACHE).then((c) => c.put(r, copie)); }
      return rep;
    }).catch(() => caches.match(r).then((m) => m || caches.match("/index.html"))));
    return;
  }
  if (/\.(png|jpe?g|webp|svg|ico|ttf|woff2?|css|js)$/.test(u.pathname)) {
    e.respondWith(caches.match(r).then((m) => m || fetch(r).then((rep) => {
      if (rep.ok && rep.type === "basic") { const copie = rep.clone(); caches.open(CACHE).then((c) => c.put(r, copie)); }
      return rep;
    })));
  }
});
