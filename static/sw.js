/* Freelo Chess: online-first service worker.
 * Cache ONLY the public offline fallback. Never cache game data, API responses,
 * PGNs, engine evaluations, navigated HTML, JavaScript, or stylesheets.
 */
'use strict';

const CACHE_NAME = 'freelo-chess-offline-v1';
const CACHE_PREFIX = 'freelo-chess-offline-';
const OFFLINE_URL = '/offline.html';

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.add(OFFLINE_URL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(names => Promise.all(
      names.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
        .map(name => caches.delete(name))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode !== 'navigate') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  // Always load the live website when available. If the server/network is
  // unreachable, show a standalone explanation instead of stale game data.
  event.respondWith(
    fetch(request).catch(async () => {
      const fallback = await caches.match(OFFLINE_URL);
      return fallback || Response.error();
    })
  );
});
