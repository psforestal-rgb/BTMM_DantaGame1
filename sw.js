/* Service worker de transición.
   La versión publicada ya no es la PWA de julio 2026. Este archivo sustituye
   al sw.js antiguo para que los navegadores que lo tenían registrado dejen de
   interceptar la raíz y carguen el index.html actual. */
self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // GitHub Pages comparte Cache Storage entre repositorios del mismo origen.
    // La caché histórica también pudo recibir archivos de la copia archivada.
    const scope = self.registration.scope;
    const legacy = (await caches.keys()).filter(key => /^danta-cruce-\d+(?:\.\d+)*$/.test(key));
    for (const key of legacy) {
      const cache = await caches.open(key);
      for (const request of await cache.keys()) {
        if (request.url.startsWith(scope) && !request.url.startsWith(scope + 'versions/')) {
          await cache.delete(request);
        }
      }
      if (!(await cache.keys()).length) await caches.delete(key);
    }
    const clients = await self.clients.matchAll({ type: 'window' });
    await self.registration.unregister();
    const gameWindows = clients.filter(client => {
      const url = new URL(client.url);
      url.search = url.hash = '';
      return url.href === scope || url.href === scope + 'index.html';
    });
    await Promise.allSettled(gameWindows.map(client => client.navigate(client.url)));
  })());
});
