/* PWA: offline app shell. Records remain in the existing localStorage. */
const CACHE_PREFIX = 'ponedoras-shell-';
const CACHE_NAME = CACHE_PREFIX + 'v2';
const SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png',
  '/icons/favicon.png',
  '/install.js',
  '/espacios.js'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(SHELL.map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  // Only handle our application pages and known assets, never unrelated requests.
  const appPage = request.mode === 'navigate' && ['/', '/index.html'].includes(url.pathname);
  if (!appPage && !SHELL.includes(url.pathname)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request, {cache: 'no-cache'});
      if (response.ok) {
        const key = appPage ? '/' : url.pathname;
        await cache.put(key, response.clone());
        return response;
      }
      const cached = await cache.match(appPage ? '/' : url.pathname);
      return cached || response;
    } catch (error) {
      const cached = await cache.match(appPage ? '/' : url.pathname);
      return cached || Response.error();
    }
  })());
});
