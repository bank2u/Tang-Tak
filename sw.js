/*
 * Offline mode. Shows the saved copy at once, then fetches a fresh copy for
 * the next open. An app that stays open asks for a check when the user comes back,
 * and is told when the saved copy is newer than the page. Changing a file (such as holidays.js) needs no version bump.
 * Only the files listed here and themes/ are handled; preview.html always uses
 * the network.
 */
var CACHE = 'tangtak-7';
var FILES = [
  './', 'style.css', 'holidays.js', 'payday.js', 'jokes.js', 'themes.js', 'letters.js', 'bucket.js',
  'app.js',
  'manifest.webmanifest', 'icons/icon-192.png'
];

// One change of the cache at a time, or a slow update puts back a theme that was just dropped.
var last = Promise.resolve();
function inTurn(job) {
  var done = last.then(job);
  last = done['catch'](function () {});
  return done;
}

// All or nothing: addAll stores no file unless every file arrived, so an open
// never mixes old and new code.
function saveAll() {
  return caches.open(CACHE).then(function (cache) {
    return savedThemes(cache).then(function (themes) {
      var files = FILES.concat(themes);
      var before;
      return marks(cache, files).then(function (old) {
        before = old;
        return cache.addAll(files.map(function (file) { return new Request(file, { cache: 'no-cache' }); }));
      }).then(function () { return marks(cache, files); }).then(function (now) {
        return now.some(function (mark, i) { return before[i] !== null && before[i] !== mark; }); // true: something is new
      });
    });
  });
}

// What tells two versions of a file apart: the server's ETag, or else the text itself.
function marks(cache, files) {
  return Promise.all(files.map(function (file) {
    return cache.match(file).then(function (response) {
      return response ? response.headers.get('ETag') || response.text() : null;
    });
  }));
}

function update() {
  return inTurn(saveAll).then(function (isNew) {
    if (!isNew) { return null; }
    return self.clients.matchAll().then(function (pages) {
      pages.forEach(function (page) { page.postMessage({ updated: true }); });
    });
  })['catch'](function () {}); // offline: the next check tries again
}

var THEME = /\/themes\/([a-z0-9]+)\.js$/;

// The saved themes that are still on the server. One that was removed is dropped,
// or it would make addAll fail for good.
function savedThemes(cache) {
  return cache.keys().then(function (requests) {
    return Promise.all(requests.map(function (request) { return request.url; }).filter(function (url) {
      return THEME.test(url);
    }).map(function (url) {
      return fetch(url, { cache: 'no-cache' }).then(function (response) {
        return response.ok ? url : cache['delete'](url).then(function () { return null; });
      });
    }));
  }).then(function (urls) { return urls.filter(Boolean); });
}

// The page says which themes it needs: { themes: ['christmas'] }. Others are dropped.
function keepOnly(names) {
  return caches.open(CACHE).then(function (cache) {
    return cache.keys().then(function (requests) {
      var saved = [];
      return Promise.all(requests.map(function (request) {
        var name = (THEME.exec(request.url) || [])[1];
        if (!name) { return null; }
        if (names.indexOf(name) === -1) { return cache['delete'](request); }
        saved.push(name);
        return null;
      })).then(function () {
        return Promise.all(names.filter(function (name) { return saved.indexOf(name) === -1; }).map(function (name) {
          return cache.add(new Request('themes/' + name + '.js', { cache: 'no-cache' }))['catch'](function () {}); // next open tries again
        }));
      });
    });
  });
}

self.addEventListener('message', function (event) {
  if (event.data && event.data.check) { event.waitUntil(update()); }
  if (event.data && event.data.themes) {
    event.waitUntil(inTurn(function () { return keepOnly(event.data.themes); }));
  }
});

self.addEventListener('install', function (event) {
  event.waitUntil(inTurn(saveAll).then(function () { return self.skipWaiting(); }));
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
  if (url.indexOf(scope + 'themes/') === 0 && THEME.test(url)) { isOurs = true; }
  if (event.request.method !== 'GET' || !isOurs) { return; } // such as preview.html

  var cached = caches.open(CACHE).then(function (cache) { return cache.match(url); });
  event.respondWith(cached.then(function (response) { return response || fetch(event.request); }));

  // app.js is the last listed file the page asks for, so the page is whole by now.
  // Only a theme comes later: it is old or new, and works with both.
  if (url === scope + 'app.js') {
    event.waitUntil(cached.then(update));
  }
});
