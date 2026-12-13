// 언제 어떤 알림을 보낼지 정하는 순수 함수. 네트워크나 저장소를 건드리지 않아 테스트하기 쉬워요.
import { milestones, STAGES, DAY, won, savedAt, equivText } from '../../public/stages.js';
import { cheerPool, pickCheer, cheerTitle } from '../../public/cheers.js';

const MS = milestones();

export function localParts(now, tz) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' });
  const p = Object.fromEntries(f.formatToParts(new Date(now)).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) % 24 };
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
  const { n, money } = savedAt(e, sub.perDay, sub.price, sub.perPack);
  const eq = equivText(money);
  return { n, money, line: `${won(money)} 아꼈어요${eq ? ` (${eq})` : ''} · ${n.toLocaleString('ko-KR')}개비 안 피움` };
}
const dailySave = sub => (Number(sub.perDay) || 0) * (Number(sub.price) || 0) / (Number(sub.perPack) || 20);

export function rewardState(sub, e) {
  const r = sub.vows && sub.vows.reward;
  if (!r || !(Number(r.price) > 0)) return null;
  const got = money(sub, e).money - (Number(r.base) || 0);
  const pct = Math.max(0, Math.min(100, Math.floor(got / r.price * 100)));
  const stage = got >= r.price ? 100 : got >= r.price / 2 ? 50 : 0;
  const days = Math.max(0, Math.ceil((r.price - got) / Math.max(1, dailySave(sub))));
  return { id: `${r.name}|${r.price}|${r.base || 0}`, name: r.name || '보상', price: Number(r.price), pct, stage, days };
}

// 이 구독자의 기록으로 만든 응원 문구들
export function cheersFor(sub, now, catOnly) {
  const p = sub.prefs || {};
  const pool = cheerPool({ e: now - Number(sub.quitAt), perDay: sub.perDay, price: sub.price, perPack: sub.perPack, vows: p.vows !== false ? sub.vows : null, tone: p.tone, now });
  return catOnly ? pool.filter(c => c.cat === catOnly) : pool;
}
// 매일 체크인 시각 + 하루 응원 횟수(1~3)에 따라 더 보내는 시각
const EXTRA = [12, 9, 18, 15];
export function cheerHours(p) {
  const dh = Number(p.dailyHour);
  if (!Number.isInteger(dh) || dh < 0) return [];
  const n = Math.min(3, Math.max(1, Number(p.cheers) || 1));
  return [dh, ...EXTRA.filter(h => h !== dh).slice(0, n - 1)];
}

// 반환: [{ tag, title, body, patch }] — 보내는 데 성공한 것만 patch를 저장하세요.
export function plan(sub, now) {
  const out = [];
  const quitAt = Number(sub.quitAt);
  if (!Number.isFinite(quitAt)) return out;
  const e = now - quitAt;
  if (e < 0) return out;
  const p = sub.prefs || {};
  const lp = localParts(now, sub.tz);
  const day = Math.floor(e / DAY) + 1;
  const m = money(sub, e);

  // 1) 회복 단계·기념일
  if (p.milestones !== false) {
    const due = MS.filter(x => x.at <= e && x.at > (Number(sub.lastAt) || 0));
    if (due.length) {
      const x = due[due.length - 1]; // 여러 개가 밀렸으면 가장 최근 것 하나만
      const gen = pickCheer(cheersFor(sub, now, 'cheer'), [], seedOf(x.at));
      const body = x.day ? `${x.body ? x.body + '. ' : ''}${m.line}` : `${x.body}.${gen ? ' ' + gen.text : ''}`;
      out.push({ tag: 'milestone', title: x.title, body, patch: { lastAt: x.at } });
    }
  }

  // 2) 매일 체크인 + 응원: 내 기록으로 만든 문구 중 최근에 안 보낸 것, 지난번과 다른 분류로
  const hours = cheerHours(p);
  if (hours.includes(lp.hour)) {
    const main = lp.hour === hours[0];
    const sentMap = sub.lastCheer && sub.lastCheer.date === lp.date ? sub.lastCheer.hours || [] : [];
    const already = sentMap.includes(lp.hour) || (main && sub.lastDaily === lp.date);
    if (!already) {
      const recent = Array.isArray(sub.cheerRecent) ? sub.cheerRecent : [];
      const c = pickCheer(cheersFor(sub, now), recent, seedOf(lp.date + ':' + lp.hour), sub.lastCheerCat || '');
      if (c) {
        const patch = { lastCheer: { date: lp.date, hours: [...sentMap, lp.hour] }, cheerRecent: [...recent, c.id].slice(-40), lastCheerCat: c.cat };
        if (main) patch.lastDaily = lp.date;
        out.push({ tag: main ? 'daily' : 'cheer', title: main ? `금연 ${day}일째 · ${won(m.money)} 아낌` : cheerTitle(c, day), body: c.text, patch });
      }
    }
  }

  // 3) 보상 목표: 절반, 달성
  const rs = p.reward !== false ? rewardState(sub, e) : null;
  if (rs && rs.stage > 0) {
    const prev = sub.lastReward && sub.lastReward.id === rs.id ? Number(sub.lastReward.stage) || 0 : 0;
    if (rs.stage > prev) {
      out.push(rs.stage === 100
        ? { tag: 'reward', title: `보상 목표 달성: ${rs.name}`, body: `담배 대신 모은 ${won(rs.price)}이에요. 약속대로 사고, 앱에서 '샀어요'를 눌러 다음 보상을 정해요.`, patch: { lastReward: { id: rs.id, stage: 100 } } }
        : { tag: 'reward', title: `${rs.name}까지 절반 왔어요`, body: `${won(rs.price / 2)} 넘게 모였어요. 이대로면 약 ${rs.days}일 뒤에 살 수 있어요.`, patch: { lastReward: { id: rs.id, stage: 50 } } });
    }
  }

  // 4) 흔들리는 시간
  const rh = p.riskHour === null || p.riskHour === undefined ? NaN : Number(p.riskHour);
  if (p.risk && Number.isInteger(rh) && lp.hour === rh && sub.lastRisk !== lp.date) {
    const planText = p.vows !== false && sub.vows && sub.vows.riskPlan ? ` 이럴 땐: ${sub.vows.riskPlan}` : '';
    out.push({ tag: 'risk', title: '자주 흔들리던 시간이에요', body: `${rh}시부터 4시간.${planText} 피우고 싶으면 앱의 빨간 버튼을 눌러요.`, patch: { lastRisk: lp.date } });
  }

  // 5) 안부: 앱을 이틀 넘게 안 열면, 낮 시간에, 이틀 간격으로 최대 3번
  const lo = Number(sub.lastOpen) || 0;
  if (p.nudge !== false && lo && now - lo >= 2 * DAY && lp.hour >= 10 && lp.hour <= 21) {
    const same = sub.nudgeFor === lo;
    const count = same ? Number(sub.nudgeCount) || 0 : 0;
    const lastN = same ? Number(sub.lastNudge) || 0 : 0;
    if (count < 3 && now - lastN >= 2 * DAY) {
      const away = Math.floor((now - lo) / DAY);
      const v = p.vows !== false ? (sub.vows || {}) : {};
      const pool = [
        `${away}일째 소식이 없어요. 오늘로 금연 ${day}일째, ${won(m.money)}을 아꼈어요.`,
        `혹시 피웠어도 괜찮아요. 앱을 열고 다시 0부터 시작하면 돼요.`,
        ...(v.note ? [`예전의 내가 남긴 말: '${v.note}'`] : []),
        ...((v.reasons || []).slice(0, 2).map(r => `'${r}' 기억하죠? 잠깐 들러서 확인해요.`))
      ];
      out.push({ tag: 'nudge', title: '잘 지내고 있어요?', body: pick(pool, seedOf(lp.date + count)), patch: { lastNudge: now, nudgeFor: lo, nudgeCount: count + 1 } });
    }
  }
  return out;
}
