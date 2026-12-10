const CACHE_NAME = 'knee-rehab-v1';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './data/protocol.js',
  './js/storage.js',
  './js/audio.js',
  './js/ics.js',
  './js/app.js',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/exercises/ankle-pump.jpg',
  './assets/exercises/hamstring-iso.jpg',
  './assets/exercises/knee-circles.jpg',
  './assets/exercises/kneeling-flex.jpg',
  './assets/exercises/lateral-step.jpg',
  './assets/exercises/prone-curl.jpg',
  './assets/exercises/prone-flexion.jpg',
  './assets/exercises/prone-hang.jpg',
  './assets/exercises/prone-leg-raise.jpg',
  './assets/exercises/quad-iso.jpg',
  './assets/exercises/seated-dangle.jpg',
  './assets/exercises/seated-hug.jpg',
  './assets/exercises/side-leg-raise.jpg',
  './assets/exercises/single-leg-squat.jpg',
  './assets/exercises/step-jump.jpg',
  './assets/exercises/step-up.jpg',
  './assets/exercises/straight-leg-raise.jpg',
  './assets/exercises/supine-dangle.jpg',
  './assets/exercises/wall-slide.jpg',
  './assets/exercises/wall-squat.jpg',
  './assets/exercises/weight-shift-fb.jpg',
  './assets/exercises/weight-shift-lr.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
