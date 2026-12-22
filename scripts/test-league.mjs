// 대회 규칙 점검: node scripts/test-league.mjs
import assert from 'node:assert/strict';
import { season, view, act, uidOf } from '../api/_lib/league.js';
import { basket, movedSum } from '../public/rewards.js';
import { memdb } from './memdb.mjs';

const kst = (d, h = 12) => Date.parse(d + 'T' + String(h).padStart(2, '0') + ':00:00+09:00');
const key = c => c.repeat(32), A = key('a'), B = key('b');
const join = (db, k, now, a = 0, b = 0) => act(db, { action: 'join', key: k, a, b, agree: true }, now);

// 시즌은 월요일 0시(한국)에 바뀜
assert.deepEqual([season(kst('2026-12-22')).id, season(kst('2026-12-22')).day], ['2026-12-21', 2]);
assert.equal(season(kst('2027-01-03', 23)).id, '2026-12-21');
assert.equal(season(kst('2027-01-04', 0)).id, '2027-01-04');

// 3일째까지는 이번 시즌, 그 뒤에는 다음 시즌에 신청
const db = memdb(), t = kst('2026-12-22');
let v = await join(db, A, t);
assert.equal(v.joined, true); assert.equal(v.now.count, 1);
v = await join(db, B, kst('2026-12-25'), 1, 1);
assert.equal(v.joined, false); assert.equal(v.next.joined, true); assert.equal(v.next.id, '2027-01-04');
await join(db, B, t, 1, 1);

// 체크는 서버 날짜로 하루 한 번
await act(db, { action: 'check', key: A }, t); v = await act(db, { action: 'check', key: A }, t);
assert.equal(v.now.list.find(x => x.me).n, 1); assert.equal(v.now.checked, true);
v = await act(db, { action: 'check', key: A }, kst('2026-12-23'));
assert.deepEqual(v.now.list.find(x => x.me).days.slice(0, 4), [0, 1, 1, 0]);

// 피웠다고 기록하면 그날까지의 일수는 빠지고 다음 날부터 다시 셈
await act(db, { action: 'slip', key: A }, kst('2026-12-23', 20));
v = await act(db, { action: 'check', key: A }, kst('2026-12-24'));
assert.equal(v.now.list.find(x => x.me).n, 1); assert.equal(v.now.list.find(x => x.me).again, true); assert.equal(v.now.on, 1);

// 응원은 한 사람에게 하루 한 번, 자기 자신은 안 됨
await act(db, { action: 'cheer', key: A, to: uidOf(B) }, t); v = await act(db, { action: 'cheer', key: A, to: uidOf(B) }, t);
assert.equal(v.now.list.find(x => x.id === uidOf(B)).cheers, 1); assert.deepEqual(v.now.cheered, [uidOf(B)]);
await assert.rejects(act(db, { action: 'cheer', key: A, to: uidOf(A) }, t));

// 참가하지 않은 사람에게는 명단을 주지 않고, 키 원문은 어디에도 안 나감
v = await view(db, uidOf(key('c')), t);
assert.equal(v.now.list.length, 0); assert.equal(v.now.count, 2);
assert.ok(!JSON.stringify(await view(db, uidOf(A), t)).includes(A));

// 동의 없음·잘못된 별명·잘못된 키는 거절
await assert.rejects(act(db, { action: 'join', key: key('d'), a: 0, b: 0 }, t));
await assert.rejects(act(db, { action: 'join', key: key('d'), a: 99, b: 0, agree: true }, t));
await assert.rejects(act(db, { action: 'join', key: 'x', a: 0, b: 0, agree: true }, t));

// 나가면 이번·다음 시즌 기록이 모두 지워짐
v = await act(db, { action: 'leave', key: B }, t);
assert.equal(v.joined, false); assert.equal(v.now.count, 1); assert.equal(v.next.count, 0);

// 퀘스트 별: 같은 일수면 별이 많은 사람이 앞, 둘 다 같으면 같은 순위. 예전 동의(v1)로 참가한 사람의 별은 저장하지 않음
{
  const d = memdb(), [p, q, r, o] = ['1', '2', '3', '4'].map(key), j = (k, i, v) => act(d, { action: 'join', key: k, a: i, b: i, agree: true, v }, t);
  await j(p, 1, 2); await j(q, 2, 2); await j(r, 3, 2); await j(o, 4);
  for (const k of [p, q, r, o]) await act(d, { action: 'check', key: k }, t);
  await act(d, { action: 'quest', key: q, n: 2 }, t); await act(d, { action: 'quest', key: o, n: 2 }, t);
  let w = await act(d, { action: 'quest', key: q, n: 1 }, kst('2026-12-23'));
  assert.deepEqual(w.now.list.map(x => [x.id === uidOf(q), x.stars, x.rank]), [[true, 3, 1], [false, 0, 2], [false, 0, 2], [false, 0, 2]]); assert.equal(w.now.quest, 1);
  w = await act(d, { action: 'check', key: r }, kst('2026-12-23')); assert.equal(w.now.list[0].id, uidOf(r));
  await assert.rejects(act(d, { action: 'quest', key: q, n: 9 }, t)); await assert.rejects(act(d, { action: 'quest', key: key('9'), n: 1 }, t));
  await act(d, { action: 'leave', key: q }, t); assert.ok(!JSON.stringify(await d.hgetall('quit:lg:2026-12-21')).includes(uidOf(q)));
}

// 100명이 넘어도 내 순위와 앞뒤는 목록에 들어 있음
{
  const d = memdb(), k = i => 'f' + String(i).padStart(31, '0');
  for (let i = 0; i < 130; i++) { await join(d, k(i), t + i, i % 10, i % 8); if (i < 120) await act(d, { action: 'check', key: k(i) }, t + i); }
  const w = await view(d, uidOf(k(125)), t + 999), me = w.now.list.findIndex(x => x.me);
  assert.equal(w.now.count, 130); assert.ok(me > 100 && w.now.list[me].rank === 121 && w.now.list.length <= 106);
}

// 보관 기간: 가장 일찍 미리 신청해도 90일을 넘지 않음
for (const d of ['2026-12-21', '2026-12-24', '2027-01-03']) {
  let ttl = 0; await join({ ...memdb(), expire: async (k, s) => { ttl = s; } }, A, kst(d, 0));
  assert.ok(ttl > 60 * 86400 && ttl <= 90 * 86400, d + ' ' + ttl / 86400);
}

// 보상: 조합 합계는 가진 돈을 넘지 않음
for (const m of [0, 1499, 12150, 410625, 1642500]) assert.ok(basket(m).reduce((a, b) => a + b.price * b.k, 0) <= m);
assert.equal(movedSum([{ amount: 3000 }, { amount: 4500 }]), 7500);
console.log('ok: league + rewards');
