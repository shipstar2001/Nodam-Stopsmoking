// 지난 도전까지 합친 기록: 다시 피워도 총 금연 시간, 안 피운 개비, 지킨 돈은 사라지지 않아요.
// 식물과 저금통은 피우면 처음으로 돌아가고, 그때까지의 모습은 도전마다 남겨요.
import { DAY } from './stages.js';

export const cigsIn = (ms, perDay) => Math.max(0, Math.floor(ms / DAY * (Number(perDay) || 0)));

// 지난 도전들을 겹치지 않게 이어 붙여요. 시작 시각을 앞으로 고치면 이번 도전과 겹친 부분은 이번 도전으로만 세요.
// now: { quitAt, perDay, perCig }. 예전 기록에 흡연량과 가격이 없으면 지금 값을 써요.
export function pastOf(attempts, now) {
  const runs = [], out = { ms: 0, cigs: 0, won: 0, runs };
  let from = 0;
  for (const a of [...attempts].sort((x, y) => x.start - y.start)) {
    const start = Math.max(+a.start, from), end = Math.min(+a.end, now.quitAt); if (!(end > start)) continue;
    from = end;
    const n = cigsIn(end - start, a.perDay || now.perDay), w = n * (a.perCig >= 0 ? a.perCig : now.perCig);
    out.ms += end - start; out.cigs += n; out.won += w; runs.push({ start, end, cigs: n, won: w, unit: a.perCig >= 0 ? a.perCig : now.perCig });
  }
  return out;
}
// 돈 그래프에 쓰는 꺾은선의 점: 도전 사이의 날은 평평해요
export function moneyPoints(past, start, now, saved) {
  const pts = []; let w = 0;
  for (const r of past.runs) { pts.push([r.start, w]); w += r.won; pts.push([r.end, w]); }
  pts.push([Math.min(start, now), w], [now, saved]);
  return pts;
}

/* 정원(식물과 저금통)의 시작. gd: { at 초기화한 때, skip 그날 이미 체크했으면 그 날짜 } */
const keyOf = ms => { const d = new Date(ms); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
export const normGarden = g => g && +g.at > 0 ? { at: +g.at, skip: typeof g.skip === 'string' ? g.skip : '' } : null;
// 식물을 키운 체크 날짜. 초기화한 날에 이미 한 체크는 새 식물에 세지 않아요.
export const gardenKeys = (checkins, gd) => { const s = [...new Set(checkins)]; if (!gd) return s; const from = keyOf(gd.at); return s.filter(k => k >= from && k !== gd.skip); };

// 마지막으로 피운 때(없으면 0)
export const lastSmoke = (logs, now) => logs.reduce((m, x) => x.outcome === 'smoked' && +x.at <= now ? Math.max(m, +x.at) : m, 0);
// 식물과 저금통은 이번 도전을 시작한 때와 마지막으로 피운 때 가운데 늦은 쪽부터 세요
export function gardenOf({ quitAt, logs, gd, now }) { const at = Math.max(quitAt, lastSmoke(logs, now)); return { at, skip: gd && gd.skip === keyOf(at) ? gd.skip : '' }; }
// 예전 버전에서 "피웠어요"를 누르고 "나중에"를 골라, 피운 뒤에도 이번 도전이 이어진 기록(오래된 것부터).
// 다시 시작한 기록은 그 무렵에 끝난 도전이 있으므로 빼요. 한 시간 안에 이어서 피운 것은 마지막 하나로 봐요.
export function missed({ quitAt, logs, attempts, now }) {
  const L = logs.filter(x => x.outcome === 'smoked' && +x.at > quitAt + 6e4 && +x.at <= now && !attempts.some(a => a.end >= x.at - 6e4 && a.end <= +x.at + 6e5)).sort((x, y) => x.at - y.at);
  return L.filter((x, i) => !L[i + 1] || L[i + 1].at - x.at >= 36e5).slice(-Math.max(1, 200 - attempts.length));
}
// 2.7.1 전의 기록을 정리해요. again: 다시 시작한 적이 있는지, total: 지난 도전까지 안 피운 개비, pig: 그 가운데 저금통에 넣은 개비.
// 피운 적이 없으면 null. 피운 날의 체크는 피우기 전인지 알 수 없어서 세지 않고, 아직 안 넣은 돈은 바닥에 그대로 둬요.
export function settle({ quitAt, logs, checkins, again, pig, total, perDay, now }) {
  if (!again && !lastSmoke(logs, now)) return null;
  const { at } = gardenOf({ quitAt, logs, now }), k = keyOf(at), left = Math.max(0, total - pig);
  return { gd: { at, skip: checkins.includes(k) ? k : '' }, pig: Math.max(0, +(cigsIn(now - at, perDay) - left).toFixed(4)) };
}

// 도전 하나를 마칠 때 남기는 기록
export const runOf = o => ({ start: o.start, end: o.end, perDay: o.perDay, perCig: o.perCig, grown: o.grown, pig: Math.round(o.pig) });
// 지난 도전과 이번 도전을 새것부터. best는 가장 오래 이어 온 도전 하나에만 붙어요.
export function runList(attempts, cur) {
  const L = [...(cur && cur.end > cur.start ? [{ ...cur, now: true }] : []), ...attempts.slice().sort((a, b) => b.start - a.start)].map(a => ({ ...a, ms: a.end - a.start }));
  const top = Math.max(0, ...L.map(x => x.ms)), i = L.findIndex(x => x.ms === top); return L.map((x, k) => ({ ...x, best: k === i && L.length > 1 }));
}
// 지난 최고 기록을 넘었는지. 첫 도전이거나 하루가 안 되면 알리지 않아요.
export const beatBest = (attempts, best, e) => attempts.length > 0 && best > 0 && e >= DAY && e > best;
