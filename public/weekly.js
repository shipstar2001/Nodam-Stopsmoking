// 주간 리포트: 월요일부터 일요일까지. 화면 밖에서도 점검할 수 있게 값만 받아 계산해요.
import { DAY } from './stages.js';

const midnight = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d; };
const move = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
// 그 날짜가 들어 있는 주의 월요일 0시. back은 몇 주 전인지
export function mondayOf(t, back = 0) { const d = midnight(t); return move(d, -((d.getDay() + 6) % 7) - back * 7); }
export const weekKey = t => { const d = new Date(mondayOf(t)); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

// runs: 금연한 구간 [{ start, end, perDay, perCig }]. 이 주와 겹치는 만큼만 세요.
export const wonIn = (runs, from, to) => runs.reduce((a, r) => { const ms = Math.min(r.end, to) - Math.max(r.start, from); return ms > 0 ? a + ms / DAY * r.perDay * r.perCig : a; }, 0);
// list: 흡연 욕구 기록, state(t): 그날의 상태 'sm' 피움 · 'ck' 체크 · 'fr' 담배 없음 · 'no' 기록 없음 · '' 시작 전이나 앞날
function sum(list, state, runs, from, upto, n) {
  const days = Array.from({ length: 7 }, (_, i) => { const t = move(from, i); return { t, s: i < n ? state(t) || '' : '', n: 0, bad: 0 }; }), hour = Array(6).fill(0), trig = {};
  for (const x of list) {
    if (x.at < from || x.at >= upto) continue;
    const i = Math.round((midnight(x.at) - from) / DAY); if (i < 0 || i > 6) continue;
    days[i].n++; if (x.outcome === 'smoked') days[i].bad++;
    hour[Math.floor(new Date(x.at).getHours() / 4)]++; trig[x.trigger] = (trig[x.trigger] || 0) + 1;
  }
  const top = Object.entries(trig).filter(t => t[0] !== 'other' && t[1] > 1).sort((a, b) => b[1] - a[1])[0];
  return {
    days, hour, n: days.reduce((a, d) => a + d.n, 0), bad: days.reduce((a, d) => a + d.bad, 0), trig: top ? { k: top[0], n: top[1] } : null,
    free: days.filter(d => d.s === 'ck' || d.s === 'fr').length, checked: days.filter(d => d.s === 'ck').length, won: Math.round(wonIn(runs, from, upto))
  };
}
// back 0은 이번 주, 1은 지난주. first는 처음 금연을 시작한 시각이에요.
export function report({ list, state, runs, first, now }, back) {
  const from = mondayOf(now, back), end = move(from, 7), upto = Math.min(end, now), n = Math.min(7, Math.round((midnight(upto - 1) - from) / DAY) + 1);
  const cur = sum(list, state, runs, from, upto, n);
  // 이번 주는 아직 안 끝났으니 지난주도 같은 요일, 같은 시각까지만 세어 견줘요
  const pf = move(from, -7), pu = back ? from : move(now, -7), prev = first < from ? sum(list, state, runs, pf, pu, n) : null;
  const m = Math.max(...cur.hour), peak = m > 0 && cur.n >= 3 ? cur.hour.flatMap((v, i) => v === m ? [i] : []) : [];
  return { ...cur, from, to: move(from, 6), back, len: n, prev, diff: prev ? cur.n - prev.n : null, peak: peak.length <= 2 ? peak : [], first: first >= from };
}
// 볼 수 있는 주의 수(이번 주 포함)
export const weeksSince = (first, now) => Math.max(1, Math.round((mondayOf(now) - mondayOf(Math.min(first, now))) / (7 * DAY)) + 1);
// 아직 안 본 지난주 리포트가 있는지: 지난주가 끝나기 하루 전에는 금연을 시작했어야 해요
export const unreadWeek = (first, seen, now) => { const last = mondayOf(now, 1); return first <= mondayOf(now) - DAY && seen !== weekKey(last) ? weekKey(last) : ''; };

/* ---------- 서버가 같이 쓰는 부분 ---------- */
// 월요일 오전 9시부터 두 시간 안에, 지난주에 앱을 연 적이 있는 사람에게만. 날짜는 한국 시각으로 봐요.
const KST = 9 * 36e5, HOUR = 36e5;
export const WEEK_HOUR = 9;
export function dueWeek({ quitAt, lastOpen }, last, now) {
  const t = now + KST, d = new Date(t), date = d.toISOString().slice(0, 10), mon = Math.floor(t / DAY) * DAY - KST;
  if (d.getUTCDay() !== 1 || last === date || t % DAY < WEEK_HOUR * HOUR || t % DAY >= (WEEK_HOUR + 2) * HOUR) return '';
  return quitAt <= mon - DAY && lastOpen >= mon - 7 * DAY && lastOpen < mon ? date : '';
}
