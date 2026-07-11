const CACHE_NAME = 'fila-zero-shell-v8';
const CACHE_VERSION_PARAM = '?v=8';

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
].map(url => url + CACHE_VERSION_PARAM);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Realizando cache do App Shell v8');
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
  // Ignora requisições não-GET, rotas da API, arquivos do Next.js e fontes externas (para evitar erro de CSP no fetch)
  if (
    event.request.method !== 'GET' ||
    event.request.url.includes('/api/') ||
    event.request.url.includes('/_next/') ||
    event.request.url.includes('fonts.googleapis.com') ||
    event.request.url.includes('fonts.gstatic.com')
  ) {
    return;
  }

  // Lógica de mapeamento para navegações HTML limpas (Next.js sem extensão .html)
  let requestToMatch = event.request;
  if (event.request.mode === 'navigate') {
    const url = new URL(event.request.url);
    if (url.pathname === '/attendant') requestToMatch = '/attendant.html';
    else if (url.pathname === '/admin') requestToMatch = '/admin.html';
    else if (url.pathname === '/login') requestToMatch = '/login.html';
    else if (url.pathname === '/') requestToMatch = '/';
  }

  event.respondWith(
    caches.match(requestToMatch, { ignoreSearch: true }).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).catch((error) => {
        console.warn('[Service Worker] Recurso indisponível offline:', event.request.url, error);
        return new Response('Recurso indisponível offline. Verifique sua conexão.', { 
          status: 503, 
          statusText: 'Service Unavailable',
          headers: new Headers({ 'Content-Type': 'text/html; charset=utf-8' })
        });
      });
    })
  );
});
