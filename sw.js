'use strict';
const prefix = 'fio-do-bigode-demo-';
const version = prefix + 'v2';
const base = new URL('./', self.location.href).href;
const files = ['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(name => base + name);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const html = await fetch(files[0] + '?release=v2', {cache:'no-store'});
    if (!html.ok || !(await html.clone().text()).includes('<meta name="fio-version" content="v2">'))
      throw new Error('A nova versão ainda não está disponível.');
    const cache = await caches.open(version);
    await cache.addAll(files.slice(1).map(url => new Request(url, {cache:'reload'})));
    await cache.put(files[0],html);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(prefix) && key !== version)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = event.request.url.split('?')[0];
  const key = url === base ? files[0] : url;
  if (!files.includes(key)) return;
  event.respondWith(caches.open(version).then(cache => cache.match(key))
    .then(response => response || fetch(event.request)));
});