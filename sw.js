const CACHE_NAME = 'music-app-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/style.css',
  '/app.js',
  '/core/player.js',
  '/core/state.js',
  '/core/controller.js',
  '/modules/mediaSession.js',
  '/modules/ui.js',
  '/modules/playlist.js',
  '/data/songs.js',
  // Les fichiers audio et covers seront mis en cache à la volée
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then(cached => {
      // Stratégie Cache First, puis Network
      return cached || fetch(e.request).then(response => {
        // Mise en cache dynamique pour les mp3 / images
        if (e.request.url.match(/\.(mp3|jpg|jpeg|png|gif|webp)$/)) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(e.request, clone));
        }
        return response;
      });
    })
  );
});