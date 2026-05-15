const CACHE_NAME = 'smart-health-v2';
const ASSETS = [
  '/',
  '/index.html',
  '/login.html',
  '/register.html',
  '/dashboard.html',
  '/css/style.css',
  '/js/script.js',
  '/js/dashboard.js',
  'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap'
];

// Install Event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Precaching App Shell');
      // Using a fallback mechanism since some files might not exist exactly as requested or might have CORS issues
      return Promise.allSettled(
        ASSETS.map(url => {
          return fetch(new Request(url, { mode: 'no-cors' })).then(response => {
            if (!response.ok && response.type !== 'opaque') throw new Error('Not ok');
            return cache.put(url, response);
          });
        })
      );
    })
  );
  self.skipWaiting();
});

// Activate Event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
});

// Fetch Event - Cache First, fallback to Network
self.addEventListener('fetch', (event) => {
  // Only cache GET requests and non-API routes
  if (event.request.method !== 'GET' || event.request.url.includes('/api/')) return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      return cachedResponse || fetch(event.request).then((fetchResponse) => {
        return caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, fetchResponse.clone());
          return fetchResponse;
        });
      });
    }).catch(() => {
      // If offline and request fails, serve offline page if it's a navigation request
      if (event.request.mode === 'navigate') {
        return caches.match('/index.html');
      }
    })
  );
});
