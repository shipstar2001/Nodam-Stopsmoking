// 총 기록, 새싹, 저금통 계산 점검: node scripts/test-totals.mjs
import assert from 'node:assert/strict';
import { cigsIn, pastOf, moneyPoints } from '../public/totals.js';
import { GROW, FULL, sproutOf, sproutSvg, coinsOf, CASH, cashOf, cashSvg, pieces, pileSvg, PIGS, pigOf, pigArt, heapSvg } from '../public/widgets.js';
import { moneyModel, moneyChart } from '../public/charts.js';
import { potOf } from '../public/ladder.js';
import { TOUR } from '../public/tour.js';
import { readFileSync } from 'node:fs';
const DAY = 864e5, T = 1e12, now = { quitAt: T + 40 * DAY, perDay: 10, perCig: 225 };

// 지난 도전이 없으면 모두 0
assert.deepEqual(pastOf([], now), { ms: 0, cigs: 0, won: 0, runs: [] });
assert.equal(cigsIn(-5, 10), 0); assert.equal(cigsIn(DAY * 2.35, 10), 23);
// 도전마다 그때의 흡연량과 가격으로 세고, 없으면 지금 값을 써요
const A = [{ start: T, end: T + 10 * DAY, perDay: 20, perCig: 250 }, { start: T + 12 * DAY, end: T + 15 * DAY }], p = pastOf(A, now);
assert.equal(p.cigs, 200 + 30); assert.equal(p.won, 200 * 250 + 30 * 225); assert.equal(p.ms, 13 * DAY); assert.equal(p.runs.length, 2);
// 순서가 섞여도, 서로 겹쳐도 한 번만 세요
assert.deepEqual(pastOf([A[1], A[0]], now), p);
assert.equal(pastOf([{ start: T, end: T + 10 * DAY }, { start: T + 5 * DAY, end: T + 12 * DAY }], now).ms, 12 * DAY);
// 시작 시각을 앞으로 고치면 겹친 부분은 이번 도전으로만 세요
assert.equal(pastOf(A, { ...now, quitAt: T + 4 * DAY }).ms, 4 * DAY);
// 다시 시작한 직후: 총합이 줄지 않아요
for (const d of [.4, 3.7, 29.99]) { const cur = cigsIn(d * DAY, 10), q = pastOf([{ start: T, end: T + d * DAY, perDay: 10, perCig: 225 }], { quitAt: T + d * DAY, perDay: 10, perCig: 225 }); assert.equal(q.cigs, cur); assert.equal(q.won, cur * 225); }
// 개비 가격이 0원이어도 지금 가격으로 바뀌지 않아요
assert.equal(pastOf([{ start: T, end: T + DAY, perDay: 10, perCig: 0 }], now).won, 0);

// 돈 그래프: 처음은 0, 끝은 총 지킨 돈, 도전 사이는 평평하고 뒤로 가지 않아요
const end = T + 50 * DAY, saved = p.won + 100 * 225, pts = moneyPoints(p, now.quitAt, end, saved);
assert.deepEqual(pts[0], [T, 0]); assert.deepEqual(pts.at(-1), [end, saved]);
for (let i = 1; i < pts.length; i++) assert.ok(pts[i][0] >= pts[i - 1][0] && pts[i][1] >= pts[i - 1][1]);
const o = { start: T, now: end, end, saved, money: saved, pts }, m = moneyModel(o);
assert.equal(m.at(1).won, saved); assert.equal(m.at(11 / 50).won, 50000); assert.equal(m.at(30 / 50).won, p.won);
assert.ok(!/NaN|Infinity|undefined/.test(moneyChart(o, ['a', 'b'])));

// 새싹: 단계 이름, 남은 날, 막대가 맞고 그림에 이상한 값이 없어요
assert.deepEqual([0, 1, 6, 7, 21, 30, 60, 100, 400].map(n => sproutOf(n).name), ['씨앗', '새싹', '새싹', '줄기', '꽃봉오리', '꽃', '꽃 세 송이', '꽃밭', '꽃밭']);
assert.equal(sproutOf(10).left, 11); assert.equal(sproutOf(120).left, 30); assert.equal(sproutOf(150).left, 50); assert.equal(sproutOf(-3).n, 0);
for (let n = 0; n < FULL; n++) { const g = sproutOf(n), s = sproutSvg(n); assert.ok(g.left > 0 && g.p >= 0 && g.p < 1, 'p ' + n); if (n >= 100) assert.notEqual(s, sproutSvg(n + g.left), n + '일: 약속한 꽃이 실제로 늘어야 해요'); assert.ok(!/NaN|Infinity|undefined|--\d/.test(s), 'svg ' + n); if (n) assert.notEqual(n < 40 ? s : '', n < 40 ? sproutSvg(n - 1) : ' ', n + '일: 매일 달라져야 해요'); }
assert.equal(GROW.length, 7); assert.equal(FULL, 600); assert.equal(sproutOf(599).left, 1); assert.deepEqual([sproutOf(600).next, sproutOf(900).name], ['', '꽃밭']); assert.equal(sproutSvg(600), sproutSvg(2000));

// 저금통: 넣은 돈 + 안 넣은 돈 = 지킨 돈
for (const [u, put, s] of [[142, 118, 31950], [142, 0, 31950], [142, 142, 31950], [10, 50, 2250], [0, 0, 0], [30, undefined, 6750]]) { const c = coinsOf(u, put, s, 225); assert.equal(c.won + c.inside, s); assert.ok(c.n >= 0 && c.won >= 0 && c.inside >= 0); }
assert.equal(coinsOf(142, 118, 31950, 225).n, 24); assert.equal(coinsOf(142, 0, 31950, 225).inside, 0);
// 돈 그림: 큰 단위부터 나눈 합이 금액과 같고(10원 미만만 빠짐), 쌓인 그림은 지폐 네 장, 동전 여섯 개까지
for (const w of [0, 5, 9, 10, 225, 1575, 5400, 9950, 31950, 88880, 1234567]) { const c = cashOf(w), sum = c.reduce((a, [i, n]) => a + CASH[i][0] * n, 0); assert.equal(sum, w - w % 10); assert.ok(c.every(([i, n]) => n > 0 && (i === 0 || n * CASH[i][0] < CASH[i - 1][0]))); }
assert.deepEqual(cashOf(5400).map(([i, n]) => CASH[i][2] + n), ['오천원1', '100원4']);
for (const w of [225, 5400, 31950, 99990, 5e6]) { const k = pieces(w), b = k.filter(i => CASH[i][1]); assert.ok(b.length <= 4 && k.length - b.length <= 6 && k.length > 0); assert.equal(pileSvg(k).match(/class="pc"/g).length, k.length); k.forEach((_, i) => assert.ok(pileSvg(k).includes('data-k="' + i + '"'))); assert.ok(!/NaN|undefined/.test(pileSvg(k))); }
assert.deepEqual([pieces(0), pieces(4)], [[], [7]]); assert.ok(!pileSvg([]).includes('class="pc"'));
CASH.forEach((_, i) => assert.ok(cashSvg(i).startsWith('<svg') && !/NaN|undefined/.test(cashSvg(i))));
assert.deepEqual([0, 9999, 1e4, 29999, 3e4, 999999, 1e6, 5e6].map(w => pigOf(w).i), [0, 0, 1, 1, 2, 6, 7, 7]);
assert.deepEqual([pigOf(26550).next, pigOf(26550).left, pigOf(1e6).next, pigOf(1e6).p], ['목도리', 3450, '', 1]);
PIGS.forEach((p, i) => { const s = pigArt(i, pigOf(p[0]).p); assert.ok(s.startsWith('<svg') && !/NaN|undefined/.test(s), p[1]); });
assert.equal(heapSvg(0), ''); assert.ok(heapSvg(.01).includes('<ellipse'));

// 다시 시작해도 쓰지 않은 보상 돈이 남아요
assert.equal(potOf({ ratio: .5, claimed: {}, items: {}, carry: 3000 }, 2000), 4000);

// 사용법이 짚는 곳이 화면에 있어야 해요
const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
for (const t of TOUR) { assert.ok(t.at.split(',').some(a => html.includes('id="' + a.trim().slice(1) + '"')), t.at); assert.ok(t.t.length <= 20 && t.d.length <= 60, t.t); }
console.log('총 기록·새싹·저금통·사용법 점검 통과');
