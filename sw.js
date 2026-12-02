const CACHE_NAME = 'taxi-cache-v2';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// Instalación resistente a fallos
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // Promise.allSettled evita que si un archivo no carga, se cancele la instalación
      return Promise.allSettled(
        ASSETS.map(asset => 
          cache.add(asset).catch(err => console.warn('No se pudo cachear:', asset, err))
        )
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((response) => {
      return response || fetch(e.request);
    }).catch(() => {
      // Si todo falla y offline no hay red, sirve el index
      return caches.match('./index.html');
    })
  );
});
