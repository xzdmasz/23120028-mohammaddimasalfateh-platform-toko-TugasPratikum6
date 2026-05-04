// ============================================
// Service Worker — Rumah Digital PWA
// Tugas: Caching sederhana (Install & Fetch)
// ============================================

const CACHE_NAME = 'rumah-digital-v1';

// Daftar file yang akan di-cache saat Install
const urlsToCache = [
    './',
    './index.html',
    './app.js',
    './manifest.json',
    './icons/icon-192x192.png',
    './icons/icon-512x512.png'
];

// ──────────────────────────────────
// 1. EVENT: INSTALL
//    Menyimpan semua file penting ke cache
// ──────────────────────────────────
self.addEventListener('install', (event) => {
    console.log('[Service Worker] Installing...');

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[Service Worker] Caching app shell...');
                return cache.addAll(urlsToCache);
            })
            .then(() => {
                console.log('[Service Worker] All resources cached!');
                return self.skipWaiting();
            })
    );
});

// ──────────────────────────────────
// 2. EVENT: ACTIVATE
//    Membersihkan cache lama jika ada versi baru
// ──────────────────────────────────
self.addEventListener('activate', (event) => {
    console.log('[Service Worker] Activating...');

    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames
                    .filter((name) => name !== CACHE_NAME)
                    .map((name) => {
                        console.log('[Service Worker] Deleting old cache:', name);
                        return caches.delete(name);
                    })
            );
        }).then(() => {
            return self.clients.claim();
        })
    );
});

// ──────────────────────────────────
// 3. EVENT: FETCH
//    Strategi: Cache First, lalu Network sebagai fallback
// ──────────────────────────────────
self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request)
            .then((cachedResponse) => {
                // Jika ada di cache, kembalikan dari cache
                if (cachedResponse) {
                    return cachedResponse;
                }
                // Jika tidak ada di cache, ambil dari network
                return fetch(event.request);
            })
    );
});
