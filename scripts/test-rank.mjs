// 금연 일수 순위 점검: node scripts/test-rank.mjs
import assert from 'node:assert/strict';
import { act, view, uidOf, validKey, KEY, KEEP, MAX, TOP } from '../api/_lib/rank.js';
import { examples, placeOf, rowsOf, shortRows, binOf, BINS, ENOUGH } from '../public/rank.js';
import { memdb } from './memdb.mjs';
const DAY = 864e5, T = Date.UTC(2026, 11, 30, 3), key = i => String(i).padStart(32, '0'), db = memdb();
const add = (i, days, now = T, o = {}) => act(db, { action: 'sync', key: key(i), a: i % 12, b: i % 12, quitAt: now - days * DAY - 1000, agree: true, ...o }, now);
const bad = async (p, s) => { try { await p; } catch (e) { return assert.equal(e.status, s, e.message); } assert.fail('막혀야 해요'); };

assert.deepEqual(await view(db, '', T), { n: 0, dist: [], list: [], joined: false });
await bad(add(1, 3, T, { agree: false }), 400); await bad(add(1, 3, T, { a: 99 }), 400); await bad(add(1, -2), 400); await bad(add(1, 99999), 400); await bad(add(1, 3, T, { key: 'x' }), 400); await bad(add(1, 3, T, { action: 'boom' }), 400);
await add(1, 10); await add(2, 30); await add(3, 10); let v = await add(4, 5);
assert.equal(v.n, 4); assert.ok(v.joined); assert.deepEqual(v.list.map(x => [x.days, x.rank]), [[30, 1], [10, 2], [10, 2], [5, 4]]);
// 시작 시각과 참가 키는 돌려주지 않아요
assert.ok(!/"q"|"t"|quitAt/.test(JSON.stringify(v)) && !JSON.stringify(v).includes(key(1))); assert.ok(!JSON.stringify(await db.hgetall(KEY)).includes(key(1)));
// 다시 시작하면 날짜가 바뀌고 사람 수는 그대로예요
v = await add(2, 0); assert.equal(v.n, 4); assert.equal(v.list.find(x => x.me).rank, 4);
// 이름을 올린 사람과 올리지 않은 사람의 위치가 같아야 해요
for (const d of [0, 5, 10, 11, 400]) {
  await add(2, d); const mine = await view(db, uidOf(key(2)), T), P = placeOf(mine, d); assert.equal(P.rank, mine.list.find(x => x.me).rank, d + '일'); assert.equal(P.total, 4);
  const L = rowsOf(mine, d, '나'); assert.equal(L.filter(x => x.me).length, 1); const real = L.filter(x => !x.ex); assert.equal(real.length, 4);
  real.forEach(x => assert.equal(x.rank, 1 + real.filter(y => y.days > x.days).length, d + '일 목록')); assert.equal(P.bins.reduce((a, b) => a + b), 4);
}
await act(db, { action: 'leave', key: key(2) }, T); v = await view(db, uidOf(key(2)), T); assert.equal(v.n, 3); assert.equal(v.joined, false);
{ const P = placeOf(v, 10), L = rowsOf(v, 10, '나').filter(x => !x.ex); assert.deepEqual([P.total, P.rank, P.tie], [4, 1, true]); L.forEach(x => assert.equal(x.rank, 1 + L.filter(y => y.days > x.days).length)); }
// 2주 동안 열지 않으면 빠지고, 다음에 누가 올 때 지워져요
const later = T + (KEEP + 1) * DAY; assert.equal((await view(db, '', later)).n, 0); await add(9, 1, later); assert.deepEqual(Object.keys(await db.hgetall(KEY)), ['m:' + uidOf(key(9))]);
// 예시: 스무 명, 순위 숫자가 없고, 실제 이용자 수와 내 순위에 들어가지 않으며, 스무 명이 되면 사라져요
assert.equal(examples(0).length, 20); assert.ok(examples(0).every(x => x.ex && !x.rank && x.name && !x.name.includes('undefined'))); assert.equal(new Set(examples(0).map(x => x.name)).size, 20); assert.equal(examples(ENOUGH).length, 0); assert.equal(examples(ENOUGH - 1).length, 20);
{ const e = { n: 0, dist: [], list: [], joined: false }, P = placeOf(e, 36); assert.deepEqual([P.total, P.rank], [1, 1]); const L = rowsOf(e, 36, '나'); assert.equal(L.length, 21); assert.ok(L.filter(x => x.rank).every(x => x.me)); const s = shortRows(L, false); assert.ok(s.length < 12 && s.some(x => x && x.me) && s.includes(null)); assert.equal(shortRows(L, true).length, 21); }
assert.deepEqual([0, 2, 3, 29, 30, 99, 100, 5000].map(binOf), [0, 0, 1, 3, 4, 4, 5, BINS.length - 1]);
// 사람이 많아도 앞의 50명과 내 앞뒤만 보내요
const big = memdb(); for (let i = 1; i <= 200; i++) await act(big, { action: 'sync', key: key(i), a: 0, b: 0, quitAt: T - i * DAY, agree: true }, T);
v = await view(big, uidOf(key(20)), T); assert.equal(v.n, 200); assert.equal(v.list.length, TOP + 7); assert.equal(placeOf(v, 20).rank, 181); assert.equal(MAX, 3000); assert.ok(validKey(key(1)));
console.log('ok: rank');
