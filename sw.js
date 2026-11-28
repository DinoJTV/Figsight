// Saves the app on the phone so it still works in a shop with no signal.
const CACHE = 'figsight-v4';
const CORE = ['./', 'index.html', 'figures.js', 'oldseries.js', 'lib/zxing-reader.js', 'lib/zxing_reader.wasm', 'manifest.webmanifest', 'icon.svg', 'fonts/baloo2-800.woff2', 'fonts/nunitosans.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;  // only this app's own files
  e.respondWith(
    fetch(e.request).then(r => {                       // try the internet first so updates show up
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request))             // no signal? use the saved copy
  );
});
