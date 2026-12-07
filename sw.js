// Работа без интернета: сначала берём свежую версию из сети, без сети – из сохранённой копии.
// При изменении файлов приложения увеличить номер версии.
const CACHE = 'parking-v12';
const FILES = ['./', 'index.html', 'manifest.json', 'icon-512.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))));
self.addEventListener('fetch', e => {
  // только свои файлы: чужие запросы (расширения браузера и т. п.) не трогаем
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
  // no-cache: браузер сверяется с сайтом, а не берёт свою копию (GitHub разрешает хранить её 10 минут)
  fetch(e.request.url, { cache: 'no-cache' }).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
