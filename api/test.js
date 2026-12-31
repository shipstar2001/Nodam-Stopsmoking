import { idFor, getSub, delSub } from './_lib/store.js';
import { send, json, body } from './_lib/push.js';
import { cheersFor } from './_lib/plan.js';
import { pickCheer } from '../public/cheers.js';

// 등록된 기기에만 테스트 알림을 보내요.
export async function POST(request) {
  const b = await body(request);
  if (!b || typeof b.endpoint !== 'string') return json({ error: 'endpoint가 필요해요' }, 400);
  const id = idFor(b.endpoint);
  const sub = await getSub(id);
  if (!sub) return json({ error: '등록되지 않은 기기예요' }, 404);
  try {
    // 누를 때마다 다른 응원 문구가 와요
    const now = Date.now(), c = pickCheer(cheersFor(sub, now), Array.isArray(sub.cheerRecent) ? sub.cheerRecent.slice(-120) : []);
    await send(sub.subscription, { tag: 'test', title: '알림이 잘 와요', body: c ? c.text : '오늘도 참아 봐요. 피우고 싶으면 앱부터 열어요.', url: '/' });
    return json({ ok: true });
  } catch (e) {
    if (e.statusCode === 404 || e.statusCode === 410) { await delSub(id); return json({ error: '구독이 만료됐어요. 알림을 다시 켜 주세요' }, 410); }
    console.error('test push failed', e.statusCode, e.body || e.message);
    return json({ error: '보내지 못했어요', status: e.statusCode || null }, 502);
  }
}
