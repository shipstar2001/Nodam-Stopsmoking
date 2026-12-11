import webpush from 'web-push';

let ready = false;
function init() {
  if (ready) return;
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) throw new Error('VAPID 키 환경 변수가 없어요');
  webpush.setVapidDetails(VAPID_SUBJECT || 'mailto:quit-app@example.com', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
  ready = true;
}

export async function send(subscription, payload) {
  init();
  return webpush.sendNotification(subscription, JSON.stringify(payload), { TTL: 6 * 60 * 60, urgency: 'normal' });
}

// 아는 푸시 서비스로만 구독을 받아요(애플, 구글, 모질라, 마이크로소프트).
const HOSTS = [/\.push\.apple\.com$/, /^fcm\.googleapis\.com$/, /\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/];
export function validSubscription(s) {
  try {
    if (!s || typeof s.endpoint !== 'string' || !s.keys || !s.keys.p256dh || !s.keys.auth) return false;
    const u = new URL(s.endpoint);
    return u.protocol === 'https:' && HOSTS.some(h => h.test(u.hostname));
  } catch { return false; }
}

export const json = (data, status = 200) => Response.json(data, { status, headers: { 'cache-control': 'no-store' } });
export async function body(request) {
  try { return await request.json(); } catch { return null; }
}
