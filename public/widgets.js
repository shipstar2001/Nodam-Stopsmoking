// 오늘 탭의 두 그림: 체크할 때마다 자라는 새싹과, 넣은 돈만큼 꾸며지는 저금통.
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
  let h = '<ellipse cx="80" cy="137" rx="31" ry="7.5" fill="var(--soil)"/><ellipse cx="80" cy="135.5" rx="23" ry="4.4" fill="#fff" fill-opacity=".14"/><g class="sway">', fl = '';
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
  return '<svg viewBox="' + f(80 - V / 2) + ' ' + f(149 - V) + ' ' + V + ' ' + V + '" class="sprout" aria-hidden="true">' + h + (fl ? '<g class="petal">' + fl + '</g>' : '') + '</g></svg>';
}

/* ---------- 저금통 ---------- */
// 안 피운 담배만큼의 담뱃값. put은 저금통에 이미 넣은 개비 수, n은 아직 넣지 않은 개비 수예요.
export function coinsOf(unsmoked, put, saved, perCig) {
  const n = Math.max(0, unsmoked - Math.max(0, put || 0)), won = Math.min(saved, n * perCig);
  return { n, won, inside: saved - won };
}
/* 돈 그림. 실제 화폐의 색과 크기 차례, 금액만 따르고 무늬는 새로 그렸어요. 초상과 한국은행 도안은 쓰지 않아요. */
// [금액, 지폐인지, 이름, 바탕, 밝은 바탕, 글자, 동전 지름]
export const CASH = [[50000, 1, '오만원', '#f0c95a', '#fbe7a6', '#7d5a08'], [10000, 1, '만원', '#7fc592', '#cdebd2', '#1f6a3a'], [5000, 1, '오천원', '#f0a878', '#fbdcc4', '#98481a'], [1000, 1, '천원', '#86aede', '#d2e3f6', '#2c5b96'],
  [500, 0, '500원', '#a9b2bf', '#e6eaf0', '#4a5462', 26], [100, 0, '100원', '#a9b2bf', '#e6eaf0', '#4a5462', 23.5], [50, 0, '50원', '#b3bac5', '#eceff3', '#566070', 21], [10, 0, '10원', '#bd7d50', '#ebbd97', '#75421d', 18.5]];
// 금액을 큰 단위부터 나눠요. [[단위 번호, 장수], …]. 10원보다 작은 돈은 그림에서 빠져요.
export function cashOf(won) { let r = Math.max(0, Math.round(won)); return CASH.map((c, i) => { const n = Math.floor(r / c[0]); r -= n * c[0]; return [i, n]; }).filter(x => x[1]); }
// 쌓아 보여 줄 만큼만: 지폐 네 장, 동전 여섯 개까지. 금액은 글자로 정확히 적어요.
export function pieces(won) {
  const all = cashOf(won).flatMap(([i, n]) => Array(Math.min(n, 6)).fill(i)), k = [...all.filter(i => CASH[i][1]).slice(0, 4), ...all.filter(i => !CASH[i][1]).slice(0, 6)];
  return k.length || !(won > 0) ? k : [7];
}
const FONT = ' font-family="-apple-system,Pretendard Variable,Pretendard,sans-serif" font-weight="800" text-anchor="middle"';
function face(i) {
  const [v, bill, name, a, b, c, d] = CASH[i];
  if (!bill) return '<circle r="' + d / 2 + '" fill="' + a + '"/><circle r="' + (d / 2 - 1.7) + '" fill="' + b + '"/><circle r="' + (d / 2 - 2.9) + '" fill="none" stroke="' + a + '" stroke-width=".8" stroke-dasharray=".8 1.3"/><text y="' + f(d * .135) + '" font-size="' + f(v < 100 ? d * .43 : d * .385) + '" letter-spacing="-.4" fill="' + c + '"' + FONT + '>' + v + '</text>';
  return '<rect x="-34" y="-16" width="68" height="32" rx="2.4" fill="' + a + '"/><rect x="-31.5" y="-13.5" width="63" height="27" rx="1.4" fill="' + b + '"/><path d="M-31.5 6Q-20-4-8 5T14 4 31.500 6V12.100q0 1.400-1.400 1.400H-30.100q-1.400 0-1.400-1.400Z" fill="' + a + '" fill-opacity=".45"/>' +
    '<circle cx="19.500" r="9.400" fill="' + a + '"/><circle cx="19.500" r="7.800" fill="' + b + '"/><path d="M19.500 5V-1M19.500 0q-5.500 0-5.500-4.800 5.500 0 5.500 4.800ZM19.500 1.500q0-4.600 5-4.600 0 4.600-5 4.600Z" fill="' + c + '" stroke="' + c + '" stroke-width="1" stroke-linejoin="round"/>' +
    '<text x="-10.500" y="1.800" font-size="' + (v > 9999 ? 11.8 : 13.5) + '" letter-spacing="-.5" fill="' + c + '"' + FONT + '>' + v + '</text><text x="-10.500" y="10.800" font-size="7" fill="' + c + '"' + FONT + '>' + name + '</text>';
}
// 하나만 그릴 때
export const cashSvg = i => { const d = CASH[i][6]; return '<svg viewBox="' + (d ? [-d / 2, -d / 2, d, d] : [-34, -16, 68, 32]).join(' ') + '" aria-hidden="true">' + face(i) + '</svg>'; };
// 저금통 옆에 쌓인 돈: 뒤에는 지폐, 앞에는 동전
export function pileSvg(list) {
  const bills = list.filter(i => CASH[i][1]), cs = list.filter(i => !CASH[i][1]), front = cs.slice(0, 3), back = cs.slice(3), up = back.length ? 36 : cs.length ? 21 : 4, w = (front.length - 1) * 22;
  const g = (k, x, y, r, i) => '<g class="pc" data-k="' + k + '" transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + r + ')">' + face(i) + '</g>', o = [];
  bills.forEach((i, k) => o.push(g(k, 36 + [0, 1.6, -1.2, .8][k], 100 - up - 16 - (bills.length - 1 - k) * 9, [-1.5, 1.5, -2, 1][k], i)));
  back.forEach((i, k) => o.push(g(bills.length + 3 + k, 36 - (back.length - 1) * 11 + k * 22, 100 - 17.5 - CASH[i][6] / 2, 0, i)));
  front.forEach((i, k) => o.push(g(bills.length + k, 36 - w / 2 + k * 22, 100 - CASH[i][6] / 2, 0, i)));
  return '<svg viewBox="0 0 72 102" class="pile" aria-hidden="true"><ellipse cx="36" cy="99" rx="' + (list.length ? 31 : 22) + '" ry="3.200" fill="#06251f" fill-opacity=".14"/>' + o.join('') + '</svg>';
}

// 넣은 돈이 이만큼 되면 저금통이 하나씩 꾸며져요. 피웠다고 줄어들지 않아요.
export const PIGS = [[0, '저금통'], [1e4, '리본'], [3e4, '목도리'], [7e4, '밀짚모자'], [15e4, '선글라스'], [3e5, '왕관'], [5e5, '날개'], [1e6, '황금 돼지']];
export function pigOf(won) {
  const w = Math.max(0, Math.round(won)), i = PIGS.filter(p => w >= p[0]).length - 1, nx = PIGS[i + 1];
  // 채워진 정도는 다음 꾸미기 금액 가운데 지금 금액이라, 새로 꾸민 뒤에도 비어 보이지 않아요
  return { i, name: PIGS[i][1], next: nx ? nx[1] : '', left: nx ? nx[0] - w : 0, p: nx ? w / nx[0] : 1 };
}
let uid = 0;
// 배의 둥근 창으로 보이는 돈: 은색과 구리색 동전, 그 위에 접힌 지폐. level은 0~1
export function heapSvg(level) {
  const n = level <= 0 ? 0 : Math.min(7, 1 + Math.round(level * 6)), top = 71.5 - (n - 1) * 4.4; let h = '';
  if (n > 2) for (const [x, r, i] of [[42, -24, 3], [60, 20, 1], [52, -4, 2]].slice(0, n > 4 ? 3 : 2)) h += '<g transform="translate(' + x + ' ' + f(top - 4) + ') rotate(' + r + ')"><rect x="-7" y="-9" width="14" height="18" rx="1.4" fill="' + CASH[i][3] + '"/><rect x="-5.200" y="-7.200" width="10.400" height="14.400" rx=".8" fill="' + CASH[i][4] + '"/><circle r="2.800" cy="-1.500" fill="' + CASH[i][3] + '"/></g>';
  for (let r = 0; r < n; r++) for (let k = 0; k < 4; k++) { const c = (r * 3 + k * 5) % 7 === 2 ? ['#a5683d', '#e0aa80', '#bd7d50'] : ['#939dab', '#e3e8ee', '#a9b2bf']; h += '<g transform="translate(' + f(33 + k * 13 + (r % 2 ? 6.5 : 0)) + ' ' + f(71.5 - r * 4.4) + ')"><ellipse cy="1.8" rx="7.6" ry="3.2" fill="' + c[0] + '"/><ellipse rx="7.6" ry="3.2" fill="' + c[1] + '"/><ellipse rx="4.8" ry="1.8" fill="none" stroke="' + c[2] + '" stroke-width=".9"/></g>'; }
  return h;
}
export function pigArt(i, level) {
  const id = 'pg' + ++uid, gold = i >= 7, on = k => i >= k, a = gold ? '#ffd257' : 'var(--pig)', b = gold ? '#e8a51c' : 'var(--pig2)', c = gold ? '#8a5a06' : 'var(--pig3)';
  return '<svg viewBox="0 -14 124 106" class="pig" aria-hidden="true"><defs><clipPath id="' + id + '"><circle cx="52" cy="54" r="19"/></clipPath></defs>' +
    '<path class="tail" d="M17 46q-10-1-8-9 2-5 6-1" fill="none" stroke="' + b + '" stroke-width="4" stroke-linecap="round"/>' +
    '<g fill="' + b + '"><rect x="33" y="71" width="14" height="19" rx="6"/><rect x="74" y="71" width="14" height="19" rx="6"/>' + (on(3) ? '' : '<path d="M84 25L101 12Q105 24 98 35Z"/>') + '</g>' +
    '<ellipse cx="60" cy="51" rx="46" ry="32" fill="' + a + '"/><path d="M20 42Q27 27 42 24" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>' +
    (on(6) ? '<g class="wing"><path d="M36 38C20 34 8 22 8 6c10 2 17 7 21 13C28 12 28 6 30 0c9 7 15 19 15 34Z" fill="#fff"/><path d="M36 36C26 31 18 24 14 14M40 33C36 26 34 18 33 10" fill="none" stroke="#c9d6e6" stroke-width="2" stroke-linecap="round"/></g>' : '') +
    '<circle cx="52" cy="54" r="19" fill="#fff" fill-opacity=".62"/><g clip-path="url(#' + id + ')"><g class="heap">' + heapSvg(level) + '</g></g><circle cx="52" cy="54" r="19" fill="none" stroke="' + b + '" stroke-width="2.6"/><path d="M39 47q3-7 9-8.6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +
    '<rect x="42" y="19.5" width="24" height="5" rx="2.5" fill="' + c + '"/>' +
    '<rect x="100" y="43" width="16" height="21" rx="7.5" fill="' + b + '"/><circle cx="106.5" cy="50.5" r="1.8" fill="' + c + '"/><circle cx="106.5" cy="57.5" r="1.8" fill="' + c + '"/>' +
    '<circle class="eye" cx="88" cy="43" r="3.6" fill="' + c + '"/><path class="joy" d="M83 45q5-7 10 0" fill="none" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/><ellipse cx="86" cy="54" rx="5" ry="3.2" fill="#ff7d95" fill-opacity="' + (gold ? .3 : .5) + '"/>' +
    (on(2) ? '<path d="M75 21Q83 48 74 81" fill="none" stroke="#2f9e6e" stroke-width="9" stroke-linecap="round"/><path d="M75 21Q83 48 74 81" fill="none" stroke="#a5f3d1" stroke-width="9" stroke-dasharray="4 8" stroke-dashoffset="-5"/><path d="M73 72l-9 17h10l5-14Z" fill="#2f9e6e"/>' : '') +
    (i === 1 || i === 2 ? '<g transform="translate(88 21) rotate(14)"><path d="M0 0-13-8.500v17ZM0 0 13-8.500v17Z" fill="#4a90e2"/><circle r="4" fill="#2f6fc0"/></g>' : '') +
    (i === 3 || i === 4 ? '<g transform="translate(86 18) rotate(12)"><path d="M-12 1Q-12-17 0-17T12 1Z" fill="#f2cf7e"/><path d="M-12.5-1h25v-5h-25Z" fill="#4a90e2"/><ellipse cy="2" rx="23" ry="5" fill="#e6b95a"/></g>' : '') +
    (on(5) ? '<g transform="translate(86 17) rotate(12)"><path d="M-14 4-17-14-7-6 0-19 7-6 17-14 14 4Z" fill="#ffc53d" stroke="#e79a10" stroke-width="1.5" stroke-linejoin="round"/><circle cx="0" cy="-1.5" r="2.6" fill="#4a90e2"/><circle cx="-9" cy="-.5" r="1.7" fill="#ff7d95"/><circle cx="9" cy="-.5" r="1.7" fill="#ff7d95"/></g>' : '') +
    (on(4) ? '<path d="M72 40l12 1" stroke="#26262b" stroke-width="2.6"/><path d="M80 37h19q2 0 1.5 3-1.5 9-9.5 9T81.5 40Q80 37 80 37Z" fill="#26262b"/><path d="M85 40l4 5" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>' : '') + '</svg>';
}
