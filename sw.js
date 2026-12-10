// Offline support: serve the app shell from cache and refresh it in the background.
const CACHE = 'iph-v3';
const SHELL = [
  './', 'index.html', 'css/styles.css', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/app.js', 'js/ui.js', 'js/i18n.js', 'js/store.js', 'js/data.js', 'js/scoring.js', 'js/speech.js', 'js/ai.js', 'js/charts.js', 'js/plan.js',
  'js/lessons.js', 'js/components/quiz.js', 'js/components/finish.js', 'js/components/feedback.js', 'js/components/level.js', 'js/components/learnbanner.js',
  'js/views/home.js', 'js/views/practice.js', 'js/views/listening.js', 'js/views/reading.js', 'js/views/writing.js', 'js/views/speaking.js',
  'js/views/vocab.js', 'js/views/flows.js', 'js/views/progress.js', 'js/views/settings.js', 'js/views/onboarding.js', 'js/views/learn.js',
  'data/listening.json', 'data/reading.json', 'data/writing.json', 'data/speaking.json', 'data/vocab.json', 'data/lessons.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Never cache AI provider calls.
  if (/api\.anthropic\.com|api\.openai\.com|generativelanguage\.googleapis\.com/.test(url.host)) return;
  e.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req).then((res) => {
        if (res && res.ok && (url.origin === location.origin || url.host === 'cdn.jsdelivr.net')) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
