// Retire the cache-first worker shipped by the previous Pages build.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', event => event.waitUntil(self.registration.unregister()))
