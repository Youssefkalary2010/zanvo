/* ==========================================================================
   Zanvo Pro — Enterprise Service Worker (Part 6: sw.js)
   Offline-First Engine • Versioned Caches • Safe Fallback • Auto Cleanup
   ========================================================================== */

'use strict';

const SW_VERSION = 'zanvo-pro-v7.0.0';
const STATIC_CACHE = `${SW_VERSION}-static`;
const RUNTIME_CACHE = `${SW_VERSION}-runtime`;
const MEDIA_CACHE = `${SW_VERSION}-media`;

const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './core-storage-srs.js',
  './renderer-v65.js',
  './a1-batches.js',
  './a2-batches-1.js',
  './a2-batches-2.js'
];

const OPTIONAL_ASSETS = [
  './assets/icon-72.png',
  './assets/icon-96.png',
  './assets/icon-128.png',
  './assets/icon-144.png',
  './assets/icon-152.png',
  './assets/icon-192.png',
  './assets/icon-384.png',
  './assets/icon-512.png'
];

function isSameOrigin(requestUrl) {
  try {
    return new URL(requestUrl).origin === self.location.origin;
  } catch (e) {
    return false;
  }
}

function isMediaRequest(request) {
  const dest = request.destination || '';
  return dest === 'image' || dest === 'audio' || dest === 'font';
}

function isCodeOrDocumentRequest(request) {
  const dest = request.destination || '';
  return dest === 'document' || dest === 'script' || dest === 'style' || request.mode === 'navigate';
}

async function safePrecache(cache, urls) {
  for (const url of urls) {
    try {
      const response = await fetch(url, { cache: 'no-cache' });
      if (response && response.ok) {
        await cache.put(url, response.clone());
      }
    } catch (e) {
      // Keep install resilient when optional files (like PNG icons) are not yet added
    }
  }
}

// 1. Install: Cache core app shell & best-effort icons/media
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const staticCache = await caches.open(STATIC_CACHE);
      await safePrecache(staticCache, CORE_ASSETS);

      const mediaCache = await caches.open(MEDIA_CACHE);
      await safePrecache(mediaCache, OPTIONAL_ASSETS);

      await self.skipWaiting();
    })()
  );
});

// 2. Activate: Purge outdated Zanvo caches & claim open clients
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      const validCaches = new Set([STATIC_CACHE, RUNTIME_CACHE, MEDIA_CACHE]);

      await Promise.all(
        keys.map((key) => {
          if (!validCaches.has(key)) {
            return caches.delete(key);
          }
          return Promise.resolve();
        })
      );

      await self.clients.claim();

      const clients = await self.clients.matchAll({ type: 'window' });
      for (const client of clients) {
        client.postMessage({
          type: 'ZANVO_SW_READY',
          version: SW_VERSION
        });
      }
    })()
  );
});

// Stale-While-Revalidate for JS/CSS/HTML shells
async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cachedResponse = await cache.match(request);

  const networkPromise = fetch(request)
    .then(async (networkResponse) => {
      if (networkResponse && networkResponse.ok) {
        await cache.put(request, networkResponse.clone());
      }
      return networkResponse;
    })
    .catch(() => null);

  if (cachedResponse) {
    return cachedResponse;
  }

  const networkResult = await networkPromise;
  if (networkResult) {
    return networkResult;
  }

  if (request.mode === 'navigate') {
    const fallbackIndex = await cache.match('./index.html');
    if (fallbackIndex) return fallbackIndex;
  }

  return new Response(
    JSON.stringify({
      ok: false,
      offline: true,
      app: 'Zanvo Pro',
      message: 'Offline mode active; cached resource not available.'
    }),
    {
      status: 503,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    }
  );
}

// Cache-First with runtime refresh for fonts, icons, and audio
async function cacheFirstMedia(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response && (response.ok || response.type === 'opaque')) {
      await cache.put(request, response.clone());
    }
    return response;
  } catch (e) {
    return new Response('', { status: 504, statusText: 'Offline Media Unavailable' });
  }
}

// 3. Fetch routing
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const sameOrigin = isSameOrigin(request.url);

  if (isMediaRequest(request)) {
    event.respondWith(cacheFirstMedia(request, MEDIA_CACHE));
    return;
  }

  if (sameOrigin && isCodeOrDocumentRequest(request)) {
    event.respondWith(staleWhileRevalidate(request, STATIC_CACHE));
    return;
  }

  event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE));
});

// 4. Client control messages (manual update, cache clear, version query)
self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;

  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (data.type === 'CLEAR_RUNTIME_CACHE') {
    event.waitUntil(
      (async () => {
        await caches.delete(RUNTIME_CACHE);
        if (event.source) {
          event.source.postMessage({ type: 'RUNTIME_CACHE_CLEARED' });
        }
      })()
    );
  } else if (data.type === 'GET_VERSION' && event.source) {
    event.source.postMessage({
      type: 'ZANVO_SW_VERSION',
      version: SW_VERSION
    });
  }
});
