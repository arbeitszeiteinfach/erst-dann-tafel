// Hält die App offline verfügbar. Bei einer neuen Version die Nummer erhöhen.
const C = 'erstdann-v4';
const FILES = ['./', 'index.html', 'manifest.webmanifest','apple-touch-icon.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const keep = (req, res) => {
  if (res && (res.ok || res.type === 'opaque')) {
    const copy = res.clone();
    caches.open(C).then(c => c.put(req, copy));
  }
  return res;
};

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // Seite selbst: erst Netz (für Updates), sonst gespeicherte Fassung
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => keep(req, r)).catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
    return;
  }
  // Bilder, Symbole, Schrift: erst Speicher, sonst Netz
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => keep(req, res))));
});
