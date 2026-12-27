// 알림 계획 로직 점검: node scripts/test-notify.mjs
import assert from 'node:assert/strict';
import { plan, lastPassed, localParts, rewardState } from '../api/_lib/plan.js';
import { MIN, HOUR, DAY, STAGES, milestones } from '../public/stages.js';
import { cheerPool, pickCheer } from '../public/cheers.js';
import { canBuy, nextBuy, lastFood, nextTarget } from '../public/buys.js';

const quitAt = Date.UTC(2026, 11, 11, 4, 0); // 2026-12-11 13:00 KST
const vows = { reasons: ['숨차지 않게 뛰기'], note: '너는 할 수 있어', reward: { name: '러닝화', price: 10000, base: 0 }, pledge: null, riskPlan: '바로 일어나서 양치' };
const base = { quitAt, perDay: 5, price: 4500, perPack: 20, tz: 'Asia/Seoul', vows, prefs: { milestones: true, dailyHour: 21, risk: true, riskHour: 16, reward: true, nudge: true, vows: true } };
const only = (items, tag) => items.filter(x => x.tag === tag);

// 1) 등록 직후에는 지난 단계를 몰아 보내지 않음
const at3h = quitAt + 3 * HOUR;
const sub = { ...base, lastAt: lastPassed(at3h - quitAt), lastOpen: at3h };
assert.equal(sub.lastAt, 20 * MIN);
assert.equal(only(plan(sub, at3h), 'milestone').length, 0);

// 2) 12시간 단계
const m12 = only(plan(sub, quitAt + 12 * HOUR + 5 * MIN), 'milestone')[0];
assert.match(m12.title, /12시간/);
sub.lastAt = m12.patch.lastAt;

// 3) 하루: 기념일 + 니코틴 0 + 아낀 돈
const d1 = only(plan(sub, quitAt + DAY + 10 * MIN), 'milestone')[0];
assert.equal(d1.title, '금연 1일 달성');
assert.match(d1.body, /니코틴/);
assert.match(d1.body, /1,125원 아꼈어요/);
sub.lastAt = d1.patch.lastAt;

// 4) 서버가 며칠 멈췄으면 가장 최근 것 하나만
const late = only(plan(sub, quitAt + 15 * DAY), 'milestone');
assert.equal(late.length, 1);
assert.equal(late[0].title, '금연 14일 달성');

// 5) 하루 마무리 알림: 23시대 한 번, 제목에 아낀 돈, 체크 안 했으면 알려 줌
const nine = Date.UTC(2026, 11, 12, 14, 10); // 12/12 23:10 KST
assert.deepEqual(localParts(nine, 'Asia/Seoul'), { date: '2026-12-12', hour: 23, min: 10 });
const dly = only(plan({ ...sub, lastAt: lastPassed(nine - quitAt), lastOpen: nine }, nine), 'daily')[0];
assert.match(dly.title, /^비흡연자 2일째 · [\d,]+원 아낌$/);
assert.match(dly.body, /^오늘 체크 아직이에요/);
assert.doesNotMatch(only(plan({ ...sub, checkedDay: '2026-12-12', lastAt: lastPassed(nine - quitAt), lastOpen: nine }, nine), 'daily')[0].body, /체크 아직/);
assert.equal(only(plan({ ...sub, lastDaily: '2026-12-12', lastOpen: nine }, nine), 'daily').length, 0);
// 날마다 문구가 바뀜(일주일 중 3가지 이상)
const bodies = new Set();
for (let i = 0; i < 7; i++) { const t = nine + i * DAY; bodies.add(only(plan({ ...sub, lastAt: lastPassed(t - quitAt), lastOpen: t }, t), 'daily')[0].body); }
assert.ok(bodies.size >= 3, 'daily variety ' + bodies.size);

// 6) 보상: 절반 → 달성, 같은 단계는 한 번만
const rs1 = rewardState(sub, 3 * DAY); // 3일 = 15개비 = 3,375원 → 33%
assert.equal(rs1.stage, 0);
const half = quitAt + 5 * DAY + 2 * HOUR; // 25개비 = 5,625원 → 56%
const h = only(plan({ ...sub, lastOpen: half }, half), 'reward')[0];
assert.match(h.title, /절반/);
assert.equal(only(plan({ ...sub, lastOpen: half, lastReward: h.patch.lastReward }, half), 'reward').length, 0);
const full = quitAt + 9 * DAY; // 45개비 = 10,125원
const f = only(plan({ ...sub, lastOpen: full, lastReward: h.patch.lastReward }, full), 'reward')[0];
assert.match(f.title, /보상 받을 때예요: 러닝화/);
// 새 보상(base가 바뀜)은 처음부터
assert.equal(only(plan({ ...sub, vows: { ...vows, reward: { name: '책', price: 20000, base: 10125 } }, lastOpen: full, lastReward: f.patch.lastReward }, full), 'reward').length, 0);

// 6-2) 보상 사다리: 통장(50%)이 차도 날짜(7일) 전에는 '받을 때'가 아님
const lad = { id: 'w1', label: '1주', name: '김밥', price: 3000, ratio: 0.5, spent: 0, days: 7 };
const ls = { ...sub, vows: { ...vows, reward: lad } };
assert.equal(rewardState(ls, 6 * DAY).stage, 50);   // 통장 3,375원 ≥ 3,000원이지만 6일째
assert.equal(rewardState(ls, 7.1 * DAY).stage, 100);
const lf = only(plan({ ...ls, lastOpen: quitAt + 7.1 * DAY, lastReward: { id: rewardState(ls, 6 * DAY).id, stage: 50 } }, quitAt + 7.1 * DAY), 'reward')[0];
assert.match(lf.title, /^1주 보상 받을 때예요: 김밥$/);
assert.equal(rewardState({ ...ls, vows: { ...vows, reward: { ...lad, spent: 2000 } } }, 7.1 * DAY).stage, 50); // 이미 쓴 돈은 빼고(1,994원)

// 7) 흔들리는 시간: 계획 문구 포함
const four = Date.UTC(2026, 11, 12, 7, 20); // 16:20 KST
const rk = only(plan({ ...sub, lastOpen: four }, four), 'risk')[0];
assert.match(rk.body, /바로 일어나서 양치/);
assert.equal(only(plan({ ...sub, lastOpen: four, prefs: { ...sub.prefs, riskHour: null } }, four), 'risk').length, 0);

// 7-2) 자주 흔들린 시각을 알면 15분 전에 한 번
const pk = { ...sub, prefs: { ...sub.prefs, peak: 20 } }, kst = (d, h, mi = 0) => Date.UTC(2026, 11, d, h - 9, mi);
assert.equal(only(plan({ ...pk, lastOpen: four }, four), 'risk').length, 0, '예전 구간은 쓰지 않음');
for (const [h, mi, n] of [[19, 30, 0], [19, 45, 1], [20, 0, 1], [20, 15, 0]]) assert.equal(only(plan({ ...pk, lastOpen: kst(12, 12) }, kst(12, h, mi)), 'risk').length, n, h + ':' + mi);
assert.match(only(plan({ ...pk, lastOpen: kst(12, 12) }, kst(12, 19, 45)), 'risk')[0].body, /^오후 8시쯤이에요\. 이럴 땐/);

// 7-3) 무반응: 3일 넘게 안 열면 응원과 고비를 멈추고, 30일이면 편지만 남김
assert.equal(plan({ ...pk, lastOpen: kst(12, 12) }, kst(15, 11, 5)).filter(x => x.tag === 'cheer').length, 1);
for (const t of [kst(15, 17, 5), kst(15, 19, 45), kst(15, 23, 5)]) assert.equal(plan({ ...pk, lastOpen: kst(12, 12) }, t).filter(x => ['cheer', 'daily', 'risk'].includes(x.tag)).length, 0);
const far = { ...pk, lastOpen: kst(12, 12), lastAt: 0, letters: [{ open: kst(42, 9), days: 30 }] };
assert.deepEqual(plan(far, kst(42, 13)).map(x => x.tag), ['letter']);

// 7-4) 편지: 열린 뒤 한 번만, 시작 전에도 / 주간 리포트: 월요일 아침, 이번 주에 안 열었을 때만
const L = { ...sub, letters: [{ open: kst(20, 9), days: 7 }], lastOpen: kst(19, 20), lastAt: 1e15 };
assert.equal(only(plan(L, kst(20, 8, 45)), 'letter').length, 0); const l1 = only(plan(L, kst(20, 9)), 'letter')[0]; assert.equal(l1.title, '7일 전에 쓴 편지가 열렸어요');
assert.equal(only(plan({ ...L, ...l1.patch }, kst(20, 9, 15)), 'letter').length, 0); assert.equal(only(plan({ ...L, prefs: { ...L.prefs, letter: false } }, kst(20, 9)), 'letter').length, 0);
assert.deepEqual(plan({ ...L, quitAt: kst(25, 9) }, kst(20, 9)).map(x => x.tag), ['letter']);
const w1 = only(plan(L, kst(21, 9)), 'week')[0]; assert.ok(w1 && w1.url === '/?tab=log'); assert.equal(only(plan({ ...L, ...w1.patch }, kst(21, 9, 15)), 'week').length, 0);
assert.equal(only(plan({ ...L, lastOpen: kst(21, 7) }, kst(21, 9)), 'week').length, 0); assert.equal(only(plan(L, kst(22, 9)), 'week').length, 0);

// 8) 안부: 이틀 안 열면 낮에만, 이틀 간격, 최대 3번, 다시 열면 초기화
const opened = Date.UTC(2026, 11, 13, 3, 0); // 12:00 KST
const noon3 = opened + 2 * DAY + HOUR;       // 이틀 뒤 13:00
let s2 = { ...sub, lastOpen: opened, lastDaily: 'x', lastRisk: 'x', lastAt: lastPassed(noon3 - quitAt), lastReward: { id: '|러닝화|10000|' + quitAt, stage: 100 } };
assert.equal(only(plan(s2, opened + DAY), 'nudge').length, 0, '하루는 아직');
const n1 = only(plan(s2, noon3), 'nudge')[0];
assert.equal(n1.title, '잘 지내고 있어요?');
s2 = { ...s2, ...n1.patch };
assert.equal(only(plan(s2, noon3 + HOUR), 'nudge').length, 0, '이틀 간격');
const night = Date.UTC(2026, 11, 17, 15, 0); // 00:00 KST
assert.equal(only(plan(s2, night), 'nudge').length, 0, '밤에는 안 보냄');
s2 = { ...s2, ...only(plan(s2, noon3 + 2 * DAY), 'nudge')[0].patch };
s2 = { ...s2, ...only(plan(s2, noon3 + 4 * DAY), 'nudge')[0].patch };
assert.equal(s2.nudgeCount, 3);
assert.equal(only(plan(s2, noon3 + 6 * DAY), 'nudge').length, 0, '최대 3번');
assert.equal(only(plan({ ...s2, lastOpen: noon3 + 6 * DAY - 3 * DAY }, noon3 + 6 * DAY), 'nudge').length, 1, '다시 열었다 또 안 열면 다시 시작');

// 9) 다짐을 끄면 다짐 문구를 안 씀
const nv = { ...sub, prefs: { ...sub.prefs, vows: false } };
for (let i = 0; i < 7; i++) { const t = nine + i * DAY; const b = only(plan({ ...nv, lastAt: lastPassed(t - quitAt), lastOpen: t }, t), 'daily')[0].body; assert.ok(!b.includes('숨차지 않게') && !b.includes('너는 할 수 있어'), b); }

// 10) 끈 알림은 안 보냄, 시작 전이면 아무것도 안 보냄
assert.equal(plan({ ...sub, lastOpen: quitAt + 30 * DAY, prefs: { milestones: false, dailyHour: -1, risk: false, reward: false, nudge: false } }, quitAt + 30 * DAY).length, 0);
assert.equal(plan(sub, quitAt - HOUR).length, 0);

// 11) 응원 알림: 하루 3번(23시·11시·17시), 같은 시각엔 한 번만, 최근 문구는 반복 안 함, 분류가 연달아 같지 않음
let s3 = { ...sub, prefs: { ...sub.prefs, cheers: 3 }, lastAt: 1e15, lastRisk: 'x', lastReward: { id: '|러닝화|10000|' + quitAt, stage: 100 } };
const slots = [], seen = [];
for (let d = 0; d < 14; d++) for (const h of [11, 17, 23]) {
  const t = Date.UTC(2026, 11, 14 + d, h - 9, 5);
  s3.lastOpen = t;
  const it = plan(s3, t).filter(x => x.tag === 'daily' || x.tag === 'cheer');
  assert.equal(it.length, 1, `slot ${d} ${h}`);
  assert.equal(it[0].tag, h === 23 ? 'daily' : 'cheer');
  s3 = { ...s3, ...it[0].patch };
  assert.equal(plan(s3, t + 20 * MIN).filter(x => x.tag === 'daily' || x.tag === 'cheer').length, 0, '같은 시각 두 번 안 보냄');
  slots.push(it[0]); seen.push(s3.cheerRecent.at(-1));
}
assert.equal(new Set(seen.slice(-40)).size, Math.min(40, seen.length), '최근 40개 안에 반복 없음');
for (let i = 1; i < slots.length; i++) assert.notEqual(s3.cheerRecent && slots[i].patch.lastCheerCat, slots[i - 1].patch.lastCheerCat, '분류 연속');
assert.equal(plan({ ...s3, prefs: { ...s3.prefs, cheersOn: false } }, Date.UTC(2026, 11, 30, 2, 5)).filter(x => x.tag === 'cheer' || x.tag === 'daily').length, 0, '응원 끄면 없음');
assert.equal(plan({ ...s3, lastCheer: null }, Date.UTC(2026, 11, 30, 0, 5)).filter(x => x.tag === 'cheer').length, 0, '9시엔 없음');

// 12) 말투 거르기, 조사, 금액별 목록
const ctx = { e: 20 * DAY, perDay: 5, price: 4500, perPack: 20, vows, now: quitAt + 20 * DAY };
const warm = cheerPool({ ...ctx, tone: 'warm' }), all = cheerPool({ ...ctx, tone: 'mix' });
assert.ok(warm.every(c => !c.tone || c.tone === 'mild') && all.every(c => !c.tone || c.tone === 'mid')); // 예전 말투로 저장된 구독도 맛으로 바꿔 읽어요
for (const d of [0.5, 2, 4, 20, 100, 400]) { const ps = cheerPool({ ...ctx, e: d * DAY, tone: 'mix' }); assert.ok(!ps.some(c => /지금 몸에서는: 금단 증상이 가장 심한 때/.test(c.text)) || (d >= 1 && d < 3), d + '일: ' + ps.map(c => c.text).filter(t => /심한/.test(t))); }
assert.ok(all.length >= 120, 'pool ' + all.length);
assert.ok(!all.some(c => /마리이|잔이 됐|그릇이 됐/.test(c.text)), all.map(c => c.text).join('\n'));
assert.equal(new Set(all.map(c => c.id)).size, all.length, 'id 중복');
// 무작위: 같은 조건에서 여러 번 고르면 여러 문구가 나옴, 최근 것은 안 나옴
const picks = new Set(); for (let i = 0; i < 30; i++) picks.add(pickCheer(all, [], '').id);
assert.ok(picks.size >= 10, 'random ' + picks.size);
const rec = all.slice(0, all.length - 1).map(c => c.id); assert.equal(pickCheer(all, rec, '').id, all.at(-1).id);
// 음식 사다리: 다음 목표가 쌓일수록 바뀜
assert.equal(nextTarget(0).id, 'onigiri'); assert.equal(lastFood(0), null);
assert.equal(lastFood(22500).id, 'samgyup'); assert.equal(nextTarget(22500).id, 'chicken');
assert.equal(nextTarget(60000).id, 'buffet'); assert.equal(nextTarget(150000).id, 'earbuds');
assert.deepEqual(canBuy(22500, 3).map(b => b.id), ['samgyup', 'samgye', 'movie']);
assert.equal(nextBuy(22500).id, 'chicken');
assert.equal(canBuy(1000).length, 0);

console.log('ok:', STAGES.length, 'stages,', milestones().length, 'notification points');
console.log('예시 체크인 문구:', [...bodies].slice(0, 3).join(' / '));
console.log('20일째 응원 문구 수:', all.length, '/ 2주 동안 보낸 응원 예시:');
slots.slice(0, 6).forEach(x => console.log('  ', x.title, '|', x.body));
