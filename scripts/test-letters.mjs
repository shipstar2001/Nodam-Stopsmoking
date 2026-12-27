// 편지와 주간 리포트 계산 점검: node scripts/test-letters.mjs
process.env.TZ = 'Asia/Seoul';
import assert from 'node:assert/strict';
const { LETTER_DAYS, LETTER_MAX, openAt, normLetters, waiting, arrived, readOnes, freeDays, letterOf, daysLeft, letterTimes, cleanLetters, dueLetter } = await import('../public/letters.js');
const { mondayOf, weekKey, wonIn, report, weeksSince, unreadWeek, dueWeek } = await import('../public/weekly.js');
const DAY = 864e5, at = (d, h = 0, m = 0) => new Date(2026, 11, d, h, m).getTime();

// 편지: 며칠 뒤 오전 9시에 열리고, 그 전에는 기다리는 편지예요
const t = at(1, 22, 30), l = letterOf('  안녕  ', 7, t);
assert.equal(l.open, at(8, 9)); assert.equal(openAt(at(1, 3), 7), at(8, 9)); assert.equal(l.text, '안녕'); assert.equal(letterOf('가'.repeat(900), 7, t).text.length, LETTER_MAX);
assert.equal(daysLeft(l, t), 7); assert.equal(daysLeft(l, at(8, 1)), 0); assert.equal(waiting([l], t).length, 1); assert.equal(arrived([l], at(8, 9)).length, 1); assert.equal(arrived([{ ...l, read: 1 }], at(9)).length, 0); assert.equal(readOnes([{ ...l, read: 1 }]).length, 1);
assert.deepEqual(freeDays([l], t), [14, 30]); assert.deepEqual(freeDays([l], at(9)), LETTER_DAYS);
// 서버에는 글을 보내지 않아요
assert.deepEqual(letterTimes([l], t), [{ open: l.open, days: 7 }]); assert.ok(!JSON.stringify(letterTimes([l], t)).includes('안녕'));
assert.deepEqual(cleanLetters([{ open: 5, days: 7, text: 'x' }, { open: 'a', days: 7 }, { open: 5, days: 8 }, null]), [{ open: 5, days: 7 }]); assert.deepEqual(cleanLetters('x'), []);
assert.equal(dueLetter([l], 0, at(8, 8)), null); assert.equal(dueLetter([l], 0, at(8, 9)).days, 7); assert.equal(dueLetter([l], l.open, at(8, 10)), null); assert.equal(dueLetter([l], 0, at(10, 10)), null);
assert.equal(normLetters([l, { at: 1 }, null, { ...l, text: ' ' }]).length, 1); assert.deepEqual(normLetters(undefined), []);

// 주: 월요일부터. 2026-12-21은 월요일
assert.equal(mondayOf(at(27, 23)), at(21)); assert.equal(mondayOf(at(21)), at(21)); assert.equal(mondayOf(at(28), 1), at(21)); assert.equal(weekKey(at(27)), '2026-12-21');
const runs = [{ start: at(16, 12), end: at(24, 10), perDay: 10, perCig: 225 }];
assert.equal(Math.round(wonIn(runs, at(14), at(21))), 4.5 * 2250); assert.equal(wonIn(runs, at(1), at(7)), 0);
const list = [[15, 9, 'meal'], [16, 20, 'alcohol'], [17, 21, 'alcohol'], [18, 20, 'alcohol', 'smoked'], [22, 8, 'coffee'], [23, 20, 'meal'], [24, 13, 'other']].map(([d, h, trigger, outcome = 'resisted']) => ({ at: at(d, h), trigger, outcome }));
const state = x => x < at(16) ? '' : x === at(18) ? 'sm' : x < at(20) ? 'ck' : 'fr', o = { list, state, runs, first: at(16, 12), now: at(24, 10) };
const last = report(o, 1), cur = report(o, 0);
assert.equal(last.n, 4); assert.equal(last.bad, 1); assert.deepEqual(last.trig, { k: 'alcohol', n: 3 }); assert.deepEqual(last.peak, [5]); assert.equal(last.len, 7); assert.equal(last.won, 10125); assert.equal(last.prev, null); assert.equal(last.diff, null); assert.ok(last.first);
assert.equal(last.checked, 3); assert.equal(last.free, 4); // 16, 17, 19일 체크와 20일
// 이번 주는 지난주 같은 요일, 같은 시각까지만 견줘요: 24일 13시 기록은 아직 앞날
assert.equal(cur.n, 2); assert.equal(cur.prev.n, 2); assert.equal(cur.len, 4); assert.deepEqual(cur.peak, [], '기록 3개부터');
assert.equal(weeksSince(at(16), at(24)), 2); assert.equal(weeksSince(at(30), at(24)), 1);
assert.equal(unreadWeek(at(16), '', at(24)), '2026-12-14'); assert.equal(unreadWeek(at(16), '2026-12-14', at(24)), ''); assert.equal(unreadWeek(at(22), '', at(24)), '');

// 주간 알림: 월요일 9~11시, 지난주에 열었고 이번 주에 안 연 사람
const r = { quitAt: at(10), lastOpen: at(19) };
assert.equal(dueWeek(r, '', at(21, 9)), '2026-12-21'); for (const x of [at(21, 8, 45), at(21, 11), at(22, 9)]) assert.equal(dueWeek(r, '', x), '');
assert.equal(dueWeek(r, '2026-12-21', at(21, 9, 15)), ''); assert.equal(dueWeek({ ...r, lastOpen: at(21, 7) }, '', at(21, 9)), ''); assert.equal(dueWeek({ ...r, lastOpen: at(11) }, '', at(21, 9)), ''); assert.equal(dueWeek({ ...r, quitAt: at(20, 12) }, '', at(21, 9)), '');
console.log('ok: letters + weekly');
