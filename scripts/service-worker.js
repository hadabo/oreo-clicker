const { version, files } = self.release
const prefix = `oreo-clicker:${self.registration.scope}:`
const cacheName = prefix + version
const urls = files.map(file => new URL(file, self.registration.scope).href)

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(urls.map(url => new Request(url, { cache: 'reload' })))
  ))
})

// Let existing tabs finish on the old release before removing its assets.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName)
      .map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  url.search = ''
  const key = url.href === self.registration.scope ? `${url.href}index.html` : url.href
  if (!urls.includes(key)) return
  event.respondWith(caches.open(cacheName).then(async cache =>
    (await cache.match(key)) || fetch(request)
  ))
})
