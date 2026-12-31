// This origin can host several Pages projects. Only maintain caches in this scope.
const prefix = 'avalon-assistant:' + self.registration.scope + ':'
const version = prefix + 'v1'
const files = [
  './', './index.html', './app.js', './engine.js', './art.js', './styles.css',
  './manifest.webmanifest', './assets/crest.svg', './assets/icon-192.png',
  './assets/icon-512.png', './assets/knights.webp', './assets/lake.webp'
]

self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache =>
    cache.addAll(files.map(path => new Request(path, { cache: 'reload' })))))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== version).map(k => caches.delete(k)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return
  event.respondWith((async () => {
    const cache = await caches.open(version)
    const hit = await cache.match(request, { ignoreSearch: true })
    return hit || fetch(request)
  })())
})
