import { alarmDb } from './_lib/store.js';
import { body } from './_lib/push.js';
import { reply, LIVE, PRIVATE } from './_lib/cors.js';
import { exchange, sendTest, tossReady, whyFailed } from './_lib/toss.js';
import { save, remove, keyOf, idOf, tokenOf, idFromToken, newsOf } from './_lib/alarm.js';
import { alarmOf } from '../public/alarms.js';
import { NEWS } from '../public/news.js';

// 토스 푸시 알림: on(켜기) sync(앱을 열었거나 값이 바뀜) off(모두 끄기) test(QR로 연 시험 앱에서만)
const SAMPLE = { risk: { trigger: '커피' }, stage: { day: '14', change: '혈액순환이 좋아지는' }, reward: { reward: '치킨' }, record: { day: '14' }, letter: { day: '7' }, week: {}, todo: { todo: '물병 챙기기' }, news: { feature: NEWS.feature || '새' } };
const fail = (status, error) => Object.assign(new Error(error), { status });

async function handle(request) {
  const secret = process.env.CRON_SECRET, now = Date.now(), b = await body(request);
  if (!secret || !tossReady()) throw fail(503, '알림 서버가 아직 준비되지 않았어요');
  if (!b) throw fail(400, '요청이 올바르지 않아요');
  const db = alarmDb(), from = { live: request.headers.get('origin') === LIVE, news: newsOf(NEWS, alarmOf('news').code) };
  if (b.action === 'on') {
    if (typeof b.code !== 'string' || !b.code || b.code.length > 2000) throw fail(400, '토스 인증 코드가 필요해요');
    const anonKey = await exchange(b.code), id = idOf(anonKey);
    await save(db, id, anonKey, b.state, now, from);
    return { ok: true, token: tokenOf(id, secret) };
  }
  const id = idFromToken(b.token, secret);
  if (!id) throw fail(401, '알림을 다시 켜 주세요');
  if (b.action === 'sync') { await save(db, id, '', b.state, now, from); return { ok: true }; }
  if (b.action === 'off') { await remove(db, id); return { ok: true }; }
  if (b.action === 'test') {
    const a = alarmOf(b.id), anonKey = await keyOf(db, id);
    if (request.headers.get('origin') !== PRIVATE) throw fail(403, '시험 앱에서만 보낼 수 있어요');
    if (!a || !a.code || !anonKey) throw fail(404, '알림을 먼저 켜 주세요');
    // 시험 앱에서만 쓰므로 토스가 알려 준 실패 사유를 그대로 돌려줘요
    try { const r = await sendTest(a.code, anonKey, SAMPLE[a.id], String(b.deploymentId || '')); return { ok: true, push: Number(r.sentPushCount) || 0, inbox: Number(r.sentInboxCount) || 0 }; }
    catch (e) { console.error('alarm test', a.id, e.code || '', e.message); throw fail(502, whyFailed(e)); }
  }
  throw fail(400, '알 수 없는 요청이에요');
}
export const OPTIONS = request => reply(request, null, 204);
export async function POST(request) {
  try { return reply(request, await handle(request)); } catch (e) {
    if (!e.status) console.error('alarm', e.code || '', e.message);
    return reply(request, { error: e.status ? e.message : '알림 서버에 문제가 생겼어요', code: e.code || undefined }, e.status || 502);
  }
}
