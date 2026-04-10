const CACHE_NAME = 'usdnext-v1.0.0';

const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/shared-mobile.css',
  '/m01-dashboard.html',
  '/m02-wallet.html',
  '/m03-card.html',
  '/m04-transfer.html',
  '/m05-exchange.html',
  '/m06-earn.html',
  '/m07-transactions.html',
  '/m08-b2b.html',
  '/m09-merchant.html',
  '/m10-settings.html',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

// Install - cache all assets
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// Activate - clean old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

// Fetch - serve from cache, fallback to network
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        return response;
      }).catch(() => {
        // Offline fallback
        if (event.request.destination === 'document') {
          return caches.match('/index.html');
        }
      });
    })
  );
});
