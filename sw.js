// TOILE â€” petit Â« service worker Â» : garde l'appli dans le tÃ©lÃ©phone pour qu'elle
// s'ouvre vite, mÃªme avec une 4G faible. Les donnÃ©es (base Supabase) ne sont JAMAIS gardÃ©es ici.
const CACHE = 'toile-v22';
const FICHIERS = ['./', './index.html', './carte.html','./admin.html', './config.js', './supabase-2.49.4.min.js',
  './manifest.webmanifest', './favicon.svg', './icone-192.png', './icone-512.png', './icone-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;   // seulement nos propres fichiers
  if (url.pathname.endsWith('.min.js')) {            // bibliothÃ¨que (ne change jamais) : depuis le tÃ©lÃ©phone
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
    return;
  }
  // Page et rÃ©glages : on essaie Internet (pour avoir la derniÃ¨re version), sinon la copie du tÃ©lÃ©phone
  e.respondWith(
    fetch(url.href, { cache: 'no-cache' }).then(r => {   // no-cache : demande toujours Ã  GitHub si la page a changÃ©
      if (r.ok) { const copie = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copie)); }
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
