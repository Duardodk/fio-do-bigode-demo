'use strict';
const prefix = 'fio-do-bigode-demo-';
const version = prefix + 'v1';
const base = new URL('./', self.location.href).href;
const files = ['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(name => base + name);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version)
    .then(cache => cache.addAll(files.map(url => new Request(url, {cache:'reload'}))))
    .then(() => self.skipWaiting()));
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