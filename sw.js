const version = 3

const urlsToCache = [
    "/",
    "/index.html",
    '/styles/style.css',
    '/main.js',
    '/install.js',
    '/manifest.json',
    '/icons/favicon-16x16.png',
    '/icons/favicon-256x256.png',
    '/icons/favicon-96x96.png',
    '/icons/favicon.ico',
    '/screenshots/screenshot-landscape.png',
    '/screenshots/screenshot-portrait.png',
]

const CACHE_NAME = "pwa-cache-"+version

self.addEventListener('install', e => {
    console.log('sw installed')
    e.waitUntil(
        caches.open(CACHE_NAME)
        .then(cache => cache.addAll(urlsToCache))
    )
    return self.skipWaiting()
})

self.addEventListener('activate', e => {
    console.log('sw actived')
    e.waitUntil(
        caches.has(`pwa-cache-${version-1}`)
        .then(exists => {
            if(exists) {
                caches.delete(`pwa-cache-${version-1}`)
                .then(r => {
                    console.log("Ancien cache supprimé " + r)
                })
            }
        })
    )
    return self.clients.claim()
})

self.addEventListener('fetch', e => {
    if(e.request.method !== "GET") return

    e.respondWith(
        caches.match(e.request)
        .then(cached => {
            if(cached) return cached

            return fetch(e.request)
            .then(resp => resp)
            .catch( () => {
                return new Response("Offline", {
                    status: 503,
                    statusText: "Offline",
                });
            })

        }
    ))
})