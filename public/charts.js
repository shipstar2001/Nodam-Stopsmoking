// 그래프 계산과 그리기. 화면 밖에서도 점검할 수 있게 값만 받아 글자(HTML)로 돌려줘요.
const DAY = 864e5;
const pc = v => (Math.max(0, Math.min(1, v)) * 100).toFixed(2) + '%';
const comma = n => Math.round(n).toLocaleString('ko-KR');

// 눈금의 끝값: 읽기 쉬운 수 가운데 최댓값보다 작지 않은 가장 작은 수
export function niceMax(v, min = 1) {
  const m = Math.max(v, min), p = 10 ** Math.floor(Math.log10(m));
  return [1, 2, 3, 4, 5, 6, 8, 10].map(k => k * p).find(x => x >= m - 1e-9);
}
export const wonShort = n => n >= 1e8 ? +(n / 1e8).toFixed(1) + '억' : n >= 1e4 ? +(n / 1e4).toFixed(1) + '만' : comma(n);

/* 돈: 지금까지는 실선, 앞으로는 점선. 지난 도전이 있으면 pts로 꺾은선을 그려요(도전 사이는 평평해요). */
export function moneyModel({ start, now, end, saved, money, pts = [[start, 0], [now, saved]] }) {
  const span = Math.max(1, end - start), cut = Math.min(1, Math.max(0, (now - start) / span)), max = niceMax(money, 100);
  const was = t => { const i = pts.findIndex(p => p[0] >= t); if (i < 1) return i < 0 ? saved : pts[0][1]; const [a, v] = pts[i - 1], [b, w] = pts[i]; return b > a ? v + (w - v) * (t - a) / (b - a) : w; };
  // 가로 위치(0~1)에서의 날짜와 금액
  const at = x => { const f = Math.max(0, Math.min(1, x)), t = start + f * span; return { t, won: f <= cut ? (cut ? was(Math.min(t, now)) : 0) : saved + (money - saved) * (f - cut) / (1 - cut), past: f <= cut }; };
  return { max, cut, y: v => 1 - v / max, at, ys: 1 - saved / max, ye: 1 - money / max, line: pts.map(([t, v]) => [Math.min(1, Math.max(0, (t - start) / span)), 1 - v / max]) };
}
export function moneyChart(o, names) {
  const m = moneyModel(o), X = v => (v * 100).toFixed(2), Y = v => (v * 100).toFixed(2), future = m.cut < .995;
  const past = 'M' + m.line.map(([x, y]) => X(x) + ' ' + Y(y)).join('L'), dot = (x, y, cls) => '<i class="mk' + cls + '" style="left:' + pc(x) + ';top:' + pc(y) + '"></i>';
  return '<div class="plot">' + [1, .5].map(k => '<span class="gline" style="top:' + pc(1 - k) + '"><em>' + wonShort(m.max * k) + '</em></span>').join('') + '<span class="gline base"></span>' +
    '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="ar" d="' + past + 'V100Z"/>' + (future ? '<path class="fu" d="M' + X(m.cut) + ' ' + Y(m.ys) + 'L100 ' + Y(m.ye) + '"/>' : '') + '<path class="ln" d="' + past + '"/></svg>' +
    dot(m.cut, m.ys, '') + (future ? dot(1, m.ye, ' end') : '') + '<i class="hair" hidden></i></div>' +
    '<div class="xax"><span>' + names[0] + '</span>' + (future && m.cut > .2 && m.cut < .75 ? '<span class="mid" style="left:' + pc(m.cut) + '">오늘</span>' : '') + '<span>' + names[1] + '</span></div>';
}

/* 날짜별 참음·피움. n칸, 한 칸은 step일. 마지막 칸이 오늘을 포함해요. */
export function cravBins(list, now, n, step) {
  const d = new Date(now); d.setHours(0, 0, 0, 0);
  const day0 = t => { const x = new Date(t); x.setHours(0, 0, 0, 0); return Math.round((d - x) / DAY); };
  const bins = Array.from({ length: n }, (_, i) => { const back = (n - 1 - i) * step, to = new Date(d), from = new Date(d); to.setDate(to.getDate() - back); from.setDate(from.getDate() - back - step + 1); return { from: from.getTime(), to: to.getTime(), ok: 0, bad: 0 }; });
  for (const x of list) { const g = day0(x.at); if (g < 0) continue; const i = n - 1 - Math.floor(g / step); if (i >= 0) bins[i][x.outcome === 'smoked' ? 'bad' : 'ok']++; }
  return bins;
}
// 세로 막대. items: { label, ok, bad, tip }. hot을 주면 그 칸만 진하게 칠하고 값을 적어요
export function columns(items, { act = '', sel = -1, hot = null } = {}) {
  const top = Math.max(...items.map(x => x.ok + (x.bad || 0))), max = hot ? Math.max(1, top) : niceMax(top, 3);
  const seg = (v, cls) => v ? '<i class="' + cls + '" style="height:' + pc(v / max) + '"></i>' : '';
  return '<div class="cols' + (hot ? ' peak' : '') + '" style="--n:' + items.length + '">' + (hot ? '' : '<span class="gline"><em>' + max + '번</em></span>') +
    items.map((x, i) => { const v = x.ok + (x.bad || 0), T = act ? 'button' : 'div'; return '<' + T + ' class="col' + (i === sel ? ' sel' : '') + (hot && hot.includes(i) ? ' top' : '') + '"' + (act ? ' data-act="' + act + '" data-i="' + i + '" aria-label="' + x.tip + '"' : ' title="' + x.tip + '"') + '><span class="cb">' + (hot && hot.includes(i) ? '<b>' + v + '</b>' : '') + seg(x.bad || 0, 'bad') + seg(x.ok, 'ok') + (v ? '' : '<i class="no"></i>') + '</span></' + T + '>'; }).join('') + '</div>' +
    '<div class="colx' + (hot ? '' : ' ends') + '" style="--n:' + items.length + '">' + items.map(x => '<span>' + (x.label || '') + '</span>').join('') + '</div>';
}
// 두 주를 요일마다 나란히. a는 지난주(없으면 null), b는 이번 주
export function pairs(items) {
  const max = niceMax(Math.max(...items.map(x => Math.max(x.a || 0, x.b))), 3), bar = (v, c) => '<i class="' + (v ? c : 'no') + '"' + (v ? ' style="height:' + pc(v / max) + '"' : '') + '></i>';
  return '<div class="cols duo2" style="--n:' + items.length + '"><span class="gline"><em>' + max + '번</em></span>' + items.map(x => '<div class="col" title="' + x.tip + '" role="img" aria-label="' + x.tip + '"><span class="cb">' + (x.a === null ? '' : bar(x.a, 'pv')) + bar(x.b, 'ok') + '</span></div>').join('') + '</div>' +
    '<div class="colx" style="--n:' + items.length + '">' + items.map(x => '<span>' + x.label + '</span>').join('') + '</div>';
}
// 가로 막대 하나. parts: [[값, 클래스]], max가 전체 길이
export const hbar = (parts, max) => '<div class="hbar">' + parts.map(([v, c]) => v > 0 ? '<i class="' + c + '" style="width:' + pc(v / max) + '"></i>' : '').join('') + '</div>';

// 기록이 가장 많은 칸들. 동점이면 모두
export const peaksOf = a => { const m = Math.max(...a); return m > 0 ? a.flatMap((v, i) => v === m ? [i] : []) : []; };
export function whenCounts(list) {
  const hour = Array(6).fill(0), week = Array(7).fill(0);
  for (const x of list) { const d = new Date(x.at); hour[Math.floor(d.getHours() / 4)]++; week[d.getDay()]++; }
  return { hour, week };
}

/* 퀘스트 여정: 1일·3일·2주·한 달·100일·1년 표시 사이에서 지금 날짜의 가로 위치(0~1) */
export function journeyPos(days, marks) {
  const n = marks.length, c = i => (i + .5) / n; if (days <= 0) return 0;
  let a = 0, pa = 0;
  for (let i = 0; i < n; i++) { if (days <= marks[i]) return pa + (c(i) - pa) * (days - a) / (marks[i] - a); a = marks[i]; pa = c(i); }
  return Math.min(1, c(n - 1) + .5 / n);
}

/* 대회 */
// 순위표를 줄여서: 앞의 세 명과 내 앞뒤 한 명씩. null은 건너뛴 자리
export function nearList(list, meIdx, all) {
  if (all || list.length <= 7 || meIdx < 0) return list.map((_, i) => i);
  const keep = [...new Set([0, 1, 2, meIdx - 1, meIdx, meIdx + 1])].filter(i => i >= 0 && i < list.length).sort((a, b) => a - b), out = [];
  keep.forEach((i, k) => { if (k && i - keep[k - 1] === 2) out.push(i - 1); else if (k && i - keep[k - 1] > 2) out.push(null); out.push(i); });
  return out;
}
export function gapText(list, meIdx) {
  const me = list[meIdx]; if (!me) return '';
  const tie = list.filter(x => x.rank === me.rank).length > 1;
  if (me.rank === 1) return tie ? '공동 1위예요' : '맨 앞에 있어요';
  let p = null; for (let i = meIdx - 1; i >= 0; i--) if (list[i].rank < me.rank) { p = list[i]; break; }
  if (!p) return '';
  return p.n > me.n ? '바로 앞사람과 ' + (p.n - me.n) + '일 차이' : '바로 앞사람과 별 ' + (p.stars - me.stars) + '개 차이';
}
// 14일 칸의 상태. 다시 시작한 사람은 뒤에서 n개만 순위에 들어가요.
export function lanes(days, day, n) {
  let keep = n; const out = days.map(() => '');
  for (let i = days.length - 1; i >= 0; i--) out[i] = days[i] ? (keep-- > 0 ? 'on' : 'old') : i + 1 < day ? 'miss' : '';
  return out;
}
