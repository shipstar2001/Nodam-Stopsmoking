// 토스 푸시 알림 규칙 테스트: node scripts/test-alarm.mjs  (한 달 치 알림을 보려면 뒤에 show)
import assert from 'node:assert/strict';
import { save, run, remove, due, idOf, tokenOf, idFromToken, clean, newsOf } from '../api/_lib/alarm.js';
import { whyFailed } from '../api/_lib/toss.js';
import { ALARMS, STAGE_CHANGE, STAGE_DAYS, TRIGGER_WORD, peakOf, trigOf, riskWeekOf } from '../public/alarms.js';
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
async function simulate({ quitAt, from, days, state, user, send, news, live }) {
  const db = memdb(), id = idOf('key'), got = []; let st = { quitAt, on: all, ...state }, now = from;
  const opt = t => ({ news, live: live !== undefined && t >= live });
  await save(db, id, 'key', st, now, opt(now));
  for (now = Math.ceil(from / (15 * MIN)) * 15 * MIN; now < from + days * DAY; now += 15 * MIN) {
    const o = user && user(now, st); if (o) { st = { ...st, ...o }; await save(db, id, '', st, now, opt(now)); }
    await run(db, async (code, key, c) => { assert.equal(key, 'key'); if (send) await send(now, code); got.push({ at: now, id: code.slice(7), c, text: text(code.slice(7), c) }); }, CODES, now, { news });
  }
  return { db, id, got };
}
const perDay = got => Math.max(0, ...Object.values(got.reduce((a, x) => (a[dateOf(x.at)] = (a[dateOf(x.at)] || 0) + 1, a), {})));
const hour = t => new Date(t + 9 * HOUR).getUTCHours() + new Date(t + 9 * HOUR).getUTCMinutes() / 60;

// 1) 고비 알림을 보고 오후 1시에, 또 매일 저녁 7시에 앱을 여는 사람의 한 달: 이틀에 한 번은 기록을 잊어요
const q = kst(1, 22, 30), open = (t, st) => {
  if (hour(t) === 13) return {};
  if (hour(t) !== 19) return null;
  const d = Math.floor((t - q) / DAY); return { checked: d % 2 ? dateOf(t) : st.checked, craveAt: d < 20 ? t - HOUR : st.craveAt };
};
const A = await simulate({ quitAt: q, from: q + MIN, days: 35, state: { riskHour: 13, trig: 'coffee', recordHour: 20, rewardAt: q + 7 * DAY + HOUR, rewardId: 'w1|치킨', rewardName: '치킨' }, user: open });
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

// 7) 고비 알림이 온 뒤 세 시간 안에 앱을 열지 않은 일이 3번 이어지면 이틀에 한 번, 다시 보고 열면 매일
const days = L => L.map(x => Number(dateOf(x.at).slice(8)));
const G = await simulate({ quitAt: kst(1, 9), from: kst(1, 9), days: 14, state: { on: { risk: true }, riskHour: 13 }, user: t => hour(t) === 20 || dateOf(t) >= '2026-12-08' && hour(t) === 13.5 ? {} : null });
assert.deepEqual(days(G.got), [1, 2, 3, 5, 7, 9, 10, 11, 12, 13, 14]);
// 오늘 기록도 같아요. 저녁 8시 알림을 열어 보지 않고 다음 날 낮에만 여는 사람
const G2 = await simulate({ quitAt: kst(1, 9), from: kst(1, 9), days: 12, state: { on: { record: true }, recordHour: 20 }, user: t => hour(t) === 12 ? {} : null });
assert.deepEqual(days(G2.got), [2, 3, 4, 6, 8, 10, 12]);
// 알림을 보고 연 사람은 줄지 않아요
const G3 = await simulate({ quitAt: kst(1, 9), from: kst(1, 9), days: 8, state: { on: { record: true }, recordHour: 20 }, user: t => hour(t) === 22 ? {} : null });
assert.deepEqual(days(G3.got), [2, 3, 4, 5, 6, 7, 8]);
// 보내기에 실패한 날은 열어 보지 않은 횟수에 넣지 않아요
const G4 = await simulate({ quitAt: kst(1, 9), from: kst(1, 9), days: 5, state: { on: { risk: true }, riskHour: 13 }, user: t => hour(t) === 20 ? {} : null, send: t => { if (dateOf(t) === '2026-12-02') throw new Error('x'); } });
assert.deepEqual(days(G4.got), [1, 3, 4]);

// 8) 요일마다 다른 고비 시각. 2026-12-01은 화요일. 기록이 모자란 요일은 전체에서 가장 잦은 시각(13시)
const RW = [null, null, { h: 18, t: 'alcohol' }, null, null, { h: 22, t: 'people' }, null];
const W = await simulate({ quitAt: kst(1, 9), from: kst(1, 9), days: 7, state: { on: { risk: true }, riskHour: 13, trig: 'coffee', riskWeek: RW }, user: t => [14, 19, 22].includes(hour(t)) ? {} : null });
assert.deepEqual(W.got.map(x => str(x.at) + ' ' + x.c.trigger), ['12-01 17:45 술자리', '12-02 12:45 커피', '12-03 12:45 커피', '12-04 21:45 모임', '12-05 12:45 커피', '12-06 12:45 커피', '12-07 12:45 커피']);
assert.equal(clean({ quitAt: 1, riskWeek: [{ h: 3, t: 'x' }] }, 5).riskWeek, null); assert.deepEqual(clean({ quitAt: 1, riskWeek: [{ h: 3, t: 'meal' }, { h: 9, t: '<b>' }, 0, 'x', {}, null, { h: 22, t: 'meal' }] }, 5).riskWeek, [null, { h: 9, t: 'other' }, null, null, null, null, { h: 22, t: 'meal' }]);
// 앱에서 고르는 시각: 요일마다 3개부터, 60일이 지난 기록은 빼요
const at = (d, h) => new Date(2026, 11, d, h, 10).getTime(), NOW = at(30, 9), lg = (d, h, t) => ({ at: at(d, h), trigger: t });
const LG = [lg(8, 18, 'alcohol'), lg(15, 18, 'alcohol'), lg(22, 19, 'people'), lg(9, 13, 'coffee'), lg(16, 13, 'coffee'), lg(10, 13, 'coffee'), lg(11, 13, 'meal'), { at: NOW - 61 * DAY, trigger: 'meal' }];
assert.equal(peakOf(LG, NOW), 13); assert.equal(trigOf(LG, 13), 'coffee'); assert.equal(peakOf(LG.slice(0, 2), NOW), null);
// 똑같이 잦은 시각이 셋이면 마지막 기록의 시각. 웹 알림에 쓰는 값(near 없음)은 예전처럼 앞선 시각
const TIE = [lg(8, 21, 'meal'), lg(9, 12, 'meal'), lg(10, 17, 'coffee')]; assert.equal(peakOf(TIE, NOW, true), 17); assert.equal(peakOf(TIE, NOW), 12);
assert.deepEqual(riskWeekOf(LG, NOW), [null, null, { h: 18, t: 'alcohol' }, null, null, null, null]);

// 8-2) 고비가 밤 9시인 금요일(4일)에는 저녁 8시의 오늘 기록이 양보해서 고비 알림이 8시 45분에 가요
const FRI = Array(7).fill(null); FRI[5] = { h: 21, t: 'people' };
const E2 = await simulate({ quitAt: kst(1, 9), from: kst(1, 9), days: 6, state: { on: { risk: true, record: true }, riskHour: 13, trig: 'coffee', riskWeek: FRI, recordHour: 20 }, user: t => hour(t) === 14 ? {} : null });
assert.deepEqual(E2.got.filter(x => dateOf(x.at) === '2026-12-04').map(x => [str(x.at), x.id]), [['12-04 20:45', 'risk']]);
assert.deepEqual(E2.got.filter(x => dateOf(x.at) === '2026-12-03').map(x => x.id), ['risk', 'record']);

// 9) 새 기능: 출시된 토스 앱이 새 버전으로 열린 뒤에, 예전 버전만 열어 본 사람에게 한 번
const NW = newsOf({ v: '2.9.0', feature: '요일별 고비' }, 'nodaam-news'), ON = { news: true };
assert.equal(newsOf({ v: '2.9.0', feature: '요일별 고비' }, ''), null); assert.equal(newsOf({ v: '2.9.0', feature: '' }, 'x'), null);
async function release({ on = ON, relAt, relV = '2.9.0', live = true, days = 10, more = {}, opens }) {
  const db = memdb(), id = idOf('key'), got = []; let v = '2.8.0'; const from = kst(1, 9), st = { quitAt: from - 100 * DAY, on, v, ...more };
  await save(db, id, 'key', st, from, { live: true, news: NW });
  for (let t = from; t < from + days * DAY; t += 15 * MIN) {
    if (t === relAt) await save(db, idOf('other'), 'other', { quitAt: from, on: {}, v: relV }, t, { live, news: NW });
    if (opens && opens(t)) { v = '2.9.0'; await save(db, id, '', { ...st, v }, t, { live: true, news: NW }); }
    await run(db, async (code, k, c) => { got.push([str(t), code.slice(7), k, c.feature || c.trigger]); }, CODES, t, { news: NW });
  }
  return got;
}
assert.deepEqual(await release({ relAt: kst(3, 23) }), [['12-04 10:00', 'news', 'key', '요일별 고비']], '밤에 출시되면 다음 날 오전 10시에 한 번');
assert.deepEqual(await release({ relAt: kst(3, 15) }), [['12-03 15:00', 'news', 'key', '요일별 고비']]);
assert.deepEqual(await release({}), [], '서버만 새 버전이고 토스에는 아직 없으면 보내지 않아요');
assert.deepEqual(await release({ relAt: kst(3, 15), live: false }), [], '시험 앱이 연 것은 출시로 보지 않아요');
assert.deepEqual(await release({ relAt: kst(3, 15), relV: '2.8.0' }), []);
assert.deepEqual(await release({ relAt: kst(3, 15), relV: '999.0.0' }), []);
assert.deepEqual(await release({ relAt: kst(3, 15), on: { news: false } }), [], '켜지 않은 사람에게는 보내지 않아요');
assert.deepEqual(await release({ relAt: kst(3, 23), opens: t => t === kst(4, 9) }), [], '먼저 새 버전을 연 사람에게는 보내지 않아요');
// 고비 알림을 밀어내지 않아요: 오후 1시가 고비면 두 시간 안쪽인 11시에는 보내지 않고, 고비 알림이 간 뒤에 보내요
const RN = await release({ relAt: kst(2, 11), on: { news: true, risk: true }, days: 2, more: { quitAt: kst(1, 8), riskHour: 13 }, opens: null });
assert.deepEqual(RN.map(x => x[0] + ' ' + x[1]), ['12-01 12:45 risk', '12-02 12:45 risk', '12-02 14:45 news']);

// 10) 시험 알림이 실패한 이유
const E1 = (m, o) => whyFailed(Object.assign(new Error(m), o));
assert.equal(E1('도착한 알림이 없어요: 알림 꺼짐', { code: 'NOT_DELIVERED' }), '도착한 알림이 없어요: 알림 꺼짐');
assert.equal(E1('HTTP 403', { code: 403, http: 403 }), 'HTTP 403. 콘솔에서 승인 상태와 인증서를 확인해 주세요');
assert.equal(E1('변수가 없어요', { code: 'INVALID', http: 400 }), '변수가 없어요 (INVALID). 콘솔에 등록한 변수 이름을 확인해 주세요');
assert.equal(E1('socket hang up', { code: 'ECONNRESET' }), 'socket hang up (ECONNRESET). 인증서를 확인해 주세요');

// 한 달 치 알림 보기: 화요일은 저녁 술자리, 나머지는 오후 1시 커피가 고비이고, 고비 알림은 열어 보지 않는 사람. 승인된 네 가지만 켜요
if (process.argv[2] === 'show') {
  const w = Array(7).fill(null); w[2] = { h: 19, t: 'alcohol' }; w[5] = { h: 21, t: 'people' };
  const M = await simulate({ quitAt: q, from: q + MIN, days: 35, state: { on: { risk: true, stage: true, reward: true, record: true }, riskHour: 13, trig: 'coffee', riskWeek: w, recordHour: 20, rewardAt: q + 7 * DAY + HOUR, rewardId: 'w1|치킨', rewardName: '치킨' }, user: (t, st) => hour(t) === 13 ? null : hour(t) === 18.5 ? open(t + HOUR / 2, st) : null });
  M.got.forEach(x => console.log(str(x.at), x.text)); console.log(M.got.length + '개 / 35일');
}
console.log('ok: alarm');
