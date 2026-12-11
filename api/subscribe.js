import { idFor, getSub, putSub, countSubs } from './_lib/store.js';
import { validSubscription, json, body } from './_lib/push.js';
import { lastPassed } from './_lib/plan.js';

const MAX_SUBS = 10; // 개인용이라 기기 10대까지만

export async function POST(request) {
  const b = await body(request);
  if (!b || !validSubscription(b.subscription)) return json({ error: '구독 정보가 올바르지 않아요' }, 400);
  const quitAt = Number(b.quitAt);
  if (!Number.isFinite(quitAt)) return json({ error: 'quitAt이 필요해요' }, 400);

  const id = idFor(b.subscription.endpoint);
  const prev = await getSub(id);
  if (!prev && (await countSubs()) >= MAX_SUBS) return json({ error: '등록된 기기가 너무 많아요' }, 429);

  const now = Date.now();
  const prefs = b.prefs || {};
  const rec = {
    subscription: { endpoint: b.subscription.endpoint, keys: { p256dh: b.subscription.keys.p256dh, auth: b.subscription.keys.auth } },
    quitAt,
    perDay: Number(b.perDay) || 0,
    price: Number(b.price) || 0,
    perPack: Number(b.perPack) || 20,
    tz: typeof b.tz === 'string' ? b.tz.slice(0, 64) : 'Asia/Seoul',
    prefs: {
      milestones: prefs.milestones !== false,
      dailyHour: Number.isInteger(prefs.dailyHour) ? prefs.dailyHour : -1,
      risk: !!prefs.risk,
      riskHour: Number.isInteger(prefs.riskHour) ? prefs.riskHour : null
    },
    // 금연 시작 시각이 바뀌면(다시 시작) 지난 단계는 건너뛰고 앞으로 올 단계부터 알려요.
    lastAt: prev && prev.quitAt === quitAt ? prev.lastAt : lastPassed(now - quitAt),
    lastDaily: prev ? prev.lastDaily : null,
    lastRisk: prev ? prev.lastRisk : null,
    updatedAt: now
  };
  await putSub(id, rec);
  return json({ ok: true });
}
