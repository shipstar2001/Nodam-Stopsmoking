// 할 일 규칙 테스트: node scripts/test-tasks.mjs
import assert from 'node:assert/strict';
import { GUIDES, TIMES, normTasks, normTask, occursOn, nextKey, bucket, sorted, streakOf, isDone, setDone, toggleStep, addVisit, reminders, cleanReminders, lastTime, dueReminders, markReminders, reminderText } from '../public/tasks.js';
import { save, run, idOf } from '../api/_lib/alarm.js';
import { plan } from '../api/_lib/plan.js';
import { memdb } from './memdb.mjs';

const MIN = 6e4, HOUR = 36e5, DAY = 864e5, kst = (d, h, m = 0) => Date.UTC(2026, 11, d, h - 9, m), T = '2026-12-22'; // 화요일
const own = o => normTask({ id: 'x1', title: '물 마시기', ...o });
// 예전 체크 옮기기, 망가진 값
const M = normTasks(undefined, { toss: true, quitday: true });
assert.equal(M.length, GUIDES.length); assert.ok(M[0].doneAt && M[0].steps.every(s => s.on)); assert.ok(M.slice(1).every(t => !t.doneAt));
assert.deepEqual(normTasks(JSON.parse(JSON.stringify(M)), {}), M, '다시 읽어도 같아요');
const bad = normTasks([null, { id: 'x2' }, { id: 'x3', title: 'a', date: '내일', time: '25:00', rep: 'toString', steps: 'no', days: [1] }], null).at(-1);
assert.deepEqual([bad.id, bad.date, bad.time, bad.rep, bad.steps.length, bad.days.length], ['x3', '', '', '', 0, 0]);
assert.ok(TIMES[0] === '06:00' && TIMES.at(-1) === '23:30');
// 반복
const wd = own({ rep: 'weekday', date: '2026-12-18' }), wk = own({ rep: 'week', date: '2026-12-15' });
assert.deepEqual(['2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21'].map(k => occursOn(wd, k)), [false, true, false, false, true]);
assert.ok(occursOn(wk, T) && !occursOn(wk, '2026-12-23')); setDone(wk, true, T, 1); assert.equal(nextKey(wk, T), '2026-12-29');
setDone(wd, true, '2026-12-18', 1); setDone(wd, true, '2026-12-21', 1); assert.equal(streakOf(wd, T), 2, '주말은 건너뛰고 오늘은 아직'); assert.equal(streakOf(wd, '2026-12-23'), 0);
// 목록 순서: 지난 것, 오늘, 앞으로, 날짜 없음, 끝낸 것
const L = [own({ id: 'any' }), own({ id: 'late', date: '2026-12-20' }), own({ id: 'pm', date: T, time: '15:00' }), own({ id: 'am', date: T, time: '09:00' }), own({ id: 'next', date: '2026-12-28' }), own({ id: 'done', doneAt: 5 }), own({ id: 'rep', rep: 'day', date: '2026-12-01', days: [T] })];
assert.deepEqual(sorted(L, T).map(t => t.id), ['late', 'am', 'pm', 'rep', 'next', 'any', 'done']); assert.equal(bucket(L[6], T), 'today'); assert.ok(isDone(L[6], T));
// 항목을 다 하면 끝, 하나를 풀면 다시 시작
const g = normTasks([], {})[0]; g.steps.forEach((_, i) => toggleStep(g, i, 77)); assert.equal(g.doneAt, 77); toggleStep(g, 1, 88); assert.equal(g.doneAt, 0);
const c = normTasks([], {})[2]; Object.assign(c, { date: T, time: '15:00', rem: true }); c.steps.forEach(s => { s.on = true; }); addVisit(c, T, 9); assert.deepEqual([c.visits, c.date, c.rem, c.doneAt], [[T], '', false, 9]);
// 알림 시각: 지난 것과 끝낸 것은 빼고, 요일은 한국 시각으로
const now = kst(22, 10);
assert.deepEqual(reminders([own({ rem: true, date: '2026-12-01', time: '09:00' }), own({ rem: true, date: '2026-12-23', time: '09:00', doneAt: 3 }), own({ rem: false, date: '2026-12-23', time: '09:00' })], now), []);
const wr = { id: 'w', title: '패치', at: kst(18, 6), rep: 'weekday', done: '' }; assert.equal(lastTime(wr, kst(20, 12)), kst(18, 6)); assert.equal(lastTime(wr, kst(21, 6, 30)), kst(21, 6));
const r = cleanReminders([{ id: 'a', title: '패치 붙이기', at: kst(20, 9), rep: 'day', done: '' }, { id: 'b', title: '병원', at: kst(22, 9) }, { id: 'c', title: ' ', at: 1 }]); assert.equal(r.length, 2);
assert.equal(reminderText(dueReminders(r, {}, kst(22, 9, 5))), '패치 붙이기 외 1개'); assert.equal(dueReminders(r, markReminders(r, {}, kst(22, 9)), kst(22, 9, 15)).length, 0); assert.equal(dueReminders([{ ...r[0], done: T }], {}, kst(22, 9)).length, 0);
// 토스 서버: 하루 개수와 상관없이 정한 시각에 한 번씩, 앱을 다시 열어도 두 번 보내지 않음
const db = memdb(), id = idOf('k'), got = [], q = kst(1, 12), st = { quitAt: q, on: { todo: true, risk: true }, riskHour: 9, todos: [{ id: 'a', title: '패치 붙이기', at: kst(20, 9), rep: 'day', done: '' }, { id: 'b', title: '약 먹기', at: kst(20, 9, 30), rep: 'day', done: '' }, { id: 'v', title: '보건소 방문', at: kst(21, 15), rep: '', done: '' }], craveAt: kst(20, 7) };
await save(db, id, 'k', st, kst(20, 8));
for (let t = kst(20, 8, 15); t < kst(23, 0); t += 15 * MIN) { if (t === kst(21, 9, 15)) await save(db, id, '', { ...st, todos: st.todos.map(x => x.id === 'b' ? { ...x, done: '2026-12-21' } : x) }, t); await run(db, async (code, _, x) => got.push(new Date(t + 9 * HOUR).toISOString().slice(8, 16) + ' ' + code + ' ' + (x.todo || '')), { todo: 'T', risk: 'R' }, t); }
assert.deepEqual(got, ['20T08:45 R ', '20T09:00 T 패치 붙이기', '20T09:30 T 약 먹기', '21T08:45 R ', '21T09:00 T 패치 붙이기', '21T15:00 T 보건소 방문', '22T08:45 R ', '22T09:00 T 패치 붙이기', '22T09:30 T 약 먹기']);
// 웹 서버
const sub = { quitAt: q, prefs: { milestones: false, cheersOn: false, reward: false, nudge: false }, todos: r, lastTodo: {} }, P = plan(sub, kst(22, 9)); assert.deepEqual([P.length, P[0].tag, P[0].title], [1, 'todo', '패치 붙이기 외 1개']); assert.equal(plan({ ...sub, ...P[0].patch }, kst(22, 9, 15)).length, 0);
console.log('ok: tasks');
