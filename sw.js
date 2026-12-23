/*
 * Offline mode. Shows the saved copy at once, then fetches a fresh copy for
 * the next open. Changing a file (such as holidays.js) needs no version bump.
 */
var CACHE = 'tangtak-4';
var FILES = [
  './', 'style.css', 'holidays.js', 'payday.js', 'jokes.js', 'letters.js', 'bucket.js', 'app.js',
  'manifest.webmanifest', 'icons/icon-192.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) {
    return cache.addAll(FILES);
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (key) {
      return key.indexOf('tangtak-') === 0 && key !== CACHE;
    }).map(function (key) { return caches['delete'](key); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET' || request.url.indexOf(self.registration.scope) !== 0) { return; }

  var key = request.mode === 'navigate' ? self.registration.scope : request.url;
  var cached = caches.open(CACHE).then(function (cache) { return cache.match(key); });
  var fresh = fetch(request.url, { cache: 'no-cache' }).then(function (response) {
    if (!response.ok) { return response; }
    var copy = response.clone();
    return caches.open(CACHE).then(function (cache) {
      return cache.put(key, copy);
    }).then(function () { return response; });
  });

  event.respondWith(cached.then(function (response) { return response || fresh; }));
  event.waitUntil(fresh['catch'](function () {}));
});
