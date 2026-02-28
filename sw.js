const CACHE_NAME = 'ai-daily-v1';
const ASSETS = [
  '/ai-daily/',
  '/ai-daily/index.html',
  '/ai-daily/styles.css',
  '/ai-daily/script.js',
  '/ai-daily/data.json',
  '/ai-daily/manifest.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request).then(fetchResponse => {
        return caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, fetchResponse.clone());
          return fetchResponse;
        });
      });
    })
  );
});
