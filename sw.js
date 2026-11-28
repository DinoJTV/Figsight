// Saves the app on the phone so it still works in a shop with no signal.
const CACHE = 'figsight-v6';
const PICS = 'figsight-pictures';   // figure pictures from other sites, kept between updates
const CORE = ['./', 'index.html', 'figures.js', 'oldseries.js', 'lib/zxing-reader.js', 'lib/zxing_reader.wasm', 'manifest.webmanifest', 'icon.svg', 'fonts/baloo2-800.woff2', 'fonts/nunitosans.woff2'];
const PIC_HOSTS = ['raw.githubusercontent.com', 'cdn.rebrickable.com'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== PICS).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);

  // Figure pictures from GitHub / Rebrickable: use the saved copy, download once if missing
  if (e.request.destination === 'image' && PIC_HOSTS.includes(url.hostname)) {
    e.respondWith(caches.open(PICS).then(async c => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      const r = await fetch(e.request);
      if (r.ok || r.type === 'opaque') c.put(e.request, r.clone());
      return r;
    }));
    return;
  }
  if (url.origin !== location.origin) return;   // everything else from other sites: leave alone

  // The app's own files: try the internet first so updates show up, use the saved copy with no signal
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(r => {   // always ask GitHub if there's a newer version
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request))
  );
});
