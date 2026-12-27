// 토스 푸시 알림 규칙 테스트: node scripts/test-alarm.mjs  (한 달 치 알림을 보려면 뒤에 show)
import assert from 'node:assert/strict';
import { save, run, remove, due, idOf, tokenOf, idFromToken, clean } from '../api/_lib/alarm.js';
import { ALARMS, STAGE_CHANGE, STAGE_DAYS, TRIGGER_WORD } from '../public/alarms.js';
import { memdb } from './memdb.mjs';

const MIN = 6e4, HOUR = 36e5, DAY = 864e5, CODES = Object.fromEntries(ALARMS.map(a => [a.id, 'nodaam-' + a.id]));
const kst = (d, h, m = 0) => Date.UTC(2026, 11, d, h - 9, m), str = t => new Date(t + 9 * HOUR).toISOString().slice(5, 16).replace('T', ' ');
const dateOf = t => new Date(t + 9 * HOUR).toISOString().slice(0, 10);
const text = (id, c) => { const a = ALARMS.find(x => x.id === id); return `[${a.title}] ` + a.body.replace(/\{\{(\w+)\}\}/g, (_, k) => { assert.ok(c[k], id + ' ' + k); return c[k]; }); };
const all = { risk: true, stage: true, reward: true, record: true, letter: true, week: true };

// 콘솔 문구 규칙: 제목 7자, 본문 25자(변수는 2자), 본문은 '요.'로 끝남
for (const a of ALARMS) {
  const n = s => [...s.replace(/\{\{\w+\}\}/g, '00')].length;
  assert.ok(n(a.title) <= 7 && n(a.body) <= 25 && a.body.endsWith('요.'), a.id);
}
// 15분마다 서버가 도는 것처럼 돌려요. user(t, state)는 앱을 열었으면 새 값을 돌려줘요.
async function simulate({ quitAt, from, days, state, user, send }) {
  const db = memdb(), id = idOf('key'), got = []; let st = { quitAt, on: all, ...state }, now = from;
  await save(db, id, 'key', st, now);
  for (now = Math.ceil(from / (15 * MIN)) * 15 * MIN; now < from + days * DAY; now += 15 * MIN) {
    const o = user && user(now, st); if (o) { st = { ...st, ...o }; await save(db, id, '', st, now); }
    await run(db, async (code, key, c) => { assert.equal(key, 'key'); if (send) await send(now, code); got.push({ at: now, id: code.slice(7), c, text: text(code.slice(7), c) }); }, CODES, now);
  }
  return { db, id, got };
}
const perDay = got => Math.max(0, ...Object.values(got.reduce((a, x) => (a[dateOf(x.at)] = (a[dateOf(x.at)] || 0) + 1, a), {})));
const hour = t => new Date(t + 9 * HOUR).getUTCHours() + new Date(t + 9 * HOUR).getUTCMinutes() / 60;

// 1) 매일 저녁 7시에 앱을 여는 사람의 한 달: 이틀에 한 번은 기록을 잊어요
const q = kst(1, 22, 30), open = (t, st) => {
  if (hour(t) !== 19) return null;
  const d = Math.floor((t - q) / DAY); return { checked: d % 2 ? dateOf(t) : st.checked, craveAt: d < 20 ? t - HOUR : st.craveAt };
};
const A = await simulate({ quitAt: q, from: q + MIN, days: 35, state: { riskHour: 13, trig: 'coffee', recordHour: 20, rewardAt: q + 7 * DAY + HOUR, rewardId: 'w1|치킨', rewardName: '치킨' }, user: open });
if (process.argv[2] === 'show') { A.got.forEach(x => console.log(str(x.at), x.text)); console.log(A.got.length + '개 / 35일'); }
const of = id => A.got.filter(x => x.id === id);
assert.ok(perDay(A.got) <= 2);
A.got.forEach((x, i) => i && assert.ok(x.at - A.got[i - 1].at >= 2 * HOUR));
assert.deepEqual(of('stage').map(x => x.c.day), ['1', '3', '7', '14', '30']);
of('stage').concat(of('reward')).forEach(x => assert.ok(hour(x.at) >= 8 && hour(x.at) < 21, str(x.at)));
assert.equal(of('reward').length, 1);
assert.ok(of('risk').length >= 18 && of('risk').every(x => x.at < q + 24 * DAY) && of('risk').every(x => hour(x.at) === 12.75 && x.c.trigger === '커피'));
assert.ok(of('record').length >= 8 && of('record').every(x => Math.floor((x.at - q) / DAY) % 2 === 0), '기록한 날에는 보내지 않아요');
assert.equal(new Set(of('record').map(x => dateOf(x.at))).size, of('record').length);

// 1-2) 편지: 열리는 날 아침 한 번, 쓴 날 수와 함께. 매주 앱을 열었어도 월요일 아침 리포트는 한 주에 한 번
const LT = [7, 14, 30].map(d => ({ open: kst(1 + d, 9), days: d }));
const A2 = await simulate({ quitAt: q, from: q + MIN, days: 35, state: { riskHour: 13, trig: 'coffee', letters: LT }, user: t => hour(t) === 19 ? { letters: LT.filter(l => l.open > t) } : null });
const of2 = id => A2.got.filter(x => x.id === id);
assert.deepEqual(of2('letter').map(x => [str(x.at), x.c.day]), [['12-08 09:00', '7'], ['12-15 09:00', '14'], ['12-31 09:00', '30']]);
assert.ok(of2('week').length === 5 && of2('week').every(x => new Date(x.at + 9 * HOUR).getUTCDay() === 1 && hour(x.at) >= 9 && hour(x.at) < 11), of2('week').map(x => str(x.at)));
assert.ok(perDay(A2.got) <= 2); A2.got.forEach((x, i) => i && assert.ok(x.at - A2.got[i - 1].at >= 2 * HOUR));
// 월요일 아침 일찍 앱을 열었으면 리포트를 이미 봤으니 보내지 않아요
const A3 = await simulate({ quitAt: q, from: q + MIN, days: 21, state: { on: { week: true } }, user: t => hour(t) === 7 ? {} : null }); assert.equal(A3.got.length, 0);
// 시작 전에 쓴 편지, 30일 동안 앱을 안 연 사람의 편지도 한 번은 알려요
const A4 = await simulate({ quitAt: kst(20, 9), from: kst(1, 8), days: 40, state: { on: { letter: true }, letters: LT } }); assert.deepEqual(A4.got.map(x => x.c.day), ['7', '14', '30']);

// 2) 앱을 안 여는 사람: 3일 뒤에는 단계 알림만, 30일 뒤에는 아무것도. 지난주에 열었으면 주간 리포트는 한 번
const B = await simulate({ quitAt: kst(1, 9), from: kst(1, 9, 5), days: 60, state: { riskHour: 9, trig: 'morning', recordHour: 21 } });
assert.ok(B.got.filter(x => x.id === 'risk' || x.id === 'record').every(x => x.at < kst(4, 9, 5)));
assert.deepEqual(B.got.filter(x => x.at > kst(4, 9, 5) && x.id !== 'week').map(x => x.c.day), ['3', '7', '14', '30']); assert.deepEqual(B.got.filter(x => x.id === 'week').map(x => dateOf(x.at)), ['2026-12-07']);
assert.equal(await B.db.zcard('quit:al:due'), 0);

// 3) 다시 시작하면 1일부터, 켜기 전에 지난 단계와 앱에서 본 보상은 보내지 않음
const c0 = kst(20, 10), C = await simulate({ quitAt: c0 - 40.5 * DAY, from: c0, days: 6, state: { rewardAt: c0 - HOUR, rewardId: 'm1|신발', rewardName: '신발' }, user: t => t === kst(21, 9) ? { quitAt: t } : null });
assert.deepEqual(C.got.filter(x => x.id === 'stage').map(x => x.c.day), ['1', '3']); assert.equal(C.got.filter(x => x.id === 'reward').length, 0);

// 4) 2주가 지나고 3일 동안 욕구 기록이 없으면 고비 알림을 멈춤, 끈 알림은 안 감
const D = await simulate({ quitAt: kst(1, 9) - 60 * DAY, from: kst(1, 9), days: 20, state: { on: { risk: true }, riskHour: 15, craveAt: kst(1, 8) }, user: t => hour(t) === 10 ? {} : null });
assert.ok(D.got.length === 3 && D.got.every(x => x.id === 'risk'), D.got.length);

// 5) 보내기에 실패하면 기록을 되돌리고, 연달아 5번이면 쉼
let tries = 0;
const E = await simulate({ quitAt: kst(1, 9), from: kst(1, 9, 5), days: 2, state: { on: { stage: true } }, send: () => { if (tries++ < 2) throw new Error('x'); } });
assert.deepEqual(E.got.map(x => x.c.day), ['1']); assert.equal(tries, 3);
tries = 0; const F = await simulate({ quitAt: kst(1, 9), from: kst(1, 9, 5), days: 9, state: { on: { stage: true } }, send: () => { tries++; throw new Error('x'); } });
assert.equal(F.got.length, 0); assert.equal(tries, 5); assert.equal(await F.db.zcard('quit:al:due'), 0);

// 6) 토큰, 이상한 값, 지우기
const id = idOf('key'), tk = tokenOf(id, 's');
assert.equal(idFromToken(tk, 's'), id); assert.equal(idFromToken(tk, 'other'), null); assert.equal(idFromToken(tk.slice(0, -1) + (tk.endsWith('0') ? '1' : '0'), 's'), null); assert.equal(idFromToken(null, 's'), null);
assert.throws(() => clean({}, 0)); assert.equal(clean({ quitAt: 1, riskHour: 99, trig: '<b>', recordHour: 3, on: { risk: 'yes' } }, 5).on.risk, false);
await assert.rejects(save(memdb(), id, '', { quitAt: 1 }, 5), { status: 404 });
await remove(A.db, A.id); assert.equal(await A.db.hgetall('quit:al:' + A.id), null); assert.equal(await A.db.zcard('quit:al:due'), 0);
assert.ok(STAGE_DAYS.every(d => STAGE_CHANGE[d]) && TRIGGER_WORD.other);
assert.equal(due(clean({ quitAt: kst(1, 9), on: all }, kst(1, 9)), {}, kst(1, 8)), null);
console.log('ok: alarm');
