// 총 기록, 새싹, 저금통 계산 점검: node scripts/test-totals.mjs
import assert from 'node:assert/strict';
import { cigsIn, pastOf, moneyPoints } from '../public/totals.js';
import { GROW, FULL, fruits, sproutOf, sproutSvg, coinsOf, CASH, cashOf, cashSvg, layCash, pieces, SLOTS, PIGS, pigOf, pigArt, heapSvg } from '../public/widgets.js';
import { moneyModel, moneyChart } from '../public/charts.js';
import { bankOf, nextReward, potOf } from '../public/ladder.js';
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
assert.deepEqual([0, 1, 6, 7, 21, 30, 60, 100, 149, 150, 200, 300, 365, 500, 730, 1000, 3000].map(n => sproutOf(n).name), ['씨앗', '새싹', '새싹', '줄기', '꽃봉오리', '꽃', '꽃 세 송이', '꽃밭', '꽃밭', '어린나무', '푸른 나무', '꽃나무', '열매나무', '새집 나무', '그네 나무', '숲', '숲']);
assert.equal(sproutOf(10).left, 11); assert.deepEqual([sproutOf(120).next, sproutOf(120).left], ['어린나무', 30]); assert.deepEqual([sproutOf(370).next, sproutOf(370).left], ['다음 열매', 20]); assert.deepEqual([sproutOf(495).next, sproutOf(495).left], ['새집 나무', 5]); assert.equal(sproutOf(-3).n, 0);
for (let n = 0; n < FULL; n++) { const g = sproutOf(n), s = sproutSvg(n); assert.ok(g.left > 0 && g.p >= 0 && g.p < 1, 'p ' + n); assert.ok(!/NaN|undefined/.test(s), 'svg ' + n); assert.notEqual(s, sproutSvg(n + g.left), n + '일: 약속한 변화가 실제로 보여야 해요'); if (g.next === '다음 열매') assert.equal(fruits(n + g.left), fruits(n) + 1); }
assert.equal(GROW.length, 14); assert.equal(FULL, 1000); assert.equal(sproutOf(999).left, 1); assert.deepEqual([sproutOf(1000).next, sproutOf(1000).p], ['', 1]); assert.equal(sproutSvg(1000), sproutSvg(4000));
// 전에 피운 둘레의 꽃은 나무가 된 뒤에도 줄지 않아요
for (const [n, k] of [[100, 2], [150, 3], [350, 7], [600, 12], [1000, 12]]) assert.ok((sproutSvg(n).match(/V1[0-3][\d.]*" class="stem" stroke-width="2.6"/g) || []).length === k, n + '일의 꽃');

// 저금통: 넣은 돈 + 안 넣은 돈 = 지킨 돈
for (const [u, put, s] of [[142, 118, 31950], [142, 0, 31950], [142, 142, 31950], [10, 50, 2250], [0, 0, 0], [30, undefined, 6750]]) { const c = coinsOf(u, put, s, 225); assert.equal(c.won + c.inside, s); assert.ok(c.n >= 0 && c.won >= 0 && c.inside >= 0); }
assert.equal(coinsOf(142, 118, 31950, 225).n, 24); assert.equal(coinsOf(142, 0, 31950, 225).inside, 0);
// 돈 그림: 큰 단위부터 나눈 합이 금액과 같고(10원 미만만 빠짐), 쌓인 그림은 지폐 네 장, 동전 여섯 개까지
for (const w of [0, 5, 9, 10, 225, 1575, 5400, 9950, 31950, 88880, 1234567]) { const c = cashOf(w), sum = c.reduce((a, [i, n]) => a + CASH[i][0] * n, 0); assert.equal(sum, w - w % 10); assert.ok(c.every(([i, n]) => n > 0 && (i === 0 || n * CASH[i][0] < CASH[i - 1][0]))); }
assert.deepEqual(cashOf(5400).map(([i, n]) => CASH[i][2] + n), ['오천원1', '100원4']);
for (const w of [225, 5400, 31950, 99990, 5e6]) { const k = pieces(w), b = k.filter(i => CASH[i][1]); assert.ok(b.length <= 4 && k.length - b.length <= 6 && k.length > 0 && k.length <= SLOTS.length); }
assert.deepEqual([pieces(0), pieces(4)], [[], [7]]);
// 하나씩 주우면 남은 돈은 자리를 지키고, 끝까지 주우면 합이 처음 금액과 같아요
for (const w of [5400, 31950, 88880, 1234560]) { let rest = w, now = layCash([], pieces(w)), sum = 0, guard = 0; assert.equal(new Set(now.map(x => x.slot)).size, now.length); while (now.length && guard++ < 500) { const x = now[guard % now.length], v = CASH[x.i][0]; sum += v; rest -= v; const keep = now.filter(y => y !== x), next = layCash(keep, pieces(rest)); assert.ok(keep.every(y => next.includes(y)), '자리 유지 ' + w); assert.equal(new Set(next.map(y => y.slot)).size, next.length); now = next; } assert.deepEqual([sum, rest], [w, 0]); }
// 넣은 개비 수가 소수여도 금액이 맞아요
{ const c0 = coinsOf(24, 0, 5400, 225), put = +(5000 / 225).toFixed(4), c = coinsOf(24, put, 5400, 225); assert.equal(c0.won, 5400); assert.equal(Math.round(c.inside), 5000); assert.equal(Math.round(c.won), 400); }
CASH.forEach((_, i) => assert.ok(cashSvg(i).startsWith('<svg') && !/NaN|undefined/.test(cashSvg(i))));
assert.deepEqual([0, 9999, 1e4, 29999, 3e4, 999999, 1e6, 5e6].map(w => pigOf(w).i), [0, 0, 1, 1, 2, 6, 7, 7]);
assert.deepEqual([pigOf(26550).next, pigOf(26550).left, pigOf(1e6).next, pigOf(1e6).p], ['목도리', 3450, '', 1]);
PIGS.forEach((p, i) => { const s = pigArt(i, pigOf(p[0]).p); assert.ok(s.startsWith('<svg') && !/NaN|undefined/.test(s), p[1]); });
assert.equal(heapSvg(0), ''); assert.ok(heapSvg(.01).includes('<ellipse'));

// 다시 시작해도 쓰지 않은 보상 돈이 남아요
assert.equal(potOf({ ratio: .5, claimed: {}, items: {}, carry: 3000 }, 2000), 1000); assert.equal(bankOf({ ratio: .5, claimed: {}, items: {}, carry: 3000 }, 2000), 4000);
assert.equal(nextReward({ ratio: .5, claimed: {}, items: { w1: { name: '치킨', price: 9000 } }, carry: 3000 }).spent, 0);

// 사용법이 짚는 곳이 화면에 있어야 해요
const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
for (const t of TOUR) { assert.ok(t.at.split(',').some(a => html.includes('id="' + a.trim().slice(1) + '"')), t.at); assert.ok(t.t.length <= 20 && t.d.length <= 60, t.t); }
console.log('총 기록·새싹·저금통·사용법 점검 통과');

// 피우면 초기화: 식물은 초기화한 뒤의 체크만 세고, 그날 이미 한 체크는 새 식물에 넣지 않아요
import { normGarden, gardenKeys, gardenOf, settle, missed, runOf, runList, beatBest } from '../public/totals.js';
{
  const at = new Date(2026, 11, 20, 15).getTime(), ck = ['2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21', '2026-12-21'];
  assert.equal(gardenKeys(ck, null).length, 4); // 2.7.0에서 온 기록은 지금까지처럼 모두 세요
  assert.deepEqual(gardenKeys(ck, { at, skip: '2026-12-20' }), ['2026-12-21']); assert.deepEqual(gardenKeys(ck, { at, skip: '' }), ['2026-12-20', '2026-12-21']);
  assert.deepEqual([normGarden(null), normGarden({}), normGarden({ at: 5 })], [null, null, { at: 5, skip: '' }]);
  // 최고 기록은 하나에만 붙고, 첫 도전이나 하루 전에는 넘었다고 알리지 않아요
  const A = [{ start: T, end: T + 10 * DAY }, runOf({ start: T + 11 * DAY, end: T + 14 * DAY, perDay: 10, perCig: 225, grown: 3, pig: 6750.4 })], L = runList(A, { start: T + 14 * DAY, end: T + 15 * DAY });
  assert.deepEqual(L.map(x => [!!x.now, x.ms / DAY, x.best]), [[true, 1, false], [false, 3, false], [false, 10, true]]); assert.equal(L[1].pig, 6750);
  assert.equal(runList([], { start: T, end: T + DAY })[0].best, false);
  assert.deepEqual([beatBest([], 0, 9 * DAY), beatBest(A, 10 * DAY, 9 * DAY), beatBest(A, 10 * DAY, 10 * DAY + 1), beatBest(A, .1 * DAY, .5 * DAY)], [false, false, true, false]);
}
// 식물과 저금통은 마지막으로 피운 뒤부터: 2.7.1 전의 기록 정리
{
  const D = (d, h = 12) => new Date(2026, 11, d, h).getTime(), K = d => '2026-12-' + String(d).padStart(2, '0'), days = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => K(a + i));
  const now = D(30), smoke = (d, h) => ({ outcome: 'smoked', at: D(d, h) }), ok = d => ({ outcome: 'resisted', at: D(d) }), base = { quitAt: D(1), logs: [ok(29)], checkins: days(1, 30), again: false, pig: 280, total: 290, perDay: 10, now };
  // 피운 적이 없으면 그대로
  assert.equal(settle(base), null); assert.deepEqual(gardenOf({ ...base, gd: null }), { at: D(1), skip: '' });
  // 피웠지만 다시 시작을 누르지 않은 기록: 28일 낮 12시부터 세고, 바닥에 있던 10개비는 그대로 바닥에
  const a = { ...base, logs: [ok(29), smoke(28), smoke(10)] }, x = settle(a), g = gardenOf({ ...a, gd: x.gd });
  assert.deepEqual(x, { gd: { at: D(28), skip: K(28) }, pig: 10 }); assert.deepEqual(gardenKeys(a.checkins, g), [K(29), K(30)]); assert.deepEqual([cigsIn(now - g.at, 10), coinsOf(20, x.pig, 4500, 225).n], [20, 10]);
  // 다시 시작한 기록: 이번 도전을 시작한 때부터. 그 뒤에 피운 기록이 없어도 정리해요
  const b = { ...base, quitAt: D(25), again: true }, y = settle(b); assert.deepEqual(y.gd, { at: D(25), skip: K(25) }); assert.equal(y.pig, 40); assert.equal(gardenKeys(b.checkins, gardenOf({ ...b, gd: y.gd })).length, 5);
  // 한 번도 안 넣은 사람은 0, 모두 넣은 사람은 새로 쌓인 만큼
  assert.equal(settle({ ...a, pig: 0 }).pig, 0); assert.equal(settle({ ...a, pig: 290 }).pig, 20);
  // 새로 피우고 다시 시작한 뒤 같은 날 체크하면 그 체크는 세요. 시작 시각이나 기록을 고치면 정원도 따라가요
  assert.equal(gardenOf({ ...base, quitAt: D(30, 9), gd: { at: D(30, 9), skip: '' } }).skip, ''); assert.deepEqual(gardenOf({ ...base, quitAt: D(20), gd: x.gd }), { at: D(20), skip: '' }); assert.equal(gardenOf({ ...base, gd: x.gd }).at, D(1));
  // 앞으로의 시각으로 적힌 기록은 세지 않아요
  assert.equal(settle({ ...base, logs: [smoke(31)] }), null);
}
// 피우고도 이어진 일수: "나중에"를 눌렀던 흡연 기록만 골라요
{
  const H = 36e5, now = T + 40 * DAY, S = (d, id) => ({ id: id || 's' + d, outcome: 'smoked', at: T + d * DAY }), ids = o => missed({ quitAt: T, attempts: [], now, ...o }).map(x => x.id);
  assert.deepEqual(ids({ logs: [] }), []); assert.deepEqual(ids({ logs: [S(28), { id: 'r', outcome: 'resisted', at: T + 30 * DAY }, S(10)] }), ['s10', 's28']);
  // 2.7.1에서 다시 시작한 기록(시작과 몇 밀리초 차이), 시작 전의 기록, 앞으로의 기록은 빼요
  assert.deepEqual(ids({ logs: [{ id: 'x', outcome: 'smoked', at: T + 5 }, S(-3), S(41)] }), []);
  // 다시 시작한 뒤 시작 시각을 앞으로 고친 기록은 그대로 둬요
  assert.deepEqual(ids({ logs: [S(5)], attempts: [{ start: T - 9 * DAY, end: T + 5 * DAY + 5 }] }), []); assert.deepEqual(ids({ logs: [S(5)], attempts: [{ start: T - 9 * DAY, end: T + 5 * DAY + 3 * 6e4 }] }), []);
  // 한 시간 안에 이어서 피운 것은 마지막 하나로
  assert.deepEqual(ids({ logs: [S(7, 'a'), { ...S(7, 'b'), at: T + 7 * DAY + H / 2 }, { ...S(7, 'c'), at: T + 7 * DAY + H * 1.4 }, S(9)] }), ['c', 's9']);
}
console.log('초기화와 최고 기록 점검 통과');
