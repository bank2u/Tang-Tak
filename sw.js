/*
 * Offline mode. Shows the saved copy at once, then fetches a fresh copy for
 * the next open. Changing a file (such as holidays.js) needs no version bump.
 * Only the files listed here are handled; preview.html always uses the network.
 */
var CACHE = 'tangtak-6';
var FILES = [
  './', 'style.css', 'holidays.js', 'payday.js', 'jokes.js', 'themes.js', 'letters.js', 'bucket.js',
  'app.js',
  'manifest.webmanifest', 'icons/icon-192.png'
];

// All or nothing: addAll stores no file unless every file arrived, so an open
// never mixes old and new code.
function saveAll() {
  return caches.open(CACHE).then(function (cache) {
    return cache.addAll(FILES.map(function (file) {
      return new Request(file, { cache: 'no-cache' });
    }));
  });
}

self.addEventListener('install', function (event) {
  event.waitUntil(saveAll().then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (key) {
      return key.indexOf('tangtak-') === 0 && key !== CACHE;
    }).map(function (key) { return caches['delete'](key); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (event) {
  var scope = self.registration.scope;
  var url = event.request.url.replace(/[?#].*$/, '');
  if (url === scope + 'index.html') { url = scope; }
  var isOurs = FILES.some(function (file) { return new URL(file, scope).href === url; });
  if (event.request.method !== 'GET' || !isOurs) { return; } // such as preview.html

  var cached = caches.open(CACHE).then(function (cache) { return cache.match(url); });
  event.respondWith(cached.then(function (response) { return response || fetch(event.request); }));

  // app.js is the last file the page asks for, so the page is whole by now.
  if (url === scope + 'app.js') {
    event.waitUntil(cached.then(saveAll)['catch'](function () {}));
  }
});
