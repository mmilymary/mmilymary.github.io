// Mun kalenteri: välimuisti, jotta sovellus aukeaa myös ilman verkkoa.
// Kun muutat sivua, nosta versionumeroa.
const VERSIO = 'kalenteri-v10';
const TIEDOSTOT = ["./", "manifest.webmanifest", "sydantahti-192.png", "sydantahti-512.png", "kortti.webp", "tasku.webp", "paperi.webp", "pohja.webp", "sinetit.webp", "montserrat-400.woff2", "montserrat-600.woff2", "montserrat-800.woff2"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSIO).then((c) => c.addAll(TIEDOSTOT)).then(() => self.skipWaiting()));
});

// Poistaa vain kalenterin omat vanhat välimuistit, ei muiden sovellusten.
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((a) => Promise.all(a.filter((n) => n.startsWith('kalenteri-') && n !== VERSIO).map((n) => caches.delete(n)))).then(() => self.clients.claim())
  );
});

// Verkko ensin, välimuisti varalla.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then((v) => {
      if (v.ok) { const k = v.clone(); e.waitUntil(caches.open(VERSIO).then((c) => c.put(e.request, k))); }
      return v;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
