import { allSubs, putSub, delSub, alarmDb } from './_lib/store.js';
import { send, json } from './_lib/push.js';
import { plan } from './_lib/plan.js';
import { run, newsOf } from './_lib/alarm.js';
import { sendAlarm, tossReady } from './_lib/toss.js';
import { ALARMS, alarmOf } from '../public/alarms.js';
import { NEWS } from '../public/news.js';

// Vercel Schedules가 15분마다 부르는 경로. CRON_SECRET이 맞을 때만 일해요.
export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return new Response('Unauthorized', { status: 401 });
  }
  const now = Date.now();
  // 토스 푸시: 인증서를 넣은 뒤부터 보내요. 여기서 문제가 생겨도 웹 알림은 그대로 보내요.
  const toss = tossReady() ? await run(alarmDb(), sendAlarm, Object.fromEntries(ALARMS.map(a => [a.id, a.code])), now, { news: newsOf(NEWS, alarmOf('news').code) }).catch(e => { console.error('toss alarm', e.message); return { error: true }; }) : null;
  const subs = await allSubs();
  let sent = 0, removed = 0, failed = 0;

  for (const s of subs) {
    const items = plan(s, now);
    if (!items.length) continue;
    const patch = {};
    let gone = false;
    for (const it of items) {
      try {
        await send(s.subscription, { tag: it.tag, title: it.title, body: it.body, url: it.url || '/' });
        Object.assign(patch, it.patch);
        sent++;
      } catch (e) {
        if (e.statusCode === 404 || e.statusCode === 410) { gone = true; break; }
        failed++;
        console.error('push failed', e.statusCode, e.body || e.message);
      }
    }
    if (gone) { await delSub(s.id); removed++; continue; }
    if (Object.keys(patch).length) {
      const { id, ...rec } = s;
      await putSub(id, { ...rec, ...patch });
    }
  }
  return json({ ok: true, subs: subs.length, sent, failed, removed, toss });
}

export const POST = GET;
