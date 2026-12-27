// 언제 어떤 알림을 보낼지 정하는 순수 함수. 네트워크나 저장소를 건드리지 않아 테스트하기 쉬워요.
import { milestones, STAGES, DAY, won, savedAt, equivText } from '../../public/stages.js';
import { cheerPool, pickCheer, cheerTitle } from '../../public/cheers.js';
import { rewardProgress } from '../../public/ladder.js';
import { dueLetter } from '../../public/letters.js';
import { dueWeek } from '../../public/weekly.js';
import { RISK_BEFORE } from '../../public/alarms.js';
import { dueReminders, markReminders, reminderText } from '../../public/tasks.js';

const MS = milestones();
const AWAY = 3 * DAY;  // 3일 넘게 앱을 열지 않으면 매일 가는 응원과 고비 알림을 멈춰요
const GONE = 30 * DAY; // 30일 넘게 열지 않으면 직접 써 둔 편지만 남기고 모두 멈춰요

export function localParts(now, tz) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const p = Object.fromEntries(f.formatToParts(new Date(now)).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) % 24, min: Number(p.minute) };
}

// 지금까지 지난 알림 시점 중 가장 늦은 것(처음 등록할 때 지난 알림을 몰아 보내지 않으려고 씀)
export function lastPassed(elapsed) {
  let last = 0;
  for (const m of MS) if (m.at <= elapsed) last = m.at;
  return last;
}

// 같은 날에는 같은 문구, 날마다 다른 문구
const seedOf = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);
const pick = (arr, seed) => arr[Math.abs(seed) % arr.length];


export function money(sub, e) {
  const cur = savedAt(e, sub.perDay, sub.price, sub.perPack), n = cur.n + (Number(sub.pastN) || 0), money = cur.money + (Number(sub.pastWon) || 0);
  const eq = equivText(money);
  return { n, money, line: `${won(money)} 아꼈어요${eq ? ` (${eq})` : ''} · ${n.toLocaleString('ko-KR')}개비 안 피움` };
}
const dailySave = sub => (Number(sub.perDay) || 0) * (Number(sub.price) || 0) / (Number(sub.perPack) || 20);

// 다음 보상(보상 사다리의 다음 단계) 진행: 절반, 받을 수 있음(날짜와 통장 둘 다)
export function rewardState(sub, e) {
  const r = sub.vows && sub.vows.reward;
  const g = rewardProgress(r, savedAt(e, sub.perDay, sub.price, sub.perPack).money, e, dailySave(sub)); // 보상은 이번 도전에서 모은 돈으로 세요
  if (!g) return null;
  const stage = g.ready ? 100 : g.half ? 50 : 0;
  return { id: `${r.id || ''}|${r.name}|${r.price}|${sub.quitAt}`, name: g.name, label: g.label, price: g.price, pct: g.pct, stage, days: g.daysLeft };
}

// 이 구독자의 기록으로 만든 응원 문구들
export function cheersFor(sub, now, catOnly) {
  const p = sub.prefs || {}, lp = localParts(now, sub.tz);
  const pool = cheerPool({ e: now - Number(sub.quitAt), perDay: sub.perDay, price: sub.price, perPack: sub.perPack, pastN: sub.pastN, pastWon: sub.pastWon, vows: p.vows !== false ? sub.vows : null, tone: p.tone, now, hour: lp.hour, wd: new Date(lp.date + 'T00:00:00Z').getUTCDay() });
  return catOnly ? pool.filter(c => c.cat === catOnly) : pool;
}
// 응원 알림은 밤 11시(하루 마무리), 오전 11시, 오후 5시로 고정. 첫 번째가 하루 요약 알림이에요.
export const CHEER_HOURS = [23, 11, 17];
export function cheerHours(p) {
  const on = p.cheersOn !== undefined ? p.cheersOn !== false : Number(p.dailyHour) !== -1;
  return on ? CHEER_HOURS : [];
}

// 반환: [{ tag, title, body, url, patch }] — 보내는 데 성공한 것만 patch를 저장하세요.
export function plan(sub, now) {
  const out = [];
  const quitAt = Number(sub.quitAt);
  if (!Number.isFinite(quitAt)) return out;
  const e = now - quitAt;
  const p = sub.prefs || {};
  const lp = localParts(now, sub.tz);
  const lo = Number(sub.lastOpen) || 0, away = lo ? now - lo : 0;

  // 미래의 나에게 쓴 편지: 여는 날을 직접 정했으니, 시작 전이거나 오래 열지 않았어도 한 번은 알려요
  const lt = p.letter !== false && lp.hour >= 8 && lp.hour < 21 ? dueLetter(sub.letters, sub.lastLetter, now) : null;
  if (lt) out.push({ tag: 'letter', title: `${lt.days}일 전에 쓴 편지가 열렸어요`, body: '지금 읽을 수 있어요.', patch: { lastLetter: lt.open } });
  if (e < 0 || away >= GONE) return out;
  const day = Math.floor(e / DAY) + 1;
  const m = money(sub, e);

  // 0) 시각을 정한 할 일
  const td = dueReminders(sub.todos, sub.lastTodo, now);
  if (td.length) out.push({ tag: 'todo', title: reminderText(td), body: '지금 할 시간이에요.', patch: { lastTodo: { ...sub.lastTodo, ...markReminders(td, sub.lastTodo, now) } } });

  // 1) 회복 단계·기념일
  if (p.milestones !== false) {
    const due = MS.filter(x => x.at <= e && x.at > (Number(sub.lastAt) || 0));
    if (due.length) {
      const x = due[due.length - 1]; // 여러 개가 밀렸으면 가장 최근 것 하나만
      const gen = pickCheer(cheersFor(sub, now, 'cheer'));
      const body = x.day ? `${x.body ? x.body + '. ' : ''}${m.line}` : `${x.body}.${gen ? ' ' + gen.text : ''}`;
      out.push({ tag: 'milestone', title: x.title, body, patch: { lastAt: x.at } });
    }
  }

  // 2) 매일 체크인 + 응원: 내 기록으로 만든 문구 중 무작위로(최근 120개와 지난번 분류는 피해서)
  const hours = cheerHours(p);
  if (hours.includes(lp.hour) && away < AWAY) {
    const main = lp.hour === hours[0];
    const sentMap = sub.lastCheer && sub.lastCheer.date === lp.date ? sub.lastCheer.hours || [] : [];
    const already = sentMap.includes(lp.hour) || (main && sub.lastDaily === lp.date);
    if (!already) {
      const recent = Array.isArray(sub.cheerRecent) ? sub.cheerRecent : [];
      const c = pickCheer(cheersFor(sub, now), recent, sub.lastCheerCat || '');
      if (c) {
        const patch = { lastCheer: { date: lp.date, hours: [...sentMap, lp.hour] }, cheerRecent: [...recent, c.id].slice(-120), lastCheerCat: c.cat };
        if (main) patch.lastDaily = lp.date;
        const unchecked = main && sub.checkedDay !== lp.date ? '오늘 체크 아직이에요. ' : '';
        out.push({ tag: main ? 'daily' : 'cheer', title: main ? `비흡연자 ${day}일째 · ${won(m.money)} 아낌` : cheerTitle(c, day), body: unchecked + c.text, patch });
      }
    }
  }

  // 3) 보상 목표: 절반, 달성
  const rs = p.reward !== false ? rewardState(sub, e) : null;
  if (rs && rs.stage > 0) {
    const prev = sub.lastReward && sub.lastReward.id === rs.id ? Number(sub.lastReward.stage) || 0 : 0;
    if (rs.stage > prev) {
      out.push(rs.stage === 100
        ? { tag: 'reward', title: `${rs.label ? rs.label + ' ' : ''}보상 받을 때예요: ${rs.name}`, body: `보상 통장에 ${won(rs.price)}이 모였어요. 약속대로 사고, 앱에서 '샀어요'를 누르면 다음 단계가 시작돼요.`, patch: { lastReward: { id: rs.id, stage: 100 } } }
        : { tag: 'reward', title: `${rs.name}까지 절반 왔어요`, body: `보상 통장에 ${won(rs.price / 2)} 넘게 모였어요. 이대로면 약 ${rs.days}일 뒤에 받을 수 있어요.`, patch: { lastReward: { id: rs.id, stage: 50 } } });
    }
  }

  // 4) 흔들리는 시간
  // 가장 자주 흔들린 시각(peak)을 알면 그 15분 전에, 예전 버전 앱이면 4시간 구간이 시작할 때 보내요
  const pk = Number.isInteger(p.peak) ? p.peak : NaN, before = lp.hour * 60 + lp.min - (pk * 60 - RISK_BEFORE);
  const rh = p.riskHour === null || p.riskHour === undefined ? NaN : Number(p.riskHour);
  if (p.risk && away < AWAY && sub.lastRisk !== lp.date && (Number.isInteger(pk) ? before >= 0 && before < 30 : Number.isInteger(rh) && lp.hour === rh)) {
    const planText = p.vows !== false && sub.vows && sub.vows.riskPlan ? ` 이럴 땐: ${sub.vows.riskPlan}` : '';
    out.push({ tag: 'risk', title: Number.isInteger(pk) ? '곧 자주 흔들리던 시간이에요' : '자주 흔들리던 시간이에요', body: `${Number.isInteger(pk) ? `${pk < 12 ? '오전 ' + pk : pk === 12 ? '낮 12' : '오후 ' + (pk - 12)}시쯤이에요.` : `${rh}시부터 4시간.`}${planText} 피우고 싶으면 앱의 빨간 버튼을 눌러요.`, patch: { lastRisk: lp.date } });
  }

  // 5) 주간 리포트: 지난주에 앱을 열었고 이번 주에는 아직 안 연 사람에게 월요일 아침 한 번
  const wk = p.week !== false && lo ? dueWeek({ quitAt, lastOpen: lo }, sub.lastWeek, now) : '';
  if (wk) out.push({ tag: 'week', url: '/?tab=log', title: '지난주 금연 기록이 정리됐어요', body: m.line, patch: { lastWeek: wk } });

  // 6) 안부: 앱을 이틀 넘게 안 열면, 낮 시간에, 이틀 간격으로 최대 3번
  if (p.nudge !== false && lo && now - lo >= 2 * DAY && lp.hour >= 10 && lp.hour <= 21) {
    const same = sub.nudgeFor === lo;
    const count = same ? Number(sub.nudgeCount) || 0 : 0;
    const lastN = same ? Number(sub.lastNudge) || 0 : 0;
    if (count < 3 && now - lastN >= 2 * DAY) {
      const away = Math.floor((now - lo) / DAY);
      const v = p.vows !== false ? (sub.vows || {}) : {};
      const pool = [
        `${away}일째 소식이 없어요. 오늘로 비흡연자 ${day}일째, ${won(m.money)}을 아꼈어요.`,
        `혹시 피웠어도 괜찮아요. 지금까지의 총 기록은 그대로 남아 있어요.`,
        ...(v.note ? [`예전의 내가 남긴 말: '${v.note}'`] : []),
        ...((v.reasons || []).slice(0, 2).map(r => `'${r}' 기억하죠? 잠깐 들러서 확인해요.`))
      ];
      out.push({ tag: 'nudge', title: '잘 지내고 있어요?', body: pick(pool, seedOf(lp.date + count)), patch: { lastNudge: now, nudgeFor: lo, nudgeCount: count + 1 } });
    }
  }
  return out;
}
