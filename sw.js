/* Service worker de transición.
   La versión publicada ya no es la PWA de julio 2026. Este archivo sustituye
   al sw.js antiguo para que los navegadores que lo tenían registrado dejen de
   interceptar la raíz y carguen el index.html actual. */
self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map(key => caches.delete(key)));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    await Promise.all(clients.map(client => client.navigate(client.url)));
  })());
});
