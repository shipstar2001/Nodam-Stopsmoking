// 알림 계획 로직 점검: node scripts/test-notify.mjs
import assert from 'node:assert/strict';
import { plan, lastPassed, localParts } from '../api/_lib/plan.js';
import { MIN, HOUR, DAY, STAGES, milestones } from '../public/stages.js';

const quitAt = Date.UTC(2026, 11, 11, 4, 0); // 2026-12-11 13:00 KST
const base = { quitAt, perDay: 5, price: 4500, perPack: 20, tz: 'Asia/Seoul', prefs: { milestones: true, dailyHour: 21, risk: true, riskHour: 16 } };

// 1) 등록 직후에는 지난 단계를 몰아 보내지 않음
const at3h = quitAt + 3 * HOUR;
const sub = { ...base, lastAt: lastPassed(at3h - quitAt) };
assert.equal(sub.lastAt, 20 * MIN);
assert.equal(plan(sub, at3h).filter(x => x.tag === 'milestone').length, 0);

// 2) 12시간이 지나면 12시간 단계 알림
const m12 = plan(sub, quitAt + 12 * HOUR + 5 * MIN).find(x => x.tag === 'milestone');
assert.ok(m12, '12시간 알림');
assert.match(m12.title, /12시간/);
sub.lastAt = m12.patch.lastAt;

// 3) 하루: 기념일과 니코틴 0 단계가 하나로 묶임
const d1 = plan(sub, quitAt + DAY + 10 * MIN).find(x => x.tag === 'milestone');
assert.equal(d1.title, '금연 1일 달성');
assert.match(d1.body, /니코틴/);
assert.match(d1.body, /아낀 돈 1,125원/);
sub.lastAt = d1.patch.lastAt;

// 4) 며칠 동안 서버가 멈췄다면 가장 최근 것 하나만
const late = plan(sub, quitAt + 15 * DAY).filter(x => x.tag === 'milestone');
assert.equal(late.length, 1);
assert.equal(late[0].title, '금연 14일 달성');

// 5) 매일 체크인: 서울 21시대에 한 번
const nine = Date.UTC(2026, 11, 12, 12, 10); // 21:10 KST
assert.deepEqual(localParts(nine, 'Asia/Seoul'), { date: '2026-12-12', hour: 21 });
const dly = plan({ ...sub, lastAt: lastPassed(nine - quitAt) }, nine).find(x => x.tag === 'daily');
assert.ok(dly); assert.equal(dly.title, '금연 2일째');
assert.equal(plan({ ...sub, lastAt: lastPassed(nine - quitAt), lastDaily: '2026-12-12' }, nine).find(x => x.tag === 'daily'), undefined);

// 6) 흔들리는 시간: 16시대에 한 번, riskHour가 없으면 안 보냄
const four = Date.UTC(2026, 11, 12, 7, 20); // 16:20 KST
assert.ok(plan(sub, four).find(x => x.tag === 'risk'));
assert.equal(plan({ ...sub, prefs: { ...sub.prefs, riskHour: null } }, four).find(x => x.tag === 'risk'), undefined);

// 7) 끈 알림은 안 보냄, 시작 전이면 아무것도 안 보냄
assert.equal(plan({ ...sub, prefs: { milestones: false, dailyHour: -1, risk: false } }, quitAt + 30 * DAY).length, 0);
assert.equal(plan(sub, quitAt - HOUR).length, 0);

console.log('ok:', STAGES.length, 'stages,', milestones().length, 'notification points');
