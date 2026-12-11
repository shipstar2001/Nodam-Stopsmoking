// 언제 어떤 알림을 보낼지 정하는 순수 함수. 네트워크나 저장소를 건드리지 않아 테스트하기 쉬워요.
import { milestones, DAY } from '../../public/stages.js';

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

const won = n => Math.round(n).toLocaleString('ko-KR') + '원';
function moneyLine(sub, elapsed) {
  const perDay = Number(sub.perDay) || 0, price = Number(sub.price) || 0, perPack = Number(sub.perPack) || 20;
  const n = Math.max(0, Math.floor(elapsed / DAY * perDay));
  return `아낀 돈 ${won(n * price / perPack)} · 안 피운 담배 ${n.toLocaleString('ko-KR')}개비`;
}

// 반환: [{ tag, title, body, patch }] — 보내는 데 성공한 것만 patch를 저장하세요.
export function plan(sub, now) {
  const out = [];
  const quitAt = Number(sub.quitAt);
  if (!Number.isFinite(quitAt)) return out;
  const e = now - quitAt;
  if (e < 0) return out;
  const p = sub.prefs || {};

  if (p.milestones !== false) {
    const due = MS.filter(m => m.at <= e && m.at > (Number(sub.lastAt) || 0));
    if (due.length) {
      const m = due[due.length - 1]; // 여러 개가 밀렸으면 가장 최근 것 하나만
      const body = m.body && m.day ? `${m.body} · ${moneyLine(sub, e)}` : (m.body || moneyLine(sub, e));
      out.push({ tag: 'milestone', title: m.title, body, patch: { lastAt: m.at } });
    }
  }

  const lp = localParts(now, sub.tz);
  const dh = Number(p.dailyHour);
  if (Number.isInteger(dh) && dh >= 0 && lp.hour === dh && sub.lastDaily !== lp.date) {
    out.push({ tag: 'daily', title: `금연 ${Math.floor(e / DAY) + 1}일째`, body: `오늘도 0개비. ${moneyLine(sub, e)}`, patch: { lastDaily: lp.date } });
  }

  const rh = p.riskHour === null || p.riskHour === undefined ? NaN : Number(p.riskHour);
  if (p.risk && Number.isInteger(rh) && lp.hour === rh && sub.lastRisk !== lp.date) {
    out.push({ tag: 'risk', title: '자주 흔들리던 시간이에요', body: `${rh}시부터 4시간. 피우고 싶으면 앱을 열고 빨간 버튼을 눌러요.`, patch: { lastRisk: lp.date } });
  }
  return out;
}
