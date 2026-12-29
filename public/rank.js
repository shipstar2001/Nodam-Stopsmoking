// 금연 일수 순위의 계산. 내 위치는 실제 이용자만으로 정하고, 예시는 늘 예시라고 표시해요.
import { nameOf } from './names.js';

// 실제 이용자가 이만큼 되면 예시를 보여 주지 않아요
export const ENOUGH = 20;
const EX = [[412, 1, 1], [287, 8, 5], [203, 2, 0], [156, 5, 9], [121, 0, 3], [98, 10, 8], [74, 3, 2], [61, 7, 11], [45, 11, 4], [38, 4, 6], [30, 9, 10], [24, 6, 7], [19, 1, 8], [14, 8, 3], [11, 2, 6], [8, 5, 0], [6, 0, 9], [4, 10, 2], [2, 3, 5], [1, 7, 4]];
export const examples = n => n >= ENOUGH ? [] : EX.map(([days, a, b]) => ({ days, name: nameOf(a, b), ex: true }));

// 칸마다의 첫 날과 이름
export const BINS = [[0, '첫날'], [3, '3일'], [7, '1주'], [14, '2주'], [30, '한 달'], [100, '100일'], [365, '1년']];
export const binOf = d => BINS.filter(b => d >= b[0]).length - 1;

// v: 서버가 준 { n, dist: [[날, 사람 수]], list, joined }, days: 내 금연 일수. 이름을 올리지 않아도 내 위치를 계산해요.
export function placeOf(v, days) {
  const others = v.dist.map(x => [...x]);
  if (v.joined) { const me = v.list.find(x => x.me), k = me && others.find(x => x[0] === me.days); if (k) k[1]--; }
  const total = others.reduce((a, x) => a + x[1], 0) + 1, rank = 1 + others.reduce((a, [d, k]) => a + (d > days ? k : 0), 0), tie = others.some(([d, k]) => d === days && k > 0);
  const bins = BINS.map(() => 0); others.forEach(([d, k]) => bins[binOf(d)] += k); bins[binOf(days)]++;
  return { total, rank, tie, top: Math.max(1, Math.round(rank / total * 100)), bins, mine: binOf(days) };
}
// 목록: 실제 이용자와 예시를 날짜 순서로 섞어요. 순위 숫자는 실제 이용자에게만 붙어요.
export function rowsOf(v, days, name) {
  const P = placeOf(v, days), L = v.list.filter(x => !x.me).map(x => ({ days: x.days, name: x.name, rank: x.rank - (v.joined && x.days < (v.list.find(y => y.me) || {}).days ? 1 : 0) + (x.days < days ? 1 : 0) }));
  // 같은 날이면 나를 먼저, 예시는 뒤에 놓아요
  const w = x => x.me ? 0 : x.ex ? 2 : 1;
  return [...L, { days, name, me: true, rank: P.rank }, ...examples(v.n)].sort((a, b) => b.days - a.days || w(a) - w(b));
}
// 앞의 세 줄과 내 앞뒤 두 줄. null은 건너뛴 자리
export function shortRows(rows, all) {
  const m = rows.findIndex(x => x.me); if (all || rows.length <= 9) return rows;
  const keep = [...new Set([0, 1, 2, m - 2, m - 1, m, m + 1, m + 2])].filter(i => i >= 0 && i < rows.length).sort((a, b) => a - b), out = [];
  keep.forEach((i, k) => { const gap = k ? i - keep[k - 1] : 1; if (gap === 2) out.push(rows[i - 1]); else if (gap > 2) out.push(null); out.push(rows[i]); });
  return out;
}
