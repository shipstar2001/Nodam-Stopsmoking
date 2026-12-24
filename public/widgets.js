// 오늘 탭의 두 그림: 체크할 때마다 자라는 새싹과, 안 피운 담배만큼 동전이 쌓이는 저금통.
// 화면 밖에서도 점검할 수 있게 값만 받아 그림(SVG 글자)으로 돌려줘요.
const f = n => +n.toFixed(1);

/* ---------- 새싹 ---------- */
// 체크한 날을 모두 더해서 자라요. 쉬었다 와도 줄어들지 않아요.
export const GROW = [[0, '씨앗'], [1, '새싹'], [7, '줄기'], [21, '꽃봉오리'], [30, '꽃'], [60, '꽃 세 송이'], [100, '꽃밭']];
// 꽃밭에 피는 작은 꽃의 자리: [가로 위치, 키]
const SPOTS = [[46, 22], [114, 26], [30, 15], [130, 17], [58, 13], [103, 14], [38, 32], [122, 36], [23, 25], [138, 27], [52, 38], [109, 42]];
export const FULL = 100 + (SPOTS.length - 2) * 50;
export function sproutOf(days) {
  const n = Math.max(0, Math.floor(days)), i = GROW.filter(g => n >= g[0]).length - 1;
  // 꽃밭이 된 뒤에는 50일마다 꽃이 하나씩 늘고, 자리가 다 차면 다음 단계가 없어요
  if (n >= FULL) return { n, i, name: GROW[i][1], next: '', left: 0, p: 1 };
  const from = i < GROW.length - 1 ? GROW[i][0] : Math.floor(n / 50) * 50, next = i < GROW.length - 1 ? GROW[i + 1] : [from + 50, '다음 꽃'];
  return { n, i, name: GROW[i][1], next: next[1], left: next[0] - n, p: (n - from) / (next[0] - from) };
}
const height = n => (n <= 0 ? 0 : 16 + 80 * (1 - Math.exp(-n / 24)));
const LEAF_DAYS = [2, 5, 9, 14, 20, 28, 38, 52];
const leaf = (x, y, len, deg, c) => '<path d="M0 0C' + f(-.44 * len) + ' ' + f(-.22 * len) + ' ' + f(-.42 * len) + ' ' + f(-.72 * len) + ' 0 ' + f(-len) + 'C' + f(.42 * len) + ' ' + f(-.72 * len) + ' ' + f(.44 * len) + ' ' + f(-.22 * len) + ' 0 0Z" fill="' + c + '" transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + deg + ')"/>';
const flower = (x, y, r) => '<g transform="translate(' + f(x) + ' ' + f(y) + ')">' + [0, 72, 144, 216, 288].map(d => '<ellipse cx="0" cy="' + f(-r * .62) + '" rx="' + f(r * .44) + '" ry="' + f(r * .58) + '" transform="rotate(' + d + ')"/>').join('') + '<circle r="' + f(r * .34) + '" fill="#f7b52c"/></g>';
export function sproutSvg(days) {
  const n = Math.max(0, Math.floor(days)), H = height(n), G = 132, sway = y => 80 + Math.sin(y / 30) * 3, at = h => [sway(h), G - h];
  let h = '<ellipse cx="80" cy="136" rx="' + (n < 100 ? 46 : 64) + '" ry="11" fill="var(--soil)"/>', fl = '';
  // 꽃밭: 100일부터 양옆에 꽃이 늘어요
  const extra = n < 100 ? 0 : 2 + Math.floor((Math.min(n, FULL) - 100) / 50);
  SPOTS.slice(0, extra).reverse().forEach(([x, y]) => { h += '<path d="M' + x + ' 134V' + (134 - y) + '" class="stem" stroke-width="2.6"/>'; fl += flower(x, 134 - y, 8.5); });
  if (!n) h += '<ellipse cx="80" cy="130" rx="7" ry="5" fill="var(--g)" transform="rotate(-18 80 130)"/>';
  else {
    let d = 'M80 ' + (G + 2); for (let k = 1; k <= 12; k++) { const [x, y] = at(H * k / 12); d += 'L' + f(x) + ' ' + f(y); }
    h += '<path d="' + d + '" class="stem" stroke-width="' + f(3.4 + Math.min(2.2, n / 30)) + '"/>';
    LEAF_DAYS.filter(x => x < n).forEach((x, k) => {
      const [X, Y] = at(height(x) * .94), len = (13 + Math.min(11, (n - x) * 1.1)) * (1 - k * .055), a = 62 - k * 2;
      h += leaf(X, Y, len, k % 2 ? a : -a, k % 2 ? '#8ddc4a' : '#4fd6a0');
    });
    const [X, Y] = at(H), top = 17 + Math.min(11, n * .8);
    if (n < 21) h += leaf(X, Y, top * .82, -48, '#4fd6a0') + leaf(X, Y, top, 36, '#8ddc4a');
    else if (n < 30) { const r = 5 + (n - 21) * .35; h += leaf(X, Y + 3, 17, -56, '#4fd6a0') + leaf(X, Y + 3, 17, 50, '#8ddc4a') + '<path d="M0 3C-' + f(r) + ' 0 -' + f(r) + ' -' + f(r * 1.5) + ' 0 -' + f(r * 2.3) + 'C' + f(r) + ' -' + f(r * 1.5) + ' ' + f(r) + ' 0 0 3Z" class="petal" transform="translate(' + f(X) + ' ' + f(Y) + ')"/>'; }
    else {
      if (n >= 60) for (const [q, s] of [[.62, -1], [.74, 1]]) { const [x, y] = at(H * q), X2 = x + s * 27, Y2 = y - 17; h += '<path d="M' + f(x) + ' ' + f(y) + 'Q' + f(x + s * 20) + ' ' + f(y - 2) + ' ' + f(X2) + ' ' + f(Y2) + '" class="stem" stroke-width="3"/>'; fl += flower(X2, Y2, 11); }
      fl += flower(X, Y - 3, 11 + Math.min(5, (n - 30) / 6));
    }
  }
  // 어릴 때는 가까이, 자라면 조금 멀리서 보여 줘요
  const V = n < 100 ? f(Math.max(96, Math.min(140, H + 56))) : 140;
  return '<svg viewBox="' + f(80 - V / 2) + ' ' + f(149 - V) + ' ' + V + ' ' + V + '" class="sprout" aria-hidden="true">' + h + (fl ? '<g class="petal">' + fl + '</g>' : '') + '</svg>';
}

/* ---------- 저금통 ---------- */
// 안 피운 담배 한 개비가 동전 하나. put은 저금통에 이미 넣은 개비 수예요.
export function coinsOf(unsmoked, put, saved, perCig) {
  const n = Math.max(0, unsmoked - Math.max(0, put || 0)), won = Math.min(saved, n * perCig);
  return { n, won, inside: saved - won };
}
export const STACK = 8; // 쌓아 보여 주는 동전은 여덟 개까지
export const coin = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#e79a10"/><circle cx="12" cy="12" r="8.6" fill="#ffc53d"/><path d="M8 9.6l1.7 5L12 9.6l2.3 5 1.7-5M7.6 12h8.8" fill="none" stroke="#a96a00" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const FLAT = '<ellipse cx="0" cy="3" rx="11" ry="4.4" fill="#d98c0a"/><ellipse cx="0" cy="0" rx="11" ry="4.4" fill="#ffc53d"/><ellipse cx="0" cy="0" rx="7.4" ry="2.6" fill="none" stroke="#e79a10"/>';
export const stackSvg = n => '<svg viewBox="0 0 26 54" class="stack-c" aria-hidden="true"><ellipse cx="13" cy="47" rx="11" ry="4.6" fill="none" stroke="#e79a10" stroke-opacity=".7" stroke-width="1.5" stroke-dasharray="3 2.6"/>' + Array.from({ length: Math.min(STACK, n) }, (_, i) => '<g transform="translate(' + (13 + [0, 1, -1, .6][i % 4]) + ' ' + (46 - i * 5.4) + ')">' + FLAT + '</g>').join('') + '</svg>';
export const pigSvg = '<svg viewBox="0 0 120 96" class="pig" aria-hidden="true"><g fill="var(--pig2)"><rect x="34" y="70" width="13" height="19" rx="6"/><rect x="74" y="70" width="13" height="19" rx="6"/><path d="M85 25L101 13Q104 24 98 34Z"/></g><path d="M16 45q-9-1-7-9 2-5 6-1" fill="none" stroke="var(--pig2)" stroke-width="4" stroke-linecap="round"/><ellipse cx="60" cy="50" rx="45" ry="31" fill="var(--pig)"/><rect x="99" y="42" width="15" height="20" rx="7" fill="var(--pig2)"/><circle cx="105" cy="49" r="1.7" fill="var(--pig3)"/><circle cx="105" cy="56" r="1.7" fill="var(--pig3)"/><circle cx="87" cy="42" r="3.4" fill="var(--pig3)"/><path d="M22 41Q29 27 44 24" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/><rect x="48" y="20.5" width="24" height="5" rx="2.5" fill="var(--pig3)"/></svg>';
