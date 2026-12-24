// 친구 모임 규칙 점검: node scripts/test-friends.mjs
import assert from 'node:assert/strict';
import { act, cleanCode, uidOf, MAX_ROOMS } from '../api/_lib/friends.js';
import { memdb } from './memdb.mjs';

const kst = (d, h = 12) => Date.parse(d + 'T' + String(h).padStart(2, '0') + ':00:00+09:00');
const key = c => c.repeat(32), A = key('a'), B = key('b'), t0 = kst('2026-12-24');
const db = memdb(), go = (action, k, now, x = {}) => act(db, { action, key: k, ...x }, now);
const me = v => v.list.find(x => x.me);

// 초대 코드: 소문자, 띄어쓰기, 줄표가 섞여도 읽고, 헷갈리는 글자는 받지 않음
assert.equal(cleanCode('abcd-2345'), 'ABCD2345'); assert.equal(cleanCode(' ABCD 2345 '), 'ABCD2345');
for (const x of ['', 'ABC', 'ABCD234O', 'ABCD23456', null]) assert.equal(cleanCode(x), '');

// 만들 때 동의와 별명이 필요함
await assert.rejects(go('create', A, t0, { a: 0, b: 0 }), /동의/); await assert.rejects(go('create', A, t0, { a: 99, b: 0, agree: true }), /별명/);
let v = await go('create', A, t0, { a: 0, b: 0, agree: true }); const code = v.code;
assert.match(code, /^[2-9A-HJKMNP-Z]{8}$/); assert.deepEqual([v.count, v.day, v.no, v.start, v.end], [1, 1, 1, '2026-12-24', '2027-01-06']);

// 들어오기 전에는 초대한 별명과 인원만 보임
v = await go('view', B, t0, { code }); assert.deepEqual(v, { code, joined: false, count: 1, max: 5, full: false, host: '느긋한 수달' });
await assert.rejects(go('check', B, t0, { code }), /참가하고 있지/); await assert.rejects(go('view', B, t0, { code: 'ZZZZZZZZ' }), /없는 모임/);

// 아무 날에나 들어올 수 있고 다섯 명까지
await go('check', A, t0, { code }); v = await go('join', B, kst('2026-12-29'), { code, a: 1, b: 1, agree: true });
assert.deepEqual([v.count, v.day, v.done], [2, 6, 0]);
for (const c of 'cde') await go('join', key(c), kst('2026-12-29'), { code, a: 2, b: 2, agree: true });
await assert.rejects(go('join', key('f'), kst('2026-12-29'), { code, a: 2, b: 2, agree: true }), /다 찼/);
assert.equal((await go('view', key('f'), t0, { code })).full, true);
assert.equal((await go('join', B, kst('2026-12-29'), { code, a: 1, b: 1, agree: true })).count, 5); // 두 번 눌러도 그대로

// 하루 한 번 체크, 오늘 체크한 사람 수
v = await go('check', B, kst('2026-12-29'), { code }); v = await go('check', B, kst('2026-12-29', 23), { code });
assert.deepEqual([me(v).n, v.done, v.checked, v.list.find(x => x.me).on], [1, 1, true, true]);

// 피운 날은 그날만 빠지고 앞뒤 기록은 이어짐
await go('check', B, kst('2026-12-30'), { code }); await go('slip', B, kst('2026-12-30', 20), { code });
v = await go('check', B, kst('2026-12-31'), { code }); assert.equal(me(v).n, 2); assert.deepEqual(me(v).days.slice(5, 9), [1, 0, 1, 0]);
assert.ok(!JSON.stringify(v).includes('slip') && !('again' in me(v)));

// 순위: 체크한 날, 같으면 퀘스트 별, 그래도 같으면 같은 순위
await go('check', A, kst('2026-12-31'), { code }); v = await go('quest', A, kst('2026-12-31'), { code, n: 2 });
assert.deepEqual([me(v).n, me(v).stars, me(v).rank], [2, 2, 1]); assert.equal(v.list.find(x => x.id === uidOf(B)).rank, 2);
await assert.rejects(go('quest', A, t0, { code, n: 3 }));

// 응원은 한 사람에게 하루 한 번, 자기 자신은 안 됨
await go('cheer', A, t0, { code, to: uidOf(B) }); v = await go('cheer', A, t0, { code, to: uidOf(B) });
assert.equal(v.list.find(x => x.id === uidOf(B)).cheers, 1); assert.deepEqual(v.cheered, [uidOf(B)]);
await assert.rejects(go('cheer', A, t0, { code, to: uidOf(A) }));

// 2주가 지나면 새 회차가 시작되고 지난 회차 1위를 알려 줌
v = await go('check', A, kst('2027-01-07'), { code });
assert.deepEqual([v.no, v.day, me(v).n, v.last.n, v.last.names[0].me], [2, 1, 1, 2, true]);
// 두 회차보다 오래된 날짜는 지워짐
await go('check', A, kst('2027-01-21'), { code }); const [, h] = [...(await dump())]; assert.ok(!Object.keys(h).some(f => f.endsWith('2026-12-24')) && Object.keys(h).some(f => f.endsWith('2027-01-07')));

// 저장소와 응답 어디에도 키와 코드 원문이 없음(코드는 참가자에게만)
assert.ok(!JSON.stringify(h).includes(A) && !JSON.stringify(h).includes(code)); assert.ok(!JSON.stringify(v).includes(A));

// 나가면 내 기록과 내가 주고받은 응원 표시가 지워지고, 마지막 사람이 나가면 모임이 지워짐
await go('leave', B, kst('2027-01-21'), { code }); assert.ok(!Object.keys((await dump())[1]).some(f => f.includes(uidOf(B))));
for (const c of 'acde') await go('leave', key(c), kst('2027-01-21'), { code });
await assert.rejects(go('view', A, kst('2027-01-21'), { code }), /없는 모임/); assert.equal(await db.zcard('quit:fr:all'), 0);

// 모임 수에는 끝이 있고, 30일 지난 모임은 자리를 비워 줌
const d2 = memdb(); for (let i = 0; i < MAX_ROOMS; i++) await d2.zadd('quit:fr:all', t0 + 1e6, 'x' + i);
const mk = now => act(d2, { action: 'create', key: A, a: 0, b: 0, agree: true }, now);
await assert.rejects(mk(t0), /만들 수 없/); assert.equal((await mk(t0 + 2e6)).count, 1);
await assert.rejects(act(db, { action: 'view', key: 'x', code }, t0)); await assert.rejects(act(db, null, t0));
console.log('친구 모임 규칙 통과');

async function dump() { for (const k of db.keys()) if (k.startsWith('quit:fr:') && k !== 'quit:fr:all') return [k, await db.hgetall(k)]; return ['', {}]; }
