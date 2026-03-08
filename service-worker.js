const cacheName = 'samsung-1978-v2'; // Mudei a versão para forçar o navegador a atualizar
const staticAssets = [
  './',
  './index.html',
  './style.css',
  './manifest.json',
  './assets/logo.svg',
  './assets/fundo.jpg',
  './assets/ico.png'
];

// 1. Instalação: Salva apenas o essencial (App Shell)
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(cacheName).then(cache => {
      console.log('SW: Cacheando App Shell');
      return cache.addAll(staticAssets);
    })
  );
});

// 2. Ativação: Limpa caches antigos se você mudar o nome da versão
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(keys
        .filter(key => key !== cacheName)
        .map(key => caches.delete(key))
      );
    })
  );
});

// 3. Intercepção (O segredo): Cache On Demand
self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(cachedResponse => {
      // Se já temos no cache, devolvemos agora (rápido!)
      if (cachedResponse) {
        return cachedResponse;
      }

      // Se não temos, buscamos na internet
      return fetch(e.request).then(networkResponse => {
        // Abrimos o cache para guardar essa nova descoberta
        return caches.open(cacheName).then(cache => {
          // Guardamos uma cópia da resposta e devolvemos a original para o site
          cache.put(e.request.url, networkResponse.clone());
          return networkResponse;
        });
      });
    }).catch(() => {
        // Caso esteja offline e tente acessar algo que não foi cacheado ainda
        console.log('SW: Recurso não disponível offline.');
    })
  );
});