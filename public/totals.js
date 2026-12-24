// 지난 도전까지 합친 기록: 다시 피워도 총 금연 시간, 안 피운 개비, 지킨 돈은 사라지지 않아요.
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
    out.ms += end - start; out.cigs += n; out.won += w; runs.push({ start, end, cigs: n, won: w });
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
