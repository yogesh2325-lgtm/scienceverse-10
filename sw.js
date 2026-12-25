// SCIENCEVERSE 10 — Real Offline PWA Service Worker (v13)
// Network-First for 3D GLB models & app shell so updated models appear immediately online while still working offline.
const CACHE_VERSION = 'scienceverse10-v13-shell';
const MODEL_CACHE = 'scienceverse10-v13-models';

const APP_SHELL_URLS = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './assets/favicon.svg',
  './js/core.js',
  './js/gltf-loader-manager.js',
  './js/biology3d.js',
  './js/chemistry.js',
  './js/physics.js',
  './js/voice-ai.js',
  './js/auth.js',
  './js/app.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then(cache => cache.addAll(APP_SHELL_URLS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== CACHE_VERSION && k !== MODEL_CACHE)
          .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Never cache live auth or AI API endpoints
  if (url.pathname.startsWith('/api/') || url.pathname === '/healthz') {
    return;
  }

  // Network-First with offline cache fallback for local 3D GLB/glTF models
  if (url.pathname.endsWith('.glb') || url.pathname.endsWith('.gltf')) {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(MODEL_CACHE).then(c => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.open(MODEL_CACHE).then(c => c.match(req)))
    );
    return;
  }

  // Network-first with offline cache fallback for app shell & navigation
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then(c => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then(cached => cached || caches.match('./index.html')))
    );
  }
});
