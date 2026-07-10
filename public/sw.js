const CACHE_NAME = 'fila-zero-shell-v1';
const APP_SHELL = [
  '/',
  '/index.html',
  '/attendant.html',
  '/admin.html',
  '/login.html',
  '/styles.css',
  '/app.js',
  '/attendant.js',
  '/admin.js',
  '/login.js',
  '/manifest.json',
  '/assets/mercado-pompeia-logo.jpg',
  '/assets/supermercado-atendimento.png',
  '/assets/icon-192.png',
  '/assets/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Realizando cache do App Shell');
      return cache.addAll(APP_SHELL);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(keyList.map((key) => {
        if (key !== CACHE_NAME) {
          console.log('[Service Worker] Removendo cache antigo:', key);
          return caches.delete(key);
        }
      }));
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Ignora requisições não-GET e rotas da API (incluindo SSE)
  if (event.request.method !== 'GET' || event.request.url.includes('/api/')) {
    return;
  }

  // Estratégia "Cache First" para os arquivos estáticos da interface
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).catch(() => {
        console.warn('[Service Worker] Recurso indisponível offline:', event.request.url);
      });
    })
  );
});
