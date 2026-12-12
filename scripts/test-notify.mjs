// 알림 계획 로직 점검: node scripts/test-notify.mjs
import assert from 'node:assert/strict';
import { plan, lastPassed, localParts, rewardState } from '../api/_lib/plan.js';
import { MIN, HOUR, DAY, STAGES, milestones } from '../public/stages.js';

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

// 5) 매일 체크인: 21시대 한 번, 제목에 아낀 돈
const nine = Date.UTC(2026, 11, 12, 12, 10); // 12/12 21:10 KST
assert.deepEqual(localParts(nine, 'Asia/Seoul'), { date: '2026-12-12', hour: 21 });
const dly = only(plan({ ...sub, lastAt: lastPassed(nine - quitAt), lastOpen: nine }, nine), 'daily')[0];
assert.match(dly.title, /^금연 2일째 · [\d,]+원 아낌$/);
assert.ok(dly.body.length > 5);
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
assert.match(f.title, /달성: 러닝화/);
// 새 보상(base가 바뀜)은 처음부터
assert.equal(only(plan({ ...sub, vows: { ...vows, reward: { name: '책', price: 20000, base: 10125 } }, lastOpen: full, lastReward: f.patch.lastReward }, full), 'reward').length, 0);

// 7) 흔들리는 시간: 계획 문구 포함
const four = Date.UTC(2026, 11, 12, 7, 20); // 16:20 KST
const rk = only(plan({ ...sub, lastOpen: four }, four), 'risk')[0];
assert.match(rk.body, /바로 일어나서 양치/);
assert.equal(only(plan({ ...sub, lastOpen: four, prefs: { ...sub.prefs, riskHour: null } }, four), 'risk').length, 0);

// 8) 안부: 이틀 안 열면 낮에만, 이틀 간격, 최대 3번, 다시 열면 초기화
const opened = Date.UTC(2026, 11, 13, 3, 0); // 12:00 KST
const noon3 = opened + 2 * DAY + HOUR;       // 이틀 뒤 13:00
let s2 = { ...sub, lastOpen: opened, lastDaily: 'x', lastRisk: 'x', lastAt: lastPassed(noon3 - quitAt), lastReward: { id: '러닝화|10000|0', stage: 100 } };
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

console.log('ok:', STAGES.length, 'stages,', milestones().length, 'notification points');
console.log('예시 체크인 문구:', [...bodies].slice(0, 3).join(' / '));
