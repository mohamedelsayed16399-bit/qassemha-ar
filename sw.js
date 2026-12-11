// service worker لقسّمها — التحديثات توصل للمستخدم على طول، والأوفلاين لسه شغال
const CACHE = 'qassemha-ar-v11';
const PREFIX = 'qassemha-ar-';
const CORE = ['./', './index.html'];
function isOwnCache(k) { return k.startsWith(PREFIX) && k !== CACHE; }
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter(isOwnCache).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
// الشبكة الأول: أي تحديث في index.html يوصل فورًا للمسطّب، والكاش بديل لما النت يقع
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then((res) => {
      const cp = res.clone();
      caches.open(CACHE).then((c) => c.put(req, cp).catch(() => {}));
      return res;
    }).catch(() => caches.match(req).then((m) => m || caches.match('./index.html')))
  );
});
