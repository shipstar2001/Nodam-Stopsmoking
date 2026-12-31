// 오프라인 실행과 푸시 알림을 맡는 서비스 워커.
// 앱 파일을 바꿔 다시 배포할 때는 VERSION을 올려 주세요.
const VERSION = 'v2.9.0';
const CACHE = 'quit-' + VERSION + '-2'; // 같은 버전을 다시 배포할 때는 뒤의 숫자만 올려요
const ASSETS = [
  '/', '/index.html', '/styles.css', '/app.js', '/stages.js', '/buys.js', '/cheers.js', '/lines.js', '/ladder.js', '/rewards.js', '/quests.js', '/alarms.js', '/tasks.js', '/charts.js', '/icons.js', '/names.js', '/totals.js', '/rank.js', '/help.js', '/news.js', '/widgets.js', '/garden.js', '/letters.js', '/weekly.js', '/tour.js', '/snap.js', '/platform.js', '/manifest.webmanifest?v=4',
  '/icons/icon-192.png?v=4', '/icons/icon-512.png?v=4', '/icons/maskable-512.png?v=4',
  '/icons/apple-touch-icon.png?v=4', '/icons/favicon-32.png?v=4', '/icons/badge-72.png?v=4'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('quit-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const timeout = (ms, p) => new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('timeout')), ms); p.then(v => { clearTimeout(t); res(v); }, err => { clearTimeout(t); rej(err); }); });

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  // 페이지: 네트워크 먼저(3초), 안 되면 저장본
  if (req.mode === 'navigate') {
    e.respondWith(
      timeout(3000, fetch(req))
        .then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('/index.html', copy)); } return res; })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // 나머지 파일: 저장본을 바로 쓰고 뒤에서 새로 받아 둠
  e.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});

// 받은 알림을 앱의 '받은 알림'에서 다시 볼 수 있게 보관(최근 60개). 'quit-'로 시작하지 않아 업데이트해도 안 지워져요.
const INBOX = 'inbox-v1', INBOX_KEY = '/__inbox';
async function keepInInbox(d) {
  try {
    const c = await caches.open(INBOX);
    const r = await c.match(INBOX_KEY);
    const list = r ? await r.json() : [];
    list.unshift({ at: Date.now(), title: String(d.title || '금연'), body: String(d.body || ''), tag: String(d.tag || '') });
    await c.put(INBOX_KEY, new Response(JSON.stringify(list.slice(0, 60)), { headers: { 'content-type': 'application/json' } }));
  } catch (_) { }
}

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  const title = d.title || '금연';
  e.waitUntil(Promise.all([
    self.registration.showNotification(title, {
      body: d.body || '',
      icon: '/icons/icon-192.png?v=4',
      badge: '/icons/badge-72.png?v=4',
      tag: d.tag || 'quit',
      data: { url: d.url || '/' }
    }),
    keepInInbox({ ...d, title })
  ]));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const c of list) if ('focus' in c) { if (url !== '/') c.postMessage({ url }); return c.focus(); }
      return self.clients.openWindow(url);
    })
  );
});
