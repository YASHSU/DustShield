/* DustShield service worker: offline app shell, cached readings and map tiles. */
const VERSION = 'v2';
const SHELL = `dustshield-shell-${VERSION}`;
const ASSETS = `dustshield-assets-${VERSION}`;
const DATA = `dustshield-data-${VERSION}`;
const TILES = `dustshield-tiles-${VERSION}`;
const KEEP = [SHELL, ASSETS, DATA, TILES];

const SHELL_FILES = ['/', '/index.html', '/site.webmanifest', '/logo.svg', '/favicon.svg', '/icon-192.png', '/icon-512.png', '/icon-180.png'];
const DATA_HOSTS = ['air-quality-api.open-meteo.com', 'api.open-meteo.com', 'photon.komoot.io', 'router.project-osrm.org'];
const LIMITS = { [DATA]: 80, [TILES]: 400, [ASSETS]: 120 };

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL).then((c) => c.addAll(SHELL_FILES)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !KEEP.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

async function trim(cacheName) {
  const max = LIMITS[cacheName];
  if (!max) return;
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i += 1) await cache.delete(keys[i]);
}

async function networkFirst(request, cacheName, timeoutMs) {
  const cache = await caches.open(cacheName);
  try {
    const response = await Promise.race([
      fetch(request),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), timeoutMs)),
    ]);
    if (response.ok) {
      cache.put(request, response.clone()).then(() => trim(cacheName));
    }
    return response;
  } catch (err) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw err;
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok || response.type === 'opaque') cache.put(request, response.clone()).then(() => trim(cacheName));
      return response;
    })
    .catch(() => cached);
  return cached || network;
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok || response.type === 'opaque') cache.put(request, response.clone()).then(() => trim(cacheName));
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Page navigations: try the network, fall back to the cached app shell offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      networkFirst(request, SHELL, 4000).catch(() => caches.match('/index.html')),
    );
    return;
  }

  // Live readings: fresh when online, last saved copy when offline.
  if (DATA_HOSTS.includes(url.hostname)) {
    event.respondWith(networkFirst(request, DATA, 9000));
    return;
  }

  // OpenStreetMap tiles change rarely.
  if (url.hostname.endsWith('tile.openstreetmap.org')) {
    event.respondWith(cacheFirst(request, TILES));
    return;
  }

  // Fonts, built JS/CSS and images.
  if (url.origin === self.location.origin || url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(staleWhileRevalidate(request, ASSETS));
  }
});
