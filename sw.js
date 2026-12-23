/* 斑马英语 · Service Worker（网络优先，保证更新及时） */
const VERSION = 'zebra-english-v5';
const CACHE = VERSION;
const ASSETS = [
  './',
  './index.html',
  './assets/css/styles.css',
  './assets/js/app.js',
  './assets/js/data.js',
  './assets/js/sync-config.js',
  './manifest.webmanifest',
  './assets/img/icon-192.png',
  './assets/img/icon-512.png',
  './assets/img/icon-180.png',
  './assets/img/favicon.png'
];

// 安装：清掉旧版本缓存，重新预缓存
self.addEventListener('install', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => caches.open(CACHE))
      .then(c => c.addAll(ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

// 激活：清理所有非当前版本缓存，并接管页面
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 请求策略：
//  - 代码类文件（html/js/css/data/webmanifest）走网络优先，保证每次拿到最新版；断网才用缓存
//  - 图片等静态资源走缓存优先，减少流量
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const path = url.pathname.toLowerCase();
  const isCode = path.endsWith('.js') || path.endsWith('.css') ||
                 path.endsWith('.html') || path.endsWith('.webmanifest') ||
                 path.endsWith('.json') || path === '/' || path.endsWith('/');

  if (isCode) {
    e.respondWith(
      fetch(req).then(res => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        if (res && res.status !== 200) {
          const cached = caches.match(req);
          if (cached) return cached;
        }
        return res;
      }).catch(() => caches.match(req))
    );
  } else {
    e.respondWith(
      caches.match(req).then(cached => {
        if (cached) return cached;
        return fetch(req).then(res => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(req, copy));
          }
          return res;
        });
      })
    );
  }
});
