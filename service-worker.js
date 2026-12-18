// service-worker.js
const CACHE = 'eh-v1';
const URLS = [
  '/', '/index.html', '/dashboard.html', '/login.html',
  '/register.html', '/tasks.html', '/notes.html',
  '/shopping.html', '/reminders.html', '/calendar.html',
  '/family.html', '/settings.html', '/profile.html'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(URLS))
      .catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request)
      .then(r => r || fetch(e.request).catch(() => caches.match('/index.html')))
  );
});