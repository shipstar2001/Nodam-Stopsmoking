// 담배 부러뜨리기: 처음 시작할 때 한 번, 그리고 "지금 피우고 싶어요"를 누르면 3분 호흡 앞에 나와요.
// 연기와 불씨가 없는 새 담배를 그려요. 진짜 담배처럼 보이면 피우고 싶은 마음이 커질 수 있어서 앱 아이콘과 같은 단순한 그림으로 둬요.

// 부러뜨린 직후 1초 동안 보여 줄 말. 한 줄에 들어가게 14자까지 써요
export const SNAPPED = {
  hot: ['거봐, 별것도 아니네.', '속이 다 시원하네.', '잘했어. 줍지 마.', '그래, 이렇게 해야지.'],
  mid: ['속이 다 시원하죠?', '하나도 안 아깝네요.', '잘했어요. 줍지 마요.', '이건 이제 못 피워요.'],
  mild: ['잘했어요. 진짜로요.', '시원하게 부러졌네요.', '이제 같이 숨 쉬어요.', '안 피우길 잘했어요.']
};

const W = 304, H = 34, X0 = 28, Y0 = 112, FILTER = 30; // 그림(360×300) 안의 담배 길이, 굵기, 왼쪽 위 자리, 필터가 차지하는 %
export const LIMIT = 84; // 이만큼(px) 밀면 부러져요. 금이 가 있으면 더 짧아져요
const PULL = .8; // 손가락보다 조금 덜 휘어서 버티는 느낌을 줘요
export const CRACK = .34; // 한 번 누르거나 덜 밀 때마다 가는 금. 세 번이면 부러져요
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, f1 = n => n.toFixed(1);
export const limitOf = crack => LIMIT * (1 - clamp(crack, 0, 1) * .45);

// 휘어진 담배의 가운데 선. b: 누르는 곳(0~1), sag: 눌린 깊이, k: 금이 간 정도(0~1, 클수록 꺾여 보여요)
export function bend(b, sag, k) {
  const a = Math.abs(sag), A = [X0 + a * .13, Y0 - sag * .2], E = [X0 + W - a * .13, Y0 - sag * .2], G = [X0 + W * b, Y0 + sag * .8];
  const C = [0, 1].map(i => (G[i] - (1 - b) ** 2 * A[i] - b * b * E[i]) / (2 * b * (1 - b)));
  // 누르는 곳에서 둘로 나누고, 금이 갈수록 곧은 선 두 개에 가까워져요
  const p = [0, 1].map(i => lerp(lerp(A[i], C[i], b), (A[i] + G[i]) / 2, k)), q = [0, 1].map(i => lerp(lerp(C[i], E[i], b), (G[i] + E[i]) / 2, k)), at = v => f1(v[0]) + ' ' + f1(v[1]);
  const deg = (m, n) => Math.atan2(n[1] - m[1], n[0] - m[0]) * 180 / Math.PI;
  return { d: 'M' + at(A) + 'Q' + at(p) + ' ' + at(G) + 'Q' + at(q) + ' ' + at(E), G, left: deg(A, G), right: deg(G, E) };
}
// 부러진 반쪽. 뜯긴 자리가 (0,0)이고 s가 -1이면 왼쪽(필터가 있는 쪽), 1이면 오른쪽이에요
const half = (s, len) => {
  const h = H / 2, z = [[0, -h], [5, -h * .5], [-3, -h * .1], [6, h * .35], [0, h]].map(p => [p[0] * s, p[1]]), end = s * len, r = 3 * s;
  const paper = 'M' + z.map(p => p.join(' ')).join('L') + `L${end - r} ${h}Q${end} ${h} ${end} ${h - 3}L${end} ${3 - h}Q${end} ${-h} ${end - r} ${-h}Z`, f = W * FILTER / 100;
  return `<path d="M${-2 * s} ${3 - h}L${13 * s} ${-h * .35}L${7 * s} 1L${12 * s} ${h * .5}L${-2 * s} ${h - 3}Z" transform="scale(-1 1)" fill="#a8743f"/><path d="${paper}" fill="#fff"/>` +
    (s < 0 ? `<path d="M${-len + f} ${-h}H${-len + 3}Q${-len} ${-h} ${-len} ${3 - h}V${h - 3}Q${-len} ${h} ${-len + 3} ${h}H${-len + f}Z" fill="#ff9d3b"/>` : `<rect x="${len - 4}" y="${3 - h}" width="4" height="${H - 6}" rx="1.5" fill="#a8743f"/>`) +
    `<path d="M${4 * s} ${h - 5}H${end - 4 * s}" stroke="#0b3d2e" stroke-opacity=".12" stroke-width="7"/>`;
};
const CRUMB = ['#a8743f', '#c98f52', '#ffffff', '#a8743f', '#e9f7ef'];

// 화면에 붙여요. calm(): 움직임을 줄일지, tick(): 금이 갈 때, hit(): 부러질 때. 부러지면 done()을 한 번 불러요
export function snapper(box, { calm, tick, hit, done }) {
  box.innerHTML = `<svg viewBox="0 0 360 300" aria-hidden="true"><g class="sn-cig"><path class="sn-l" stroke="#a8743f" stroke-width="${H - 7}"/><path class="sn-l" stroke="#fff" stroke-width="${H}" pathLength="100" stroke-dasharray="98.6 100"/><path class="sn-l" stroke="#ff9d3b" stroke-width="${H}" pathLength="100" stroke-dasharray="${FILTER} 100"/><path class="sn-l" stroke="#0b3d2e" stroke-opacity=".12" stroke-width="7" transform="translate(0 ${H / 2 - 5})" pathLength="100" stroke-dasharray="98.6 100"/><path class="sn-c" fill="#a8743f"/></g>` +
    `<g class="sn-fly" hidden></g><g class="sn-arr"><path d="M0 0V34M-11 23 0 35 11 23"/></g></svg>`;
  const $ = s => box.querySelector(s), svg = $('svg'), lines = [...box.querySelectorAll('.sn-l')], cig = $('.sn-cig'), fly = $('.sn-fly'), arr = $('.sn-arr'), cut = $('.sn-c');
  let b, dir, sag, v, crack, held, moved, broke, raf = 0, last = 0, t0 = 0, parts = [], pressed = false, used;
  const draw = () => {
    const k = clamp(Math.max(crack, (Math.abs(sag) / (limitOf(crack) * PULL) - .4) * 1.5), 0, 1), m = bend(b, sag, k), h = H / 2;
    lines.forEach(l => l.setAttribute('d', m.d));
    // 금: 바깥쪽(늘어나는 쪽)부터 벌어져요
    const w = k * 9, g = m.G, s = dir; cut.setAttribute('d', k < .05 ? '' : `M${f1(g[0] - w)} ${f1(g[1] + s * (h + .5))}L${f1(g[0] - w * .3)} ${f1(g[1] + s * h * .3)}L${f1(g[0] - 1.5)} ${f1(g[1] - s * h * (k * 1.5 - .7))}L${f1(g[0] + w * .5)} ${f1(g[1] + s * h * .15)}L${f1(g[0] + w)} ${f1(g[1] + s * (h + .5))}Z`);
    arr.setAttribute('transform', `translate(${f1(X0 + W * .56)} ${Y0 + 46})`); return m;
  };
  const step = t => {
    const dt = Math.min(.032, (t - (last || t)) / 1000); last = t; raf = 0;
    if (broke) { if (!flyBy(dt)) return; }
    else if (!held) {
      const rest = dir * crack * 16, idle = !used && !calm(); // 아직 만지지 않았으면 가끔 살짝 휘어서 미는 것임을 보여 줘요
      const goal = idle ? rest + Math.max(0, Math.sin((t - t0) / 420)) ** 3 * 13 : rest;
      v += ((goal - sag) * 420 - v * 15) * dt; sag += v * dt; draw();
      if (!idle && Math.abs(goal - sag) < .2 && Math.abs(v) < 2) { sag = goal; draw(); return; }
    } else return;
    raf = requestAnimationFrame(step);
  };
  const run = () => { if (!raf) { last = 0; raf = requestAnimationFrame(step); } };
  const put = p => p.el.setAttribute('transform', `translate(${f1(p.x)} ${f1(p.y)}) rotate(${f1(p.a)})`);
  function flyBy(dt) {
    t0 += dt; const o = clamp((.95 - t0) / .3, 0, 1);
    for (const p of parts) { p.vy += 1150 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; put(p); }
    fly.style.opacity = o; return o > 0;
  }
  function crash() {
    if (broke) return; if (Math.abs(sag) < 20) sag = dir * 40; const m = draw(), still = calm(); broke = true; held = false;
    const at = (p, el) => ({ ...p, el }), near = (n, r) => n + (Math.random() - .5) * r;
    fly.innerHTML = `<g>${half(-1, W * b)}</g><g>${half(1, W * (1 - b))}</g>` + Array.from({ length: 18 }, (_, i) => { const s = 2.5 + Math.random() * 5; return `<rect x="${f1(-s / 2)}" y="-1.6" width="${f1(s)}" height="3.2" rx="1" fill="${CRUMB[i % 5]}"/>`; }).join('');
    const [x, y] = m.G; parts = [...fly.children].map((el, i) => i === 0 ? at({ x: x - 7, y, a: m.left, vx: -95, vy: -230, va: -150 }, el) : i === 1 ? at({ x: x + 7, y, a: m.right, vx: 95, vy: -250, va: 165 }, el) : at({ x: near(x, 12), y: near(y, 16), a: Math.random() * 360, vx: near(0, 420), vy: -60 - Math.random() * 330, va: near(0, 900) }, el));
    // 움직임을 줄였으면 날아가지 않고, 둘로 갈라진 모습만 보여 줘요
    if (still) parts.forEach((p, i) => { if (i < 2) { p.x += i ? 16 : -16; p.a *= .7; } else { p.x = near(x, 90); p.y = y + 34 + Math.random() * 16; } });
    parts.forEach(put); cig.style.display = arr.style.display = 'none'; fly.removeAttribute('hidden'); fly.style.opacity = 1; t0 = 0; box.classList.add('broke'); hit(); if (!still) run(); done();
  }
  const more = () => { crack += CRACK; tick(); if (crack >= 1) crash(); };
  const px = e => { const r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) * 360 / r.width, y: e.clientY }; };
  let from = null;
  box.onpointerdown = e => {
    if (broke || from || e.button > 0) return; pressed = used = true; arr.classList.add('off'); const p = px(e); from = { id: e.pointerId, y: p.y, t: Date.now(), s: sag }; moved = 0; held = true;
    if (!crack) b = clamp((p.x - X0) / W, .42, .7); // 처음 잡은 곳이 부러질 자리예요. 필터는 부러지지 않아요
    try { box.setPointerCapture(e.pointerId); } catch { /* 손가락을 이미 뗐어요 */ }
  };
  box.onpointermove = e => {
    if (!from || e.pointerId !== from.id || broke) return; const dy = e.clientY - from.y; moved = Math.max(moved, Math.abs(dy)); if (moved < 4) return;
    if (!crack && Math.abs(dy) > 3) dir = Math.sign(dy); const far = dy * dir;
    sag = dir * crack * 16 + dir * Math.max(-6, far) * PULL; v = 0; draw(); if (far >= limitOf(crack)) crash();
  };
  const up = (e, off) => {
    if (!from || e.pointerId !== from.id) return; const tap = moved < 8 && !off, enough = Math.abs(sag) > limitOf(crack) * PULL * .5; from = null; held = false; if (broke) return;
    if (tap) v = dir * 330; if (tap || enough && !off) more(); if (!broke) { if (calm()) { sag = dir * crack * 16; v = 0; draw(); } else run(); }
  };
  box.onpointerup = e => up(e); box.onpointercancel = e => up(e, true);
  // 키보드나 화면 읽기로 누르면 바로 부러져요
  box.onclick = () => { if (!pressed) { used = true; crash(); } pressed = false; };
  box.oncontextmenu = e => e.preventDefault();
  return {
    get broke() { return broke; },
    start() { cancelAnimationFrame(raf); raf = 0; b = .56; dir = 1; sag = v = crack = moved = 0; held = broke = used = pressed = false; from = null; parts = []; t0 = performance.now(); fly.setAttribute('hidden', ''); fly.innerHTML = ''; cig.style.display = arr.style.display = ''; arr.classList.remove('off'); box.classList.remove('broke'); draw(); if (!calm()) run(); },
    stop() { cancelAnimationFrame(raf); raf = 0; from = null; held = false; broke = true; }
  };
}
