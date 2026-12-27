// 그래프 계산 점검: node scripts/test-charts.mjs
import assert from 'node:assert/strict';
import { niceMax, wonShort, moneyModel, moneyChart, cravBins, columns, pairs, hbar, peaksOf, whenCounts, journeyPos, nearList, gapText, lanes } from '../public/charts.js';
const DAY = 864e5;

// 눈금
for (const [v, r] of [[1, 1], [2, 2], [6, 6], [7, 8], [9, 10], [11, 20], [31950, 40000], [826425, 1000000], [2472000, 3000000]]) assert.equal(niceMax(v), r, v + '');
assert.equal(niceMax(1, 3), 3); assert.equal(niceMax(0, 3), 3);
assert.deepEqual([500, 15000, 1000000, 120000000].map(wonShort), ['500', '1.5만', '100만', '1.2억']);

// 돈: 오늘까지와 끝의 금액이 화면의 숫자와 같아야 해요
const o = { start: 0, now: 10 * DAY, end: 40 * DAY, saved: 22500, money: 90000 }, m = moneyModel(o);
assert.equal(m.cut, .25); assert.equal(m.at(.25).won, 22500); assert.equal(m.at(1).won, 90000); assert.equal(m.at(0).won, 0); assert.equal(m.at(.25).t, 10 * DAY); assert.equal(m.at(9).won, 90000);
assert.ok(m.at(.2).past && !m.at(.3).past); assert.equal(m.y(m.max), 0);
const now = moneyModel({ ...o, end: o.now, money: 22500 }); assert.equal(now.cut, 1); assert.equal(now.at(1).won, 22500);
const before = moneyModel({ start: 0, now: 0, end: 30 * DAY, saved: 0, money: 67500 }); assert.equal(before.at(1).won, 67500); assert.equal(before.at(0).won, 0);
assert.ok(moneyChart(o, ['a', 'b']).includes('class="fu"') && !moneyChart({ ...o, end: o.now, money: 22500 }, ['a', 'b']).includes('class="fu"'));
for (const x of [o, { ...o, end: o.now }, { start: 0, now: 0, end: DAY, saved: 0, money: 1 }]) assert.ok(!/NaN|Infinity/.test(moneyChart(x, ['a', 'b'])));

// 날짜별 막대: 자정 기준, 범위 밖은 빼요
const t = new Date(2026, 11, 22, 0, 30).getTime(), at = (d, h) => new Date(2026, 11, d, h).getTime(), L = [{ at: at(22, 0), outcome: 'resisted' }, { at: at(21, 23), outcome: 'smoked' }, { at: at(9, 1), outcome: 'resisted' }, { at: at(8, 23), outcome: 'resisted' }];
const B = cravBins(L, t, 14, 1); assert.equal(B.length, 14); assert.deepEqual([B[13].ok, B[12].bad, B[0].ok], [1, 1, 1]); assert.equal(B.reduce((a, b) => a + b.ok + b.bad, 0), 3); assert.equal(new Date(B[0].from).getDate(), 9);
const W = cravBins(L, t, 12, 7); assert.equal(W[11].ok + W[11].bad, 2); assert.equal(W[10].ok, 1); assert.equal(W[9].ok, 1); assert.equal((W[11].to - W[11].from) / DAY, 6);
assert.ok(columns([{ ok: 0, bad: 0, tip: '' }]).includes('class="no"')); assert.equal((columns([{ ok: 2, tip: '' }, { ok: 1, tip: '' }], { hot: [0] }).match(/ top"/g) || []).length, 1);
assert.equal(hbar([[0, 'ok']], 5).includes('<i'), false);
assert.deepEqual(peaksOf([1, 3, 3]), [1, 2]); assert.deepEqual(peaksOf([0, 0]), []);
const w = whenCounts(L); assert.equal(w.hour[0], 2); assert.equal(w.hour[5], 2); assert.equal(w.week[2], 2);

// 두 주 비교: 지난주가 없으면(null) 막대를 하나만 그려요
const P = pairs([{ a: 2, b: 0, label: '월', tip: '' }, { a: null, b: 1, label: '화', tip: '' }]); assert.equal((P.match(/class="pv"/g) || []).length, 1); assert.equal((P.match(/class="ok"/g) || []).length, 1); assert.equal((P.match(/class="no"/g) || []).length, 1); assert.ok(!/NaN/.test(P));

// 여정: 표시한 날에는 그 표시 위에, 날이 늘면 뒤로 가지 않아요
const M = [1, 3, 14, 30, 100, 365]; M.forEach((d, i) => assert.ok(Math.abs(journeyPos(d, M) - (i + .5) / 6) < 1e-9)); assert.equal(journeyPos(0, M), 0); assert.ok(journeyPos(5000, M) <= 1);
for (let d = 0, p = -1; d < 400; d += .7) { const x = journeyPos(d, M); assert.ok(x >= p); p = x; }

// 대회: 내 앞뒤만 남겨요
const R = Array.from({ length: 12 }, (_, i) => ({ rank: i + 1, n: 12 - i, stars: 3 }));
assert.deepEqual(nearList(R, 7), [0, 1, 2, null, 6, 7, 8]); assert.deepEqual(nearList(R, 11), [0, 1, 2, null, 10, 11]); assert.deepEqual(nearList(R, 0), [0, 1, 2]); assert.deepEqual(nearList(R, 5), [0, 1, 2, 3, 4, 5, 6]);
assert.equal(nearList(R, 7, true).length, 12); assert.equal(nearList(R.slice(0, 7), 6).length, 7);
assert.equal(gapText(R, 0), '맨 앞에 있어요'); assert.equal(gapText(R, 3), '바로 앞사람과 1일 차이');
assert.equal(gapText([{ rank: 1, n: 2, stars: 3 }, { rank: 1, n: 2, stars: 3 }], 1), '공동 1위예요'); assert.equal(gapText([{ rank: 1, n: 2, stars: 3 }, { rank: 2, n: 2, stars: 1 }], 1), '바로 앞사람과 별 2개 차이');
assert.deepEqual(lanes([1, 0, 1, 1, 0, 0], 5, 2), ['old', 'miss', 'on', 'on', '', '']);
console.log('ok: charts');
