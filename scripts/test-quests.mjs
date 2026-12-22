// 퀘스트 규칙 점검: node scripts/test-quests.mjs
import assert from 'node:assert/strict';
import { CHAPTERS, DAILY, QUESTS, allChapters, blankQuest, levelOf, normQuest, pickDaily, pruneDays, starsOf } from '../public/quests.js';

const ctx = o => ({ nowDays: 0, bestDays: 0, by: {}, resisted: 0, todo: {}, reasons: 0, note: false, breaths: 0, streak: 0, checkins: 0, rewards: 0, moves: 0, unsmoked: 0, fullDays: 0, ...o });
const st = (c, done = {}) => Object.fromEntries(allChapters(ctx(c), done).flatMap(x => x.list).map(q => [q.id, q.st]));

assert.equal(new Set(QUESTS.map(q => q.id)).size, QUESTS.length);
assert.ok(CHAPTERS.every(c => c.quests.length === 5 && c.quests[4].boss && c.quests[4].why && c.quests[4].won));
// 장은 날짜가 되면 열리고, 앞 장을 다 못 깨도 막히지 않음
assert.deepEqual(allChapters(ctx({ nowDays: 5, bestDays: 5 }), {}).map(c => c.open), [true, true, true, false, false, false]);
assert.equal(allChapters(ctx({ nowDays: 5, bestDays: 5 }), {})[3].wait, 9);
// 열리지 않은 장의 퀘스트는 조건을 채워도 잠김
assert.equal(st({ nowDays: 2, bestDays: 2, resisted: 10 }).r10, 'lock'); assert.equal(st({ nowDays: 2, bestDays: 2, resisted: 10 }).r3, 'ready');
// 보스는 정확히 그 날이 지나야 깨짐
assert.equal(st({ nowDays: 2.99, bestDays: 2.99 }).b2, 'open'); assert.equal(st({ nowDays: 3, bestDays: 3 }).b2, 'ready');
// 다시 시작해도 깬 퀘스트와 열린 장은 남음
const re = allChapters(ctx({ nowDays: 0.1, bestDays: 20 }), { b1: 1, b2: 1 });
assert.equal(re[3].open, true); assert.equal(re[0].list[4].st, 'done');
// 오늘의 퀘스트: 같은 날은 같은 것, 대회에 없으면 응원 퀘스트는 안 나옴, 두 개는 서로 다름
for (let d = 0; d < 400; d++) for (const t of [[], ['coffee'], ['meal', 'stress', 'bored']]) for (const league of [true, false]) {
  const a = pickDaily(d, t, { league }); assert.deepEqual(a, pickDaily(d, t, { league })); assert.notEqual(a[0], a[1]);
  if (!league) assert.ok(!a.includes('cheer'));
}
assert.equal(new Set(Array.from({ length: DAILY.length }, (_, d) => pickDaily(d, ['meal'], { league: true })[1])).size, DAILY.length);
// 별과 레벨
const q = { ...blankQuest(), done: { toss: 1, b1: 1 }, day: { '2026-12-21': ['walk', 'p:meal'], '2026-12-22': ['water'] } };
assert.equal(starsOf(q, 5), 5 + 3 + 1 + 3); assert.deepEqual(levelOf(12), { lv: 2, in: 2, left: 8 }); assert.deepEqual(levelOf(0), { lv: 1, in: 0, left: 10 });
// 오래된 날짜를 지워도 별 개수는 그대로
const big = { ...blankQuest(), day: Object.fromEntries(Array.from({ length: 200 }, (_, i) => [new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10), ['walk', 'water']])) }, n = starsOf(big, 0);
pruneDays(big); assert.equal(Object.keys(big.day).length, 120); assert.equal(starsOf(big, 0), n);
// 깨진 저장값도 안전하게 읽음
for (const bad of [null, 1, 'x', [], { done: [1], day: { x: 1, '2026-12-22': 'a' }, base: 'z', today: { k: 1 } }]) assert.deepEqual(normQuest(bad), blankQuest());
console.log('ok: quests');
