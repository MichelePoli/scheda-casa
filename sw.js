var CACHE = 'scheda-casa';
var FILES = ['./', 'index.html', 'manifest.json', 'icon-180.png', 'fonts/fonts.css',
  'fonts/barlow-400.woff2', 'fonts/barlow-500.woff2', 'fonts/barlow-600.woff2',
  'fonts/barlow-condensed-600.woff2', 'fonts/barlow-condensed-700.woff2'];

self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) { return cache.addAll(FILES); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  var cached = function () { return caches.match(event.request, { ignoreSearch: true }); };
  var network = fetch(event.request).then(function (response) {
    if (!response.ok) return cached().then(function (hit) { return hit || response; });
    var copy = response.clone();
    caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
    return response;
  }).catch(cached);
  var slow = new Promise(function (resolve) {
    setTimeout(function () { cached().then(function (hit) { if (hit) resolve(hit); }); }, 3000);
  });
  event.waitUntil(network);
  event.respondWith(Promise.race([network, slow]));
});
