import { idFor, getSub, putSub, countSubs } from './_lib/store.js';
import { validSubscription, json, body } from './_lib/push.js';
import { lastPassed } from './_lib/plan.js';
import { cleanLetters } from '../public/letters.js';
import { cleanReminders, markReminders } from '../public/tasks.js';

const MAX_SUBS = 10; // 개인용이라 기기 10대까지만

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);

// 알림 문구에 쓰는 다짐(사용자가 '알림에 내 다짐 넣기'를 켰을 때만 옴)
function cleanVows(v) {
  if (!v || typeof v !== 'object') return null;
  return {
    reasons: Array.isArray(v.reasons) ? v.reasons.map(r => str(r, 60)).filter(Boolean).slice(0, 5) : [],
    note: str(v.note, 120),
    reward: v.reward && num(v.reward.price) > 0 ? {
      id: str(v.reward.id, 8), label: str(v.reward.label, 8), name: str(v.reward.name, 30), price: num(v.reward.price),
      base: num(v.reward.base), ratio: Math.min(1, Math.max(0, num(v.reward.ratio))), spent: num(v.reward.spent), days: Math.min(3650, num(v.reward.days))
    } : null,
    pledge: v.pledge && num(v.pledge.amount) > 0 ? { amount: num(v.pledge.amount), until: num(v.pledge.until), broken: !!v.pledge.broken } : null,
    riskPlan: str(v.riskPlan, 40)
  };
}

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
  const opened = Number(b.openedAt);
  const lastOpen = Number.isFinite(opened) && opened <= now + 60000 ? Math.max(opened, prev ? Number(prev.lastOpen) || 0 : 0) : (prev ? prev.lastOpen : now);
  const todos = cleanReminders(b.todos);
  const rec = {
    subscription: { endpoint: b.subscription.endpoint, keys: { p256dh: b.subscription.keys.p256dh, auth: b.subscription.keys.auth } },
    quitAt,
    perDay: num(b.perDay),
    price: num(b.price),
    perPack: num(b.perPack) || 20,
    pastN: Math.max(0, num(b.pastN)), pastWon: Math.max(0, num(b.pastWon)),
    tz: str(b.tz, 64) || 'Asia/Seoul',
    prefs: {
      milestones: prefs.milestones !== false,
      dailyHour: Number.isInteger(prefs.dailyHour) ? prefs.dailyHour : -1,
      risk: !!prefs.risk,
      riskHour: Number.isInteger(prefs.riskHour) ? prefs.riskHour : null,
      peak: Number.isInteger(prefs.peak) && prefs.peak >= 0 && prefs.peak < 24 ? prefs.peak : null,
      reward: prefs.reward !== false,
      letter: prefs.letter !== false,
      week: prefs.week !== false,
      nudge: prefs.nudge !== false,
      vows: prefs.vows !== false,
      tone: ['mix', 'warm', 'firm', 'fun'].includes(prefs.tone) ? prefs.tone : 'mix',
      cheers: [1, 2, 3].includes(prefs.cheers) ? prefs.cheers : 1,
      cheersOn: prefs.cheersOn !== false
    },
    vows: prefs.vows !== false ? cleanVows(b.vows) : null,
    // 금연 시작 시각이 바뀌면(다시 시작) 지난 단계는 건너뛰고 앞으로 올 단계부터 알려요.
    lastAt: prev && prev.quitAt === quitAt ? prev.lastAt : lastPassed(now - quitAt),
    lastDaily: prev ? prev.lastDaily : null,
    lastRisk: prev ? prev.lastRisk : null,
    lastCheer: prev ? prev.lastCheer || null : null,
    cheerRecent: prev && Array.isArray(prev.cheerRecent) ? prev.cheerRecent.slice(-40) : [],
    lastCheerCat: prev ? prev.lastCheerCat || '' : '',
    lastReward: prev ? prev.lastReward || null : null,
    letters: cleanLetters(b.letters),
    lastLetter: prev ? num(prev.lastLetter) : 0,
    lastWeek: prev ? prev.lastWeek || '' : '',
    todos,
    // 앱을 연 때까지 지난 할 일 시각은 화면에서 봤으니 다시 알리지 않아요
    lastTodo: markReminders(todos, prev && prev.lastTodo, now),
    lastOpen,
    checkedDay: /^\d{4}-\d{2}-\d{2}$/.test(String(b.checkedDay || '')) ? String(b.checkedDay) : (prev ? prev.checkedDay || '' : ''),
    lastNudge: prev ? prev.lastNudge || 0 : 0,
    nudgeFor: prev ? prev.nudgeFor || 0 : 0,
    nudgeCount: prev ? prev.nudgeCount || 0 : 0,
    updatedAt: now
  };
  await putSub(id, rec);
  return json({ ok: true });
}
