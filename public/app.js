import { STAGES, CATS, SOURCES, LIFE_NOTE, stageState, MIN, HOUR, DAY, YEAR, won } from './stages.js';
import { BUYS, BANDS, BUY_NOTE, FOODS, canBuy, buyLabel, lastFood, nextTarget } from './buys.js';
import { cheerPool, pickCheer, CHEER_CATS, TONES } from './cheers.js';
import { STEPS, RATIOS, blankLadder, defaultPrice, ladderState, potOf, stepName, nextReward } from './ladder.js';

const APP_VERSION = '1.3.0';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const num = n => Math.floor(n).toLocaleString('ko-KR');
const toLocalInput = ms => { const d = new Date(ms); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const toDateInput = ms => { const d = new Date(ms); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const fromDateInput = s => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2], 23, 59).getTime(); };
const fmtShort = ms => { const d = new Date(ms); return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const fmtDate = ms => { const d = new Date(ms); return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; };
const fmtMD = ms => { const d = new Date(ms); return (d.getMonth() + 1) + '/' + d.getDate(); };
const dayKey = ms => toDateInput(ms);
const seedOf = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);

const TRIG = [['meal', '식사 후'], ['coffee', '커피'], ['alcohol', '술자리'], ['stress', '스트레스'], ['morning', '아침'], ['bored', '심심함'], ['people', '흡연자 옆'], ['other', '기타']];
const TN = Object.fromEntries(TRIG);
const DEF_PLANS = { meal: '바로 일어나서 양치', coffee: '실내에서 마시기', alcohol: '흡연자 따라 나가지 않기', stress: '3분 숨쉬기', morning: '물 한 컵, 바로 씻기', bored: '10분 걷기', people: '"끊었어요" 말하고 자리 옮기기' };
const SUG = ['숨차지 않게 뛰기', '한 달 십만 원 아끼기', '담배 냄새 없애기', '소중한 사람과 오래 건강하게'];
const TODO = [['clinic', '금연클리닉·병원 예약 (약 + 상담)'], ['quitday', '한 번에 0개비로 끊기'], ['toss', '담배·라이터 버리기'], ['pledge', '서약금 맡기기'], ['tell', '주변에 알리기'], ['doctor', '불편한 곳 진료 받기']];
const LK = 'quit-plan-v1', TK = 'quit-plan-tab', IK = 'quit-install-hidden';

const blank = () => ({ v: 1, quitAt: null, perDay: 10, price: 4500, perPack: 20, best: 0, resets: 0, reasons: [], note: '', reward: { name: '', price: 0, base: 0, celebrated: '' }, rewardsDone: [], pledge: { amount: 0, holder: '', until: 0, broken: false }, plans: { ...DEF_PLANS }, todo: {}, seen: 0, ladder: null, checkins: [], attempts: [], badgesSeen: null, notify: { on: false, milestones: true, dailyHour: 23, cheersOn: true, risk: true, reward: true, nudge: true, vows: true, tone: 'mix', cheers: 3 } });
const norm = d => {
  const b = blank(), o = Object.assign(b, d || {});
  o.reward = Object.assign(blank().reward, o.reward || {});
  o.pledge = Object.assign(blank().pledge, o.pledge || {});
  o.plans = Object.assign({ ...DEF_PLANS }, o.plans || {});
  o.notify = Object.assign(blank().notify, o.notify || {});
  o.todo = o.todo || {};
  o.note = typeof o.note === 'string' ? o.note.slice(0, 120) : '';
  o.rewardsDone = Array.isArray(o.rewardsDone) ? o.rewardsDone.slice(-50) : [];
  o.reasons = Array.isArray(o.reasons) ? o.reasons.map(String).slice(0, 10) : [];
  o.checkins = Array.isArray(o.checkins) ? o.checkins.filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k)).slice(-1000) : [];
  o.attempts = Array.isArray(o.attempts) ? o.attempts.filter(a => a && +a.start && +a.end).slice(-50) : [];
  if (!Array.isArray(o.badgesSeen)) o.badgesSeen = null;
  if (d && d.notify && d.notify.cheersOn === undefined) o.notify.cheersOn = d.notify.dailyHour !== -1;
  // 예전의 보상 하나는 가격이 가장 가까운 사다리 단계로 옮겨요
  if (!o.ladder || !o.ladder.items) {
    const ds = (o.perDay || 0) * (o.price || 0) / (o.perPack || 20);
    o.ladder = blankLadder(ds, 0.5);
    if (o.reward && o.reward.price > 0) {
      const st = STEPS.slice().sort((a, b) => Math.abs(o.ladder.items[a.id].price - o.reward.price) - Math.abs(o.ladder.items[b.id].price - o.reward.price))[0];
      o.ladder.items[st.id] = { name: o.reward.name || '', price: o.reward.price };
    }
  }
  return o;
};

let S = null, C = [], tab = 'home', cat = 'all';
const ls = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { } }
};
tab = ls.get(TK) || 'home';

const el = () => S && S.quitAt ? Date.now() - S.quitAt : 0;
const perCig = () => (S.price || 0) / (S.perPack || 20);
const unsmoked = () => Math.max(0, Math.floor(el() / DAY * (S.perDay || 0)));
const saved = () => unsmoked() * perCig();
const daily = () => (S.perDay || 0) * perCig();
const parts = ms => { ms = Math.abs(ms); return { d: Math.floor(ms / DAY), h: Math.floor(ms % DAY / HOUR), m: Math.floor(ms % HOUR / MIN), s: Math.floor(ms % MIN / 1000) }; };
const left = ms => ms >= 2 * YEAR ? Math.round(ms / YEAR) + '년' : ms >= 60 * DAY ? Math.round(ms / (30 * DAY)) + '개월' : ms >= DAY ? Math.ceil(ms / DAY) + '일' : ms >= HOUR ? Math.floor(ms / HOUR) + '시간 ' + Math.floor(ms % HOUR / MIN) + '분' : Math.max(1, Math.ceil(ms / MIN)) + '분';
const busy = sel => { const a = document.activeElement; return a && a.matches('input,select,textarea') && a.closest(sel); };

let toastT = null;
function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 2800); }

/* ---------- 저장 ---------- */
let saveT = null;
function doSave() { ls.set(LK, JSON.stringify({ S, C })); }
function save(now) { clearTimeout(saveT); if (now) doSave(); else saveT = setTimeout(doSave, 400); }
window.addEventListener('pagehide', doSave);
function addCraving(o) {
  const rec = { id: 'l' + Date.now(), at: Date.now(), trigger: o.trigger || 'other', level: 3, outcome: o.outcome };
  C.unshift(rec); C = C.slice(0, 2000); save(true); renderLog(); renderStats(); renderRings(); renderCrav(); syncPushSoon();
}
function delCraving(id) { C = C.filter(x => x.id !== id); save(true); renderLog(); renderStats(); renderRings(); renderCrav(); syncPushSoon(); }

/* ---------- 보상 사다리 ---------- */
function lad() {
  if (!S.ladder || !S.ladder.items) S.ladder = blankLadder(daily(), 0.5);
  const L = S.ladder;
  L.claimed = L.claimed || {}; L.celebrated = L.celebrated || {};
  for (const s of STEPS) if (!L.items[s.id]) L.items[s.id] = { name: '', price: defaultPrice(s, daily(), L.ratio || 0.5) };
  return L;
}
const ladSt = () => ladderState(lad(), Math.max(0, el()), saved(), daily());
const pot = () => potOf(lad(), saved());
let ceStep = null;
function checkReward() {
  if (!S || !S.quitAt) return;
  const L = lad(), r = ladSt().find(x => x.ready && !L.celebrated[x.id]);
  if (!r) return;
  L.celebrated[r.id] = 1; save(true); ceStep = r.id;
  $('#ceT').textContent = r.name ? r.label + ' 보상 · ' + r.name : r.label + ' 보상 받을 때예요';
  $('#ceText').textContent = '보상 통장에서 ' + won(r.price) + '을 꺼내 쓸 때예요.' + (r.name ? '' : ' 무엇을 살지는 다짐 탭에서 적어요.');
  openOv('#celebrate');
}
function claimStep(id) {
  const L = lad(), st = ladSt().find(x => x.id === id);
  if (!st || !st.ready) return;
  L.claimed[id] = Date.now();
  S.rewardsDone.push({ name: st.label + ' · ' + stepName(st), price: st.price, at: Date.now() });
  save(true);
  if (!$('#celebrate').hidden) closeOv('#celebrate');
  renderAll(); toast(stepName(st) + ', 축하해요!'); setTimeout(checkBadges, 3000); syncPush();
}

/* ---------- 홈 ---------- */
function renderClock() {
  const e = el(), p = parts(e);
  $('#lbl').textContent = e < 0 ? '시작까지' : '비흡연자 ' + (p.d + 1) + '일째';
  $('#big').textContent = p.d ? p.d + '일 ' + p.h + '시간' : p.h + '시간 ' + p.m + '분';
  $('#secs').textContent = p.d ? p.m + '분 ' + pad(p.s) + '초' : pad(p.s) + '초';
}
function renderStats() {
  if (!S) return;
  const ok = C.filter(x => x.outcome === 'resisted').length;
  $('#stats').innerHTML = [[num(unsmoked()), '개비 안 피움'], [won(saved()), '아낌'], [ok + '번', '참음']].map(x => '<div><b>' + esc(x[0]) + '</b><span>' + x[1] + '</span></div>').join('');
}
/* 오늘의 응원: 내 기록으로 만든 문구를 넘겨 가며 봐요(알림과 같은 생성기) */
let cheerCur = '', cheerList = [];
function cheerCtx() {
  const P = S.pledge, tt = topTrigger();
  return {
    e: el(), perDay: S.perDay, price: S.price, perPack: S.perPack, tone: S.notify.tone, now: Date.now(),
    resisted: C.filter(x => x.outcome === 'resisted').length, logged: C.length,
    cravDrop: (cd => cd.pct > 0 ? cd : null)(cravDrop()), checkStreak: checkStreak(),
    vows: {
      reasons: S.reasons, note: S.note,
      reward: nextReward(lad()),
      pledge: P.amount > 0 && P.holder ? { amount: P.amount, until: P.until, broken: P.broken } : null,
      riskPlan: tt && S.plans[tt] ? S.plans[tt] : ''
    }
  };
}
const buildCheers = () => cheerPool(cheerCtx());
let cheerSeen = [], cheerCat = '';
// 무작위로: 최근에 본 15개와 방금 분류는 피해서
function cheerRandom() {
  const c = pickCheer(cheerList, cheerSeen, cheerCat);
  if (!c) return;
  cheerCur = c.id; cheerCat = c.cat; cheerSeen = [...cheerSeen, c.id].slice(-15);
}
function renderCheer() {
  if (!S) return;
  cheerList = buildCheers();
  if (!cheerList.some(c => c.id === cheerCur)) cheerRandom();
  const c = cheerList.find(x => x.id === cheerCur), card = $('#vowCard');
  card.hidden = !c; if (!c) return;
  const hint = '';
  card.innerHTML = '<div class="cheer-top"><span class="lbl">오늘의 응원 · ' + esc(CHEER_CATS[c.cat]) + '</span></div><q>' + esc(c.text) + '</q>' + hint + '<div class="cheer-act"><button class="btn small" data-act="cheerNext">다른 말</button><button class="btn small quiet" data-act="cheerAll">모아 보기 ' + cheerList.length + '</button></div>';
}
function cheerNext() { cheerRandom(); renderCheer(); }
let cheerTab = 'all';
async function readInbox() {
  try { const c = await caches.open('inbox-v1'); const r = await c.match('/__inbox'); return r ? await r.json() : []; } catch (e) { return []; }
}
async function renderCheerSheet() {
  const list = buildCheers();
  $('#chSeg').innerHTML = [['all', '응원 문구 ' + list.length], ['inbox', '받은 알림']].map(t => '<button role="tab" data-act="chTab" data-t="' + t[0] + '" aria-selected="' + (cheerTab === t[0]) + '">' + esc(t[1]) + '</button>').join('');
  $('#chTone').hidden = cheerTab !== 'all';
  $('#chTone').innerHTML = '<span class="ch-tone-l">말투</span>' + Object.entries(TONES).map(([k, v]) => '<button class="chip" data-act="tone" data-v="' + k + '" aria-pressed="' + ((S.notify.tone || 'mix') === k) + '">' + esc(v) + '</button>').join('');
  if (cheerTab === 'all') {
    $('#chBody').innerHTML = Object.entries(CHEER_CATS).map(([k, name]) => {
      const items = list.filter(c => c.cat === k); if (!items.length) return '';
      return '<h3 class="ch-h">' + esc(name) + ' <small>' + items.length + '</small></h3><ul class="ch-list">' + items.map(c => '<li>' + esc(c.text) + '</li>').join('') + '</ul>';
    }).join('');
  } else {
    const box = await readInbox();
    $('#chBody').innerHTML = box.length ? '<ul class="ch-list inbox">' + box.map(x => '<li><span class="ib-t">' + esc(fmtShort(x.at)) + ' · ' + esc(x.title) + '</span>' + esc(x.body) + '</li>').join('') + '</ul>' : '<p class="cap">아직 받은 알림이 없어요.</p>';
  }
}
function renderStrip() {
  const e = el(), days = Math.max(0, e) / DAY, goals = [14, 30, 90, 180, 365], goal = goals.find(g => days < g) || 365;
  const cols = { 14: 7, 30: 10, 90: 15, 180: 20, 365: 25 }[goal], st = $('#strip');
  st.className = 'strip' + (goal > 30 ? ' tiny' : ''); st.style.gridTemplateColumns = 'repeat(' + cols + ',minmax(0,1fr))';
  let h = ''; for (let i = 0; i < goal; i++) { const p = e < 0 ? 0 : Math.min(1, Math.max(0, days - i)); h += '<div class="cell ' + (p >= 1 ? 'done' : p > 0 ? 'now' : '') + '" style="--p:' + Math.round(p * 100) + '%">' + (goal <= 30 ? i + 1 : '') + '</div>'; }
  st.innerHTML = h;
  $('#stripT').textContent = goal === 14 ? '첫 2주' : goal + '일 목표';
  $('#stripS').textContent = goal === 14 ? '한 모금도 금지' : Math.ceil(goal - days) + '일 남음';
}
function ring(pct, center, label, sub) {
  const r = 40, c = 2 * Math.PI * r, v = Math.max(0, Math.min(1, pct)) * c;
  return '<div class="ring"><svg viewBox="0 0 100 100" role="img" aria-label="' + esc(label + ' ' + center) + '"><circle cx="50" cy="50" r="' + r + '" class="trk"/><circle cx="50" cy="50" r="' + r + '" class="val" style="stroke-dasharray:' + v.toFixed(1) + ' ' + c.toFixed(1) + '"/><text x="50" y="57" text-anchor="middle">' + esc(center) + '</text></svg><b>' + esc(label) + '</b><span>' + esc(sub) + '</span></div>';
}
function renderRings() {
  if (!S) return;
  const e = Math.max(0, el()), d = e / DAY, goal = [14, 30, 90, 180, 365].find(g => d < g) || 365;
  const done = STAGES.filter(s => stageState(s, e) === 'done').length;
  const n = C.length, ok = C.filter(x => x.outcome === 'resisted').length;
  $('#rings').innerHTML =
    ring(d / goal, Math.floor(d) + '일', goal === 14 ? '첫 2주' : goal + '일 목표', Math.floor(d / goal * 100) + '%') +
    ring(done / STAGES.length, done + '', '회복 단계', STAGES.length + '단계 중') +
    ring(n ? ok / n : 0, n ? Math.round(ok / n * 100) + '%' : '–', '참은 비율', n ? ok + '/' + n + '번' : '기록 없음');
}
function renderMoney() {
  if (!S) return;
  const d = Math.max(0, el()) / DAY, ds = daily(), s = saved();
  // 그래프의 빨간 목표선: 다음 보상 단계에 필요한 '아낀 돈 총액'과 그 단계 날짜 중 늦은 쪽
  const nxR = ladSt().find(x => !x.done && x.price > 0), L = lad();
  const R = nxR ? { name: nxR.label + ' 보상 · ' + stepName(nxR), price: nxR.price } : { price: 0 };
  const goal = nxR ? (nxR.price + (saved() * L.ratio - pot())) / L.ratio : 0;
  const goalDay = goal && ds > 0 ? Math.max(goal / ds, nxR.days) : 0;
  // 음식 사다리: 가장 최근에 모은 것 하나(점), 다음 것 하나(점선). 돈이 쌓이면 다음 것으로 바뀌어요.
  const lf = lastFood(s), nf = nextTarget(s);
  const nfDay = nf && ds > 0 ? nf.price / ds : 0;
  // 가로축은 다음 음식 목표에 맞추고, 보상 목표가 가까우면 함께, 멀면 위쪽에 화살표로만 보여 줘요
  let H = Math.max(7, Math.ceil(d * 1.25), nfDay && nfDay < 365 ? Math.ceil(nfDay * 1.3) : 0);
  const goalIn = goal > 0 && goalDay > 0 && goalDay <= H * 1.6;
  if (goalIn) H = Math.max(H, Math.ceil(goalDay * 1.12));
  const W = 320, Ht = 160, l = 6, r = 6, t = 26, b = 22, iw = W - l - r, ih = Ht - t - b;
  const ymax = Math.max(goalIn ? goal * 1.15 : 0, ds * H, nf && nfDay < 365 ? nf.price * 1.2 : 0, 1);
  const X = dd => l + dd / H * iw, Y = m => t + (1 - m / ymax) * ih;
  const nowX = X(d), nowY = Y(s);
  let svg = '<svg class="chart" viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="아낀 돈 그래프">';
  svg += '<line class="axis" x1="' + l + '" y1="' + (t + ih) + '" x2="' + (W - r) + '" y2="' + (t + ih) + '"/>';
  svg += '<path class="area" d="M' + X(0) + ' ' + Y(0) + ' L' + nowX.toFixed(1) + ' ' + nowY.toFixed(1) + ' L' + nowX.toFixed(1) + ' ' + (t + ih) + ' Z"/>';
  svg += '<path class="proj" d="M' + nowX.toFixed(1) + ' ' + nowY.toFixed(1) + ' L' + X(H).toFixed(1) + ' ' + Y(ds * H).toFixed(1) + '"/>';
  svg += '<path class="line" d="M' + X(0) + ' ' + Y(0) + ' L' + nowX.toFixed(1) + ' ' + nowY.toFixed(1) + '"/>';
  if (goal && !goalIn) svg += '<text class="goal-t" x="' + l + '" y="12">' + esc('↑ ' + (R.name || '보상') + ' ' + won(R.price) + (ds > 0 && goalDay > d ? ' · 약 ' + Math.ceil(goalDay - d) + '일 뒤' : '')) + '</text>';
  if (goal && goalIn) {
    const gy = Y(goal).toFixed(1);
    svg += '<line class="goal" x1="' + l + '" y1="' + gy + '" x2="' + (W - r) + '" y2="' + gy + '"/>';
    svg += '<text class="goal-t" x="' + l + '" y="' + (gy - 6) + '">' + esc(R.name + ' ' + won(R.price)) + '</text>';
  }
  if (nf && Y(nf.price) > t - 4) {
    const fy = Y(nf.price), near = goal && Math.abs(Y(goal) - fy) < 16;
    svg += '<line class="food" x1="' + l + '" y1="' + fy.toFixed(1) + '" x2="' + (W - r) + '" y2="' + fy.toFixed(1) + '"/>';
    svg += '<text class="food-t" x="' + (W - r) + '" y="' + (near && fy > Y(goal) ? fy + 14 : fy - 6).toFixed(1) + '" text-anchor="end">다음 · ' + esc(nf.name + ' ' + won(nf.price)) + '</text>';
  }
  if (lf && ds > 0) {
    const ld = Math.min(d, lf.price / ds), lx = X(ld), ly = Y(lf.price);
    svg += '<circle class="food-dot" cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" r="4.5"/>';
    // 선 아래 오른쪽이 비어 있으면 거기에, 바닥에 닿으면 위에
    const below = ly + 18 < t + ih - 2;
    svg += '<text class="food-done" x="' + (lx + (below ? 6 : 8)).toFixed(1) + '" y="' + (below ? ly + 17 : ly - 8).toFixed(1) + '">✓ ' + esc(lf.name) + '</text>';
  }
  svg += '<circle class="now-dot" cx="' + nowX.toFixed(1) + '" cy="' + nowY.toFixed(1) + '" r="6"/>';
  svg += '<text x="' + l + '" y="' + (Ht - 4) + '">시작</text>';
  if (nowX > 60 && nowX < W - 60) svg += '<text x="' + nowX.toFixed(1) + '" y="' + (Ht - 4) + '" text-anchor="middle">오늘</text>';
  svg += '<text x="' + (W - r) + '" y="' + (Ht - 4) + '" text-anchor="end">' + H + '일째</text></svg>';
  const cb = canBuy(s, 3), nb = nf;
  let eqHtml = '<p class="buy-h">지금 이 돈이면</p><div class="eq">' + (cb.length ? cb.map(b => '<span>' + esc(buyLabel(b)) + '</span>').join('') : '<span>첫 간식값을 모으는 중</span>') + '</div>';
  if (nb) eqHtml += '<div class="buy-next"><div class="buy-next-t"><span>다음 목표 · <b>' + esc(nb.name) + '</b></span><span>' + esc(won(nb.price - s)) + ' 더' + (ds > 0 ? ' · 약 ' + Math.ceil((nb.price - s) / ds) + '일' : '') + '</span></div><div class="bar"><i style="width:' + Math.round(Math.min(1, s / nb.price) * 100) + '%"></i></div></div>';
  eqHtml += '<button class="btn small wide-s" data-act="buys">금액별로 살 수 있는 것 보기</button>';
  let goalLine = '';
  if (nxR) goalLine = nxR.ready
    ? '<div class="reward-done"><span><b>' + esc(stepName(nxR)) + '</b> 받을 때예요</span><button class="btn small pri" data-act="claim" data-id="' + nxR.id + '">샀어요</button></div>'
    : '<p class="cap">보상 통장 ' + esc(won(pot())) + ' · ' + esc(nxR.label + ' 보상까지 약 ' + nxR.daysLeft + '일') + '</p>';
  $('#moneyCard').innerHTML = '<h2>아낀 돈<small>하루 ' + esc(won(ds)) + '씩</small></h2><p class="money-big">' + esc(won(s)) + '</p><p class="money-sub">이대로면 1년에 ' + esc(won(ds * 365)) + '</p>' + svg + goalLine + eqHtml;
}
// 새 음식 값이 모이면 알려 주고 다음 목표로 넘어가요
function checkFood() {
  const lf = lastFood(saved()), seen = FOODS.findIndex(b => b.id === S.foodSeen), now = lf ? FOODS.indexOf(lf) : -1;
  if (now === seen) return;
  const first = S.foodSeen === undefined;
  S.foodSeen = lf ? lf.id : ''; save();
  if (!first && now > seen) { const nx = nextTarget(saved()); toast(lf.name + ' 살 돈이 모였어요' + (nx ? ' · 다음 목표: ' + nx.name : '')); }
}
function renderBuys() {
  const s = saved(), ds = daily(), nxR = ladSt().find(x => !x.done && x.price > 0);
  const items = BUYS.map(b => ({ ...b, have: s }));
  if (nxR) items.push({ id: 'mine', name: stepName(nxR), unit: '', price: nxR.price, mine: true, have: pot() });
  items.sort((a, b) => a.price - b.price);
  let h = '<p class="buy-sum"><b>' + esc(won(s)) + '</b> 아낌 · 하루 ' + esc(won(ds)) + '씩</p>';
  let lo = 0;
  for (const band of BANDS) {
    const rows = items.filter(b => b.price > lo && b.price <= band.max); lo = band.max;
    if (!rows.length) continue;
    h += '<h3 class="ch-h">' + esc(band.name) + '</h3><ul class="buy-list">' + rows.map(b => {
      const k = Math.floor(b.have / b.price), ok = k >= 1;
      const st = ok ? (b.mine ? '다 모였어요' : k + b.unit + ' 가능') : ds > 0 ? left((b.price - b.have) / ds * DAY) + ' 뒤' : '';
      const tag = b.mine ? '<em class="src mine">내 보상</em>' : b.src === 'cp' ? '<em class="src">참가격</em>' : '';
      return '<li class="' + (ok ? 'ok' : '') + (b.mine ? ' mine' : '') + '"><span class="bn"><span class="bn-t">' + esc(b.name) + tag + '</span><small>' + esc(won(b.price)) + '</small></span><span class="bs">' + esc(st) + '</span></li>';
    }).join('') + '</ul>';
  }
  h += '<p class="foot-note">' + esc(BUY_NOTE) + ' <a href="https://www.price.go.kr/" target="_blank" rel="noopener">참가격 바로가기</a></p>';
  $('#buyBody').innerHTML = h;
}
function renderCrav() {
  if (!S) return;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const t0 = today.getTime() - 13 * DAY;
  const ok = Array(14).fill(0), bad = Array(14).fill(0);
  for (const x of C) { if (x.at < t0) continue; const i = Math.min(13, Math.floor((x.at - t0) / DAY)); if (x.outcome === 'smoked') bad[i]++; else ok[i]++; }
  const tot = ok.map((v, i) => v + bad[i]), mx = Math.max(...tot, 1);
  const W = 320, Ht = 120, l = 4, r = 4, t = 8, b = 20, iw = W - l - r, ih = Ht - t - b, slot = iw / 14, bw = slot * 0.62;
  let svg = '<svg class="chart" viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="최근 14일 흡연 욕구">';
  for (let i = 0; i < 14; i++) {
    const x = l + i * slot + (slot - bw) / 2;
    if (!tot[i]) { svg += '<rect class="bar-0" x="' + x.toFixed(1) + '" y="' + (t + ih - 3) + '" width="' + bw.toFixed(1) + '" height="3" rx="1.5"/>'; continue; }
    const hb = bad[i] / mx * ih, ho = ok[i] / mx * ih;
    if (ok[i]) svg += '<rect class="bar-ok" x="' + x.toFixed(1) + '" y="' + (t + ih - ho).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + ho.toFixed(1) + '" rx="3"/>';
    if (bad[i]) svg += '<rect class="bar-bad" x="' + x.toFixed(1) + '" y="' + (t + ih - ho - hb).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + hb.toFixed(1) + '" rx="3"/>';
  }
  svg += '<text x="' + l + '" y="' + (Ht - 4) + '">' + fmtMD(t0) + '</text><text x="' + (W / 2) + '" y="' + (Ht - 4) + '" text-anchor="middle">' + fmtMD(t0 + 7 * DAY) + '</text><text x="' + (W - r) + '" y="' + (Ht - 4) + '" text-anchor="end">오늘</text></svg>';
  const last7 = tot.slice(7).reduce((a, v) => a + v, 0), prev7 = tot.slice(0, 7).reduce((a, v) => a + v, 0), ok7 = ok.slice(7).reduce((a, v) => a + v, 0);
  let trend, cls = '';
  const cd = cravDrop();
  if (!C.length) trend = '기록 없음';
  else if (cd.pct > 0) { trend = '첫 주보다 흡연 욕구가 ' + cd.pct + '% 줄었어요'; cls = 'up'; }
  else if (prev7 > 0 && last7 < prev7) { trend = '지난주보다 욕구가 ' + (prev7 - last7) + '번 줄었어요'; cls = 'up'; }
  else if (prev7 > 0 && last7 > prev7) trend = '지난주보다 ' + (last7 - prev7) + '번 늘었어요';
  else if (last7) { trend = '이번 주 ' + ok7 + '번 참았어요'; cls = ok7 ? 'up' : ''; }
  else trend = '이번 주는 욕구 기록이 없어요';
  $('#cravCard').innerHTML = '<h2>흡연 욕구<small>최근 14일</small></h2><p class="trend ' + cls + '">' + esc(trend) + '</p>' + svg + '<div class="legend"><span><i style="background:var(--g)"></i>참음</span><span><i style="background:var(--c)"></i>피움</span></div>';
}
const nextStage = e => STAGES.find(s => s.at > e);
function renderTiles() {
  const t = [], P = S.pledge, st = pledgeState(), e = el();
  if (!STEPS.some(x => lad().items[x.id].name)) t.push('<button class="tile" data-act="tab" data-t="plan"><b>보상 사다리 채우기</b><span>›</span></button>');
  if (st === 'active') t.push('<button class="tile" data-act="tab" data-t="plan"><b>서약 중 · ' + esc(won(P.amount)) + '</b><span>' + esc(left(P.until - Date.now())) + ' 남음</span></button>');
  else if (st === 'none') t.push('<button class="tile" data-act="tab" data-t="plan"><b>서약금 걸기</b><span>›</span></button>');
  const nx = nextStage(e);
  if (nx) t.push('<button class="tile" data-act="tab" data-t="body"><b>다음 회복: ' + esc(nx.title) + '</b><span>' + esc(left(nx.at - e)) + '</span></button>');
  $('#tiles').innerHTML = t.join('');
  $('#tiles').hidden = !t.length;
}

/* ---------- 회복 ---------- */
const SEG = [['all', '전체'], ['body', '몸'], ['withdrawal', '금단'], ['mind', '마음'], ['risk', '질병 위험']];
function stageProgress(s, e) {
  if (s.end && e >= s.at && e < s.end) return (e - s.at) / (s.end - s.at);
  const i = STAGES.indexOf(s), prev = i > 0 ? Math.max(...STAGES.slice(0, i).filter(x => x.at < s.at).map(x => x.at), 0) : 0;
  return Math.min(1, Math.max(0, (e - prev) / (s.at - prev)));
}
function stageStatusText(s, e) {
  const st = stageState(s, e);
  if (st === 'done') return '달성';
  if (st === 'now') return '진행 중';
  return left(s.at - e) + ' 남음';
}
function renderBody() {
  if (!S) return;
  const e = el();
  const done = STAGES.filter(s => stageState(s, e) === 'done').length;
  const nx = nextStage(e), cur = STAGES.filter(s => stageState(s, e) === 'now').pop() || STAGES.filter(s => s.at <= e).pop();
  let h = '<p class="lbl">' + (e < 0 ? '시작 전' : '지금 몸은') + '</p><p class="nt">' + esc(cur ? cur.title : '금연을 시작하면 바로 회복이 시작돼요') + '</p>';
  if (nx) h += '<div class="nx"><span>다음 · <b>' + esc(nx.label) + '</b> ' + esc(nx.title) + '</span><span>' + esc(left(nx.at - e)) + '</span></div><div class="bar"><i style="width:' + Math.round(Math.max(0, stageProgress(nx, e)) * 100) + '%"></i></div>';
  h += '<p class="done-n">' + STAGES.length + '단계 중 ' + done + '단계 달성</p>';
  $('#nowCard').innerHTML = h;
  $('#catSeg').innerHTML = SEG.map(c => '<button role="tab" data-act="cat" data-c="' + c[0] + '" aria-selected="' + (cat === c[0]) + '">' + c[1] + '</button>').join('');
  const list = STAGES.filter(s => cat === 'all' || s.cat === cat || (cat === 'withdrawal' && s.cat === 'key'));
  $('#stages').innerHTML = list.map(s => {
    const st = stageState(s, e);
    const bar = st === 'now' ? '<div class="bar"><i style="width:' + Math.round(stageProgress(s, e) * 100) + '%"></i></div>' : '';
    return '<li class="' + st + '" data-act="stage" data-id="' + s.id + '" role="button" tabindex="0"><span class="dot"></span><span><span class="when">' + esc(s.label) + '</span><p class="tt">' + esc(s.title) + '</p>' + bar + '</span><span class="st">' + esc(stageStatusText(s, e)) + '</span></li>';
  }).join('');
  $('#lifeNote').innerHTML = esc(LIFE_NOTE.text) + ' (' + LIFE_NOTE.src.map(k => '<a href="' + SOURCES[k].url + '" target="_blank" rel="noopener">' + SOURCES[k].name + '</a>').join(', ') + ')';
}
function openStage(id) {
  const s = STAGES.find(x => x.id === id); if (!s) return;
  const e = el(), st = stageState(s, e);
  $('#stCat').className = 'tag ' + s.cat; $('#stCat').textContent = CATS[s.cat];
  $('#stWhen').textContent = '금연 ' + s.label + (s.end ? '' : ' 뒤');
  $('#stT').textContent = s.title;
  const reach = S.quitAt + (st === 'now' ? s.end : s.at);
  const p = st === 'done' ? 1 : stageProgress(s, e);
  $('#stStatus').innerHTML = '<div class="bar"><i style="width:' + Math.round(p * 100) + '%"></i></div><p>' + (st === 'done' ? fmtDate(S.quitAt + (s.end || s.at)) + '에 달성했어요' : st === 'now' ? '진행 중이에요. ' + fmtDate(reach) + '쯤 끝나요' : fmtDate(reach) + '쯤 · ' + esc(left(s.at - e)) + ' 남음') + '</p>';
  $('#stText').textContent = s.text;
  $('#stTip').hidden = !s.tip; $('#stTip').textContent = s.tip || '';
  $('#stSrc').innerHTML = '출처 · ' + s.src.map(k => '<a href="' + SOURCES[k].url + '" target="_blank" rel="noopener">' + esc(SOURCES[k].name) + '</a>').join(', ');
  openOv('#stageSheet');
}
function checkSeen() {
  const e = el(); if (e < 0) return;
  const reached = STAGES.filter(s => s.at <= e);
  const last = reached[reached.length - 1];
  if (!last) return;
  if (!S.seen) { S.seen = last.at; save(); return; }
  if (last.at > S.seen) { S.seen = last.at; save(); toast(last.label + ' · ' + last.title); }
}

/* ---------- 다짐 ---------- */
function renderReasons() {
  $('#reasons').innerHTML = S.reasons.length ? S.reasons.map((r, i) => '<li><span class="num">' + (i + 1) + '</span><span>' + esc(r) + '</span><button class="x" data-act="delReason" data-i="' + i + '" aria-label="삭제">×</button></li>').join('') : '<li class="empty">아직 없어요</li>';
  $('#reasonSug').innerHTML = SUG.filter(s => !S.reasons.includes(s)).slice(0, 4).map(s => '<button class="chip" data-act="sugReason" data-v="' + esc(s) + '">+ ' + esc(s) + '</button>').join('');
}
function renderNote() { if (!busy('#noteIn')) $('#noteIn').value = S.note || ''; }
function renderReward() {
  const L = lad(), st = ladSt();
  $('#potAmt').textContent = won(pot());
  if (!busy('#ladRatio')) $('#ladRatio').value = String(L.ratio);
  if (!busy('#ladder')) $('#ladder').innerHTML = st.map(x => {
    const sug = (canBuy(x.price, 1)[0] || {}).name || '살 것';
    const status = x.done ? '<span class="lst done">✓ ' + esc(fmtMD(L.claimed[x.id])) + '</span>'
      : x.ready ? '<button class="btn small pri" data-act="claim" data-id="' + x.id + '">샀어요</button>'
      : x.dayLeft > 0 ? '<span class="lst">D-' + Math.ceil(x.dayLeft) + '</span>'
      : '<span class="lst">' + esc(won(x.moneyLeft)) + ' 부족</span>';
    return '<li class="' + (x.done ? 'done' : x.ready ? 'ready' : '') + '"><div class="lrow"><b>' + esc(x.label) + '</b>' + status + '</div>' +
      '<div class="two"><input data-lname="' + x.id + '" value="' + esc(x.name) + '" maxlength="30" placeholder="' + esc(sug) + '" aria-label="' + esc(x.label) + ' 보상"' + (x.done ? ' disabled' : '') + '>' +
      '<span class="unit"><input type="number" data-lprice="' + x.id + '" value="' + (x.price || '') + '" min="0" step="1000" inputmode="numeric" aria-label="' + esc(x.label) + ' 가격"' + (x.done ? ' disabled' : '') + '><em>원</em></span></div></li>';
  }).join('');
  const done = S.rewardsDone || [];
  $('#rwDone').innerHTML = done.length ? '<li><b>받은 보상 ' + done.length + '개</b><span>' + esc(won(done.reduce((a, x) => a + (x.price || 0), 0))) + '</span></li>' + done.slice().reverse().map(x => '<li><span>' + esc(x.name) + '</span><span>' + esc(won(x.price) + ' · ' + fmtMD(x.at)) + '</span></li>').join('') : '';
}
function renderRewardProg() { if (tab === 'plan' && !busy('#ladder')) renderReward(); }
function pledgeState() { const P = S.pledge; if (!(P.amount > 0 && P.holder)) return 'none'; if (P.broken) return 'broken'; if (Date.now() > P.until) return 'done'; return 'active'; }
function renderPledge() {
  if (!busy('#plAmt,#plWho,#plUntil')) { $('#plAmt').value = S.pledge.amount || ''; $('#plWho').value = S.pledge.holder || ''; $('#plUntil').value = S.pledge.until ? toDateInput(S.pledge.until) : ''; }
  renderPledgeStatus();
}
function renderPledgeStatus() {
  const st = pledgeState(), P = S.pledge;
  $('#plStatus').innerHTML = st === 'none' ? '<p class="cap">피우면 돌려받지 않는 돈이에요.</p>' : st === 'active' ? '<span class="pill ok">서약 중 · ' + esc(left(P.until - Date.now())) + ' 남음</span>' : st === 'done' ? '<span class="pill ok">완료! 돌려받으세요</span>' : '<span class="pill bad">서약을 어겼어요</span> <button class="btn small" data-act="newPledge">새 서약</button>';
}
function renderPlans() {
  if (busy('#plans')) return;
  $('#plans').innerHTML = TRIG.filter(t => t[0] !== 'other').map(t => '<label>' + esc(t[1]) + '<input data-plan="' + t[0] + '" value="' + esc(S.plans[t[0]] || '') + '" maxlength="40"></label>').join('');
}

/* ---------- 기록 ---------- */
function riskHour() {
  if (C.length < 3) return null;
  const bh = [0, 0, 0, 0, 0, 0]; C.forEach(x => bh[Math.floor(new Date(x.at).getHours() / 4)]++);
  return bh.indexOf(Math.max(...bh)) * 4;
}
function topTrigger() {
  const bt = {}; C.forEach(x => { if (x.trigger !== 'other') bt[x.trigger] = (bt[x.trigger] || 0) + 1; });
  const r = Object.entries(bt).sort((a, b) => b[1] - a[1])[0];
  return r ? r[0] : null;
}
/* ---------- 비흡연자 체크 ---------- */
const todayKey = () => dayKey(Date.now());
const checkedToday = () => S.checkins.includes(todayKey());
function streakOf(keys, fromToday) {
  const set = new Set(keys); let n = 0, t = new Date(); t.setHours(12, 0, 0, 0);
  if (!fromToday && !set.has(dayKey(t.getTime()))) t = new Date(t.getTime() - DAY);
  while (set.has(dayKey(t.getTime()))) { n++; t = new Date(t.getTime() - DAY); }
  return n;
}
const checkStreak = () => streakOf(S.checkins, false);
function maxCheckStreak() {
  const ks = [...new Set(S.checkins)].sort(); let best = 0, run = 0, prev = null;
  for (const k of ks) { const t = new Date(k + 'T12:00').getTime(); run = prev !== null && Math.round((t - prev) / DAY) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = t; }
  return best;
}
function renderCheck() {
  const on = checkedToday(), n = checkStreak();
  $('#checkCard').innerHTML = on
    ? '<div class="checked"><span class="ck" aria-hidden="true">✓</span><span><b>오늘도 나는 비흡연자</b><small>' + n + '일 연속</small></span></div>'
    : '<button class="btn pri check-btn" data-act="checkin">오늘도 나는 비흡연자</button>' + (n ? '<p class="check-n">' + n + '일 연속 · 오늘 누르면 ' + (n + 1) + '일</p>' : '');
}
function checkin() {
  if (checkedToday()) return;
  S.checkins.push(todayKey()); S.checkins = S.checkins.slice(-1000); save(true);
  renderCheck(); renderCal(); renderCheer(); checkBadges(); syncPushSoon();
}

/* ---------- 달력 ---------- */
let calM = null;
function dayFree(t0) {
  const t1 = t0 + DAY, now = Date.now();
  if (t0 > now) return null;
  const ranges = [...S.attempts, { start: S.quitAt, end: now }];
  return ranges.some(r => t1 > r.start && t0 <= r.end);
}
function renderCal() {
  if (!S) return;
  const now = new Date(); if (!calM) calM = new Date(now.getFullYear(), now.getMonth(), 1);
  const y = calM.getFullYear(), m = calM.getMonth(), first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate();
  const smoked = new Set(C.filter(x => x.outcome === 'smoked').map(x => dayKey(x.at))), checked = new Set(S.checkins), tk = todayKey();
  let h = '<div class="cal-h"><button class="btn small quiet" data-act="calMove" data-d="-1" aria-label="이전 달">‹</button><b>' + y + '년 ' + (m + 1) + '월</b><button class="btn small quiet" data-act="calMove" data-d="1" aria-label="다음 달">›</button></div>';
  h += '<div class="cal">' + ['일', '월', '화', '수', '목', '금', '토'].map(d => '<span class="cw">' + d + '</span>').join('');
  for (let i = 0; i < first.getDay(); i++) h += '<span></span>';
  let free = 0, chk = 0;
  for (let d = 1; d <= days; d++) {
    const t0 = new Date(y, m, d).getTime(), k = dayKey(t0), f = dayFree(t0), sm = smoked.has(k), ck = checked.has(k);
    const cls = sm ? 'sm' : f ? 'fr' : '';
    if (f && !sm) free++; if (ck) chk++;
    h += '<span class="cd ' + cls + (k === tk ? ' td' : '') + '">' + d + (ck ? '<i>✓</i>' : '') + '</span>';
  }
  h += '</div><p class="cal-sum">담배 없는 날 <b>' + free + '일</b> · 체크 <b>' + chk + '일</b></p>';
  $('#calCard').innerHTML = '<h2>달력</h2>' + h;
}

/* ---------- 배지 ---------- */
const BADGES = [
  { id: 'd1', days: 1, name: '첫 하루' }, { id: 'd3', days: 3, name: '3일' }, { id: 'd7', days: 7, name: '1주' },
  { id: 'd14', days: 14, name: '2주' }, { id: 'd30', days: 30, name: '1개월' }, { id: 'd50', days: 50, name: '50일' },
  { id: 'd100', days: 100, name: '100일' }, { id: 'd200', days: 200, name: '200일' }, { id: 'd365', days: 365, name: '1년' },
  { id: 'r1', name: '첫 참기', ok: () => C.some(x => x.outcome === 'resisted') },
  { id: 'r10', name: '10번 참기', ok: () => C.filter(x => x.outcome === 'resisted').length >= 10 },
  { id: 'c7', name: '체크 7일 연속', ok: () => maxCheckStreak() >= 7 },
  { id: 'rw1', name: '첫 보상', ok: () => (S.rewardsDone || []).length > 0 }
];
const bestMs = () => Math.max(S.best || 0, el());
const badgeEarned = b => b.days ? bestMs() >= b.days * DAY : b.ok();
function renderBadges() {
  if (!S) return;
  const e = Math.max(0, el());
  $('#badges').innerHTML = BADGES.map(b => {
    const on = badgeEarned(b), sub = on ? '' : b.days ? 'D-' + Math.ceil(b.days - e / DAY) : '';
    return '<li class="' + (on ? 'on' : '') + '"><span class="bd" aria-hidden="true">' + (on ? '★' : '') + '</span><b>' + esc(b.name) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</li>';
  }).join('');
  $('#badgeN').textContent = BADGES.filter(badgeEarned).length + ' / ' + BADGES.length;
}
function checkBadges() {
  if (!S || !S.quitAt) return;
  const got = BADGES.filter(badgeEarned).map(b => b.id);
  if (!Array.isArray(S.badgesSeen)) { S.badgesSeen = got; save(); return; }
  const fresh = got.filter(id => !S.badgesSeen.includes(id));
  if (!fresh.length) return;
  S.badgesSeen = [...S.badgesSeen, ...fresh]; save();
  toast('배지: ' + fresh.map(id => BADGES.find(b => b.id === id).name).join(', '));
  renderBadges();
}

/* ---------- 흔들림 패턴 ---------- */
// 이번 시도의 첫 주와 최근 7일의 하루 평균 흡연 욕구 비교
function cravDrop() {
  const e = el(); if (e < 8 * DAY) return { wait: Math.ceil(8 - e / DAY) };
  const q = S.quitAt, now = Date.now(), from = Math.max(q + 7 * DAY, now - 7 * DAY), span = (now - from) / DAY;
  const a = C.filter(x => x.at >= q && x.at < q + 7 * DAY).length, b = C.filter(x => x.at >= from).length;
  if (a < 3) return { few: true };
  const ra = a / 7, rb = b / span;
  return { pct: Math.round((1 - rb / ra) * 100), ra, rb };
}
const WD = ['일', '월', '화', '수', '목', '금', '토'], HB = ['0', '4', '8', '12', '16', '20'];
function renderPattern() {
  const n = C.length, ok = C.filter(x => x.outcome === 'resisted').length;
  $('#headline').innerHTML = n ? esc(ok) + '번 참음<small>' + esc(n) + '번 중</small>' : '아직 기록 없음';
  const cd = cravDrop();
  $('#drop').innerHTML = cd.wait ? '<p class="cap">첫 주 비교 · ' + cd.wait + '일 뒤</p>'
    : cd.few ? '' : '<div class="drop ' + (cd.pct > 0 ? 'up' : 'dn') + '"><b>' + (cd.pct > 0 ? '−' + cd.pct : '+' + -cd.pct) + '%</b><span>첫 주보다 흡연 욕구 ' + (cd.pct > 0 ? '감소' : '증가') + '<small>하루 ' + cd.ra.toFixed(1) + '번 → ' + cd.rb.toFixed(1) + '번</small></span></div>';
  $('#pat').hidden = !n; $('#logCard').hidden = !n;
  if (!n) { $('#log').innerHTML = ''; return; }
  // 자주 흔들리는 상황 Top 3
  const by = {}; C.forEach(x => { const r = by[x.trigger] = by[x.trigger] || { n: 0, ok: 0 }; r.n++; if (x.outcome === 'resisted') r.ok++; });
  const top = Object.entries(by).sort((a, b) => b[1].n - a[1].n).slice(0, 3);
  $('#patT').innerHTML = top.map(([k, r], i) => '<li><span class="rk">' + (i + 1) + '</span><span class="tn"><b>' + esc(TN[k] || '기타') + '</b><small>' + r.n + '번 · 참은 비율 ' + Math.round(r.ok / r.n * 100) + '%</small>' +
    (S.plans[k] ? '<em>→ ' + esc(S.plans[k]) + '</em>' : k !== 'other' ? '<a href="#" data-act="tab" data-t="plan">대처 정하기 ›</a>' : '') + '</span></li>').join('');
  // 요일 × 시간대 히트맵
  const g = Array.from({ length: 7 }, () => Array(6).fill(0));
  C.forEach(x => { const d = new Date(x.at); g[d.getDay()][Math.floor(d.getHours() / 4)]++; });
  const mx = Math.max(1, ...g.flat());
  let hm = '<div class="hm"><span></span>' + HB.map(h => '<span class="hh">' + h + '시</span>').join('');
  [1, 2, 3, 4, 5, 6, 0].forEach(w => { hm += '<span class="hw">' + WD[w] + '</span>' + g[w].map(v => '<span class="hc" style="--a:' + (v ? 0.15 + 0.85 * v / mx : 0) + '">' + (v || '') + '</span>').join(''); });
  $('#patH').innerHTML = hm + '</div>';
  let bw = 0, bh = 0; g.forEach((r, w) => r.forEach((v, h) => { if (v > g[bw][bh]) { bw = w; bh = h; } }));
  $('#insight').textContent = '가장 흔들리는 때 · ' + WD[bw] + '요일 ' + bh * 4 + '~' + (bh * 4 + 4) + '시';
  $('#log').innerHTML = C.slice(0, 15).map(x => '<li><span class="w">' + esc(fmtShort(x.at)) + '</span><span class="t">' + esc(TN[x.trigger] || '기타') + '</span><span class="badge ' + (x.outcome === 'smoked' ? 'bad' : 'ok') + '">' + (x.outcome === 'smoked' ? '피움' : '참음') + '</span><button class="x" data-act="delc" data-id="' + esc(x.id) + '" aria-label="삭제">×</button></li>').join('');
}
function renderLog() { if (!S) return; renderPattern(); renderCal(); renderBadges(); }

/* ---------- 가이드 ---------- */
function renderTodo() { $('#todo').innerHTML = TODO.map(t => '<li><label><input type="checkbox" data-todo="' + t[0] + '"' + (S.todo[t[0]] ? ' checked' : '') + '><span>' + esc(t[1]) + '</span></label></li>').join(''); }

function setTab(t) {
  tab = t; ls.set(TK, t);
  $$('[data-view]').forEach(v => v.hidden = v.dataset.view !== t);
  $$('.nav button').forEach(b => b.setAttribute('aria-current', b.dataset.t === t ? 'page' : 'false'));
  if (t === 'body') renderBody();
  window.scrollTo(0, 0);
}
function renderHome() { renderClock(); renderCheck(); renderStats(); renderCheer(); renderStrip(); renderRings(); renderMoney(); renderCrav(); renderTiles(); }
function renderAll() { renderHome(); renderBody(); renderReasons(); renderNote(); renderReward(); renderPledge(); renderPlans(); renderLog(); renderTodo(); }
function show() {
  $('#loading').hidden = true;
  const has = !!(S && S.quitAt);
  $('#setup').hidden = has; $('#app').hidden = !has; $('#nav').hidden = !has; $('#gear').hidden = !has;
  if (has) { renderAll(); setTab(['home', 'body', 'plan', 'log', 'guide'].includes(tab) ? tab : 'home'); checkSeen(); checkReward(); checkFood(); checkBadges(); }
  else if (!$('#s_quit').value) $('#s_quit').value = toLocalInput(Date.now());
}

/* ---------- SOS ---------- */
let sosTrig = null, cdT = null, brT = null, leftS = 180;
function renderSos() {
  const r = S.reasons.slice(0, 2);
  $('#sosWhy').innerHTML = (S.note ? '<p class="sos-note">' + esc(S.note) + '</p>' : '') + (r.length ? r : [won(saved()) + ' 아꼈어요']).map(x => '<span>' + esc(x) + '</span>').join('') + ((nx => nx && !nx.ready ? '<span>' + esc(stepName(nx) + '까지 ' + Math.min(99, Math.floor(pot() / nx.price * 100)) + '%') + '</span>' : '')(ladSt().find(x => !x.done && x.price > 0)));
  $('#sosTrig').innerHTML = TRIG.slice(0, 7).map(t => '<button class="chip" data-act="sosTrig" data-k="' + t[0] + '" aria-pressed="' + (sosTrig === t[0]) + '">' + esc(t[1]) + '</button>').join('');
  $('#sosPlan').textContent = sosTrig && S.plans[sosTrig] ? '→ ' + S.plans[sosTrig] : '';
}
function breathe(inh) { const o = $('#orb'); o.style.transitionDuration = (inh ? 4 : 6) + 's'; o.classList.toggle('in', inh); $('#cue').textContent = inh ? '들이쉬기' : '내쉬기'; brT = setTimeout(() => breathe(!inh), (inh ? 4 : 6) * 1000); }
function startSos() {
  sosTrig = null; leftS = 180; renderSos(); $('#cd').textContent = '3:00'; openOv('#sos'); breathe(true);
  cdT = setInterval(() => { leftS--; if (leftS <= 0) { clearInterval(cdT); cdT = null; clearTimeout(brT); $('#orb').classList.remove('in'); $('#cd').textContent = '0:00'; $('#cue').textContent = '잘 버텼어요'; if (navigator.vibrate) navigator.vibrate(200); return; } $('#cd').textContent = Math.floor(leftS / 60) + ':' + pad(leftS % 60); }, 1000);
}
function stopSos() { clearInterval(cdT); clearTimeout(brT); cdT = null; $('#orb').classList.remove('in'); }

/* ---------- 오버레이 ---------- */
let lastFocus = null;
const OVS = ['#sos', '#slip', '#settings', '#stageSheet', '#importSheet', '#celebrate', '#buySheet', '#cheerSheet'];
function openOv(id) { lastFocus = document.activeElement; $(id).hidden = false; document.body.style.overflow = 'hidden'; const b = $(id).querySelector('[data-act=close]'); if (b) b.focus({ preventScroll: true }); }
function closeOv(id) { $(id).hidden = true; if (OVS.every(x => $(x).hidden)) document.body.style.overflow = ''; if (id === '#sos') stopSos(); if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') OVS.forEach(id => { if (!$(id).hidden) closeOv(id); });
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-act=stage]')) { e.preventDefault(); openStage(e.target.dataset.id); }
});
$$('.ov').forEach(o => o.addEventListener('click', e => { if (e.target === o) closeOv('#' + o.id); }));

function restart() {
  const e = el(); if (e > 0) S.best = Math.max(S.best || 0, e);
  // 다시 시작하면 아낀 돈도 0부터라 보상 사다리도 1주부터
  if (S.quitAt && S.quitAt < Date.now()) S.attempts = [...S.attempts, { start: S.quitAt, end: Date.now() }].slice(-50);
  const L = lad(); L.claimed = {}; L.celebrated = {};
  S.resets = (S.resets || 0) + 1; S.quitAt = Date.now(); S.seen = 0; save(true);
  ['#slip', '#settings'].forEach(id => { if (!$(id).hidden) closeOv(id); });
  renderAll(); setTab('home'); toast('다시 시작했어요'); syncPush();
}
function slip() {
  const st = pledgeState();
  if (st === 'active') { S.pledge.broken = true; save(true); renderPledge(); renderTiles(); }
  $('#slipPledge').innerHTML = (st === 'active' ? '<p class="pill bad">서약금 ' + esc(won(S.pledge.amount)) + '은 돌려받지 않아요</p>' : '') + (S.note ? '<p class="sos-note" style="margin-top:14px">' + esc(S.note) + '</p>' : '');
  openOv('#slip');
}
let wipeArmed = false;
async function wipe() {
  if (!wipeArmed) { wipeArmed = true; $('#wipeBtn').textContent = '한 번 더 누르기'; setTimeout(() => { wipeArmed = false; $('#wipeBtn').textContent = '모두 지우기'; }, 4000); return; }
  await pushOff(true);
  ls.del(LK); S = null; C = []; closeOv('#settings'); show();
}

/* ---------- 백업 ---------- */
function backupText() { return JSON.stringify({ app: 'quit-plan', v: 1, exportedAt: new Date().toISOString(), S, C }); }
async function exportData() {
  const name = '금연 기록 백업 ' + toDateInput(Date.now()) + '.json';
  const text = backupText();
  try {
    const file = new File([text], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: '금연 기록 백업' }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('백업 내용을 복사했어요. 메모에 붙여 두세요'); return; } catch (e) { }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function importFrom(text) {
  let o; try { o = JSON.parse(text); } catch (e) { toast('백업 형식이 아니에요'); return false; }
  const st = o && (o.S || (o.quitAt ? o : null));
  if (!st || !Number.isFinite(+st.quitAt)) { toast('금연 시작 시각이 없는 백업이에요'); return false; }
  const notifyWas = S ? S.notify : null;
  S = norm(st); S.quitAt = +st.quitAt; if (notifyWas) S.notify = notifyWas; S.seen = 0;
  C = Array.isArray(o.C) ? o.C.filter(x => x && Number.isFinite(+x.at)).map(x => ({ id: String(x.id || 'l' + x.at), at: +x.at, trigger: TN[x.trigger] ? x.trigger : 'other', level: 3, outcome: x.outcome === 'smoked' ? 'smoked' : 'resisted' })) : [];
  save(true); closeOv('#importSheet'); if (!$('#settings').hidden) closeOv('#settings'); show(); toast('가져왔어요'); syncPush();
  return true;
}

/* ---------- 알림 (웹 푸시) ---------- */
const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const pushCapable = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
let vapidKey = ls.get('quit-vapid');
async function loadVapid() {
  if (vapidKey) return vapidKey;
  const r = await fetch('/api/vapid'); if (!r.ok) throw new Error('vapid');
  vapidKey = (await r.json()).key; if (vapidKey) ls.set('quit-vapid', vapidKey); return vapidKey;
}
const b64ToU8 = b => { const p = '='.repeat((4 - b.length % 4) % 4), s = atob((b + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(s, c => c.charCodeAt(0)); };
function pushPayload(sub) {
  const N = S.notify, tt = topTrigger();
  return {
    subscription: sub.toJSON ? sub.toJSON() : sub,
    quitAt: S.quitAt, perDay: S.perDay, price: S.price, perPack: S.perPack,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Seoul',
    openedAt: Date.now(),
    checkedDay: S.checkins[S.checkins.length - 1] || '',
    prefs: { milestones: !!N.milestones, dailyHour: N.cheersOn ? 23 : -1, cheersOn: !!N.cheersOn, risk: !!N.risk, riskHour: riskHour(), reward: !!N.reward, nudge: !!N.nudge, vows: !!N.vows, tone: N.tone || 'mix', cheers: 3 },
    vows: N.vows ? {
      reasons: S.reasons.slice(0, 5), note: S.note,
      reward: nextReward(lad()),
      pledge: S.pledge.amount > 0 && S.pledge.holder ? { amount: S.pledge.amount, until: S.pledge.until, broken: S.pledge.broken } : null,
      riskPlan: tt && S.plans[tt] ? S.plans[tt] : ''
    } : null
  };
}
async function currentSub() { if (!pushCapable()) return null; const reg = await navigator.serviceWorker.ready; return reg.pushManager.getSubscription(); }
async function syncPush() {
  if (!S || !S.notify.on) return;
  try {
    const sub = await currentSub(); if (!sub) { S.notify.on = false; save(true); renderNotify(); return; }
    const r = await fetch('/api/subscribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(pushPayload(sub)) });
    if (r.ok) { ls.del('quit-push-dirty'); ls.set('quit-push-synced', String(Date.now())); } else ls.set('quit-push-dirty', '1');
  } catch (e) { ls.set('quit-push-dirty', '1'); }
}
let syncT = null; function syncPushSoon() { clearTimeout(syncT); syncT = setTimeout(syncPush, 1500); }
// 앱을 열 때마다(30분에 한 번까지) 서버에 '열었음'을 알려 안부 알림 기준을 갱신
function syncOnOpen() { if (!S || !S.notify.on) return; const t = +ls.get('quit-push-synced') || 0; if (Date.now() - t > 30 * MIN || ls.get('quit-push-dirty')) syncPush(); }
async function pushOn() {
  if (!pushCapable()) { toast('이 브라우저는 알림을 지원하지 않아요'); return; }
  if (isIOS() && !isStandalone()) { toast('홈 화면에 추가한 앱에서 켤 수 있어요'); return; }
  // iOS는 버튼을 누른 직후에 권한을 요청해야 해요. 그래서 다른 await보다 먼저 부릅니다.
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') { toast('알림이 허용되지 않았어요. 설정 앱에서 바꿀 수 있어요'); renderNotify(); return; }
  try {
    const key = await loadVapid();
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(key) });
    S.notify.on = true; save(true);
    const r = await fetch('/api/subscribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(pushPayload(sub)) });
    if (!r.ok) throw new Error('subscribe ' + r.status);
    ls.set('quit-push-synced', String(Date.now()));
    toast('알림을 켰어요');
  } catch (e) {
    console.error(e); S.notify.on = false; save(true);
    toast(navigator.onLine ? '알림 서버에 연결하지 못했어요' : '인터넷에 연결된 상태에서 켜 주세요');
  }
  renderNotify();
}
async function pushOff(silent) {
  try {
    const sub = await currentSub();
    if (sub) { fetch('/api/unsubscribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) }).catch(() => { }); await sub.unsubscribe(); }
  } catch (e) { }
  if (S) { S.notify.on = false; save(true); }
  if (!silent) { toast('알림을 껐어요'); renderNotify(); }
}
async function pushTest() {
  try {
    const sub = await currentSub(); if (!sub) throw new Error('nosub');
    await syncPush();
    const r = await fetch('/api/test', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) });
    toast(r.ok ? '보냈어요. 몇 초 안에 와요' : '보내지 못했어요 (' + r.status + ')');
  } catch (e) { toast('알림을 먼저 켜 주세요'); }
}
function renderNotify() {
  if (!S) return;
  const on = !!S.notify.on, perm = 'Notification' in window ? Notification.permission : 'unsupported';
  let msg;
  if (!pushCapable()) msg = isIOS() ? 'iOS 16.4 이상에서, 홈 화면에 추가한 앱으로 열면 켤 수 있어요.' : '이 브라우저는 알림을 지원하지 않아요.';
  else if (isIOS() && !isStandalone()) msg = '홈 화면에 추가한 앱으로 열면 켤 수 있어요.';
  else if (perm === 'denied') msg = '알림이 차단돼 있어요. 설정 앱 → 알림 → 금연에서 허용해 주세요.';
  else msg = on ? '켜져 있어요' : '';
  $('#nStatus').textContent = msg; $('#nStatus').hidden = !msg;
  const can = pushCapable() && !(isIOS() && !isStandalone()) && perm !== 'denied';
  $('#nToggle').hidden = !can && !on;
  $('#nToggle').textContent = on ? '알림 끄기' : '알림 켜기';
  $('#nToggle').classList.toggle('pri', !on);
  $('#nPrefs').hidden = !on;
  $('#n_ms').checked = !!S.notify.milestones;
  $('#n_cheer').checked = !!S.notify.cheersOn;
  $('#n_risk').checked = !!S.notify.risk;
  $('#n_reward').checked = !!S.notify.reward;
  $('#n_nudge').checked = !!S.notify.nudge;
  $('#n_vows').checked = !!S.notify.vows;
  $('#n_tone').value = S.notify.tone || 'mix';
  const rh = riskHour();
  $('#n_riskInfo').textContent = rh === null ? '기록 3개부터' : rh + '시부터 4시간';
}

/* ---------- 이벤트 ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act;
  if (b.tagName === 'A') e.preventDefault();
  if (a === 'tab') setTab(b.dataset.t);
  else if (a === 'sos') startSos();
  else if (a === 'close') closeOv(b.dataset.ov);
  else if (a === 'settings') { $('#e_quit').value = toLocalInput(S.quitAt); $('#e_per').value = S.perDay; $('#e_price').value = S.price; $('#ver').textContent = '버전 ' + APP_VERSION; renderNotify(); openOv('#settings'); }
  else if (a === 'cat') { cat = b.dataset.c; renderBody(); }
  else if (a === 'stage') openStage(b.dataset.id);
  else if (a === 'sugReason') { if (S.reasons.length < 10) { S.reasons.push(b.dataset.v); save(true); renderReasons(); renderCheer(); syncPushSoon(); } }
  else if (a === 'delReason') { S.reasons.splice(+b.dataset.i, 1); save(true); renderReasons(); renderCheer(); syncPushSoon(); }
  else if (a === 'sosTrig') { sosTrig = b.dataset.k; renderSos(); }
  else if (a === 'sosOk') { addCraving({ trigger: sosTrig, outcome: 'resisted' }); closeOv('#sos'); toast('잘 버텼어요. ' + won(saved()) + ' 지켰어요'); }
  else if (a === 'sosFail') { addCraving({ trigger: sosTrig, outcome: 'smoked' }); closeOv('#sos'); slip(); }
  else if (a === 'restart') restart();
  else if (a === 'wipe') wipe();
  else if (a === 'delc') delCraving(b.dataset.id);
  else if (a === 'newPledge') { S.pledge.broken = false; S.pledge.until = Date.now() + 182 * DAY; save(true); renderPledge(); renderTiles(); syncPushSoon(); }
  else if (a === 'rewardBought') claimStep(ceStep);
  else if (a === 'claim') claimStep(b.dataset.id);
  else if (a === 'checkin') checkin();
  else if (a === 'calMove') { calM = new Date(calM.getFullYear(), calM.getMonth() + +b.dataset.d, 1); renderCal(); }
  else if (a === 'buys') { renderBuys(); openOv('#buySheet'); }
  else if (a === 'cheerNext') cheerNext();
  else if (a === 'cheerAll') { cheerTab = 'all'; renderCheerSheet(); openOv('#cheerSheet'); }
  else if (a === 'chTab') { cheerTab = b.dataset.t; renderCheerSheet(); }
  else if (a === 'tone') { S.notify.tone = b.dataset.v; save(true); renderCheerSheet(); renderCheer(); syncPushSoon(); }
  else if (a === 'notifyToggle') { if (S.notify.on) pushOff(); else pushOn(); }
  else if (a === 'notifyTest') pushTest();
  else if (a === 'exportData') exportData();
  else if (a === 'openImport') { $('#imText').value = ''; openOv('#importSheet'); }
  else if (a === 'doImport') importFrom($('#imText').value.trim());
  else if (a === 'hideInstall') { ls.set(IK, '1'); $('#install').hidden = true; }
});
document.addEventListener('input', e => {
  const t = e.target; if (!S) return;
  const ensure = () => { if (!S.pledge.until) S.pledge.until = Date.now() + 182 * DAY; };
  if (t.dataset.lname) { lad().items[t.dataset.lname].name = t.value.slice(0, 30); save(); renderMoney(); renderTiles(); renderCheer(); syncPushSoon(); }
  else if (t.dataset.lprice) { lad().items[t.dataset.lprice].price = Math.max(0, +t.value || 0); lad().celebrated[t.dataset.lprice] = 0; save(); renderMoney(); syncPushSoon(); }
  else if (t.id === 'noteIn') { S.note = t.value.slice(0, 120); save(); renderCheer(); syncPushSoon(); }
  else if (t.id === 'plAmt') { S.pledge.amount = Math.max(0, +t.value || 0); ensure(); save(); renderPledgeStatus(); renderTiles(); renderCheer(); syncPushSoon(); }
  else if (t.id === 'plWho') { S.pledge.holder = t.value; ensure(); save(); renderPledgeStatus(); renderTiles(); renderCheer(); syncPushSoon(); }
  else if (t.id === 'plUntil') { if (t.value) { S.pledge.until = fromDateInput(t.value); save(); renderPledgeStatus(); renderTiles(); syncPushSoon(); } }
  else if (t.dataset.plan) { S.plans[t.dataset.plan] = t.value; save(); syncPushSoon(); }
});
document.addEventListener('change', e => {
  const t = e.target; if (!S) return;
  if (t.dataset.todo) { S.todo[t.dataset.todo] = t.checked; save(true); }
  else if (t.dataset.lname || t.dataset.lprice) { renderReward(); checkReward(); }
  else if (t.id === 'ladRatio') { lad().ratio = +t.value; save(true); renderReward(); renderMoney(); checkReward(); syncPush(); }
  else if (t.id === 'n_ms') { S.notify.milestones = t.checked; save(true); syncPush(); }
  else if (t.id === 'n_cheer') { S.notify.cheersOn = t.checked; save(true); syncPush(); }
  else if (t.id === 'n_risk') { S.notify.risk = t.checked; save(true); syncPush(); }
  else if (t.id === 'n_reward') { S.notify.reward = t.checked; save(true); syncPush(); }
  else if (t.id === 'n_nudge') { S.notify.nudge = t.checked; save(true); syncPush(); }
  else if (t.id === 'n_vows') { S.notify.vows = t.checked; save(true); syncPush(); }
  else if (t.id === 'n_tone') { S.notify.tone = t.value; save(true); renderCheer(); syncPush(); }
});
$('#imFile').addEventListener('change', async e => { const f = e.target.files && e.target.files[0]; if (f) importFrom(await f.text()); e.target.value = ''; });
$('#reasonForm').addEventListener('submit', e => { e.preventDefault(); const v = $('#reasonIn').value.trim(); if (!v || S.reasons.length >= 10) return; S.reasons.push(v); $('#reasonIn').value = ''; save(true); renderReasons(); renderCheer(); syncPushSoon(); });
$('#setupForm').addEventListener('submit', e => {
  e.preventDefault(); const q = new Date($('#s_quit').value).getTime(); if (!q) return;
  S = blank(); S.quitAt = q; S.perDay = Math.max(1, +$('#s_per').value || 10); S.price = Math.max(0, +$('#s_price').value || 0); S.pledge.until = q + 182 * DAY;
  tab = 'home'; save(true); show();
});
$('#settingsForm').addEventListener('submit', e => {
  e.preventDefault(); const q = new Date($('#e_quit').value).getTime(); if (q && q !== S.quitAt) { S.quitAt = q; S.seen = 0; }
  S.perDay = Math.max(1, +$('#e_per').value || S.perDay); S.price = Math.max(0, +$('#e_price').value || 0);
  save(true); closeOv('#settings'); renderAll(); toast('저장했어요'); syncPush();
});
$('#m_trig').innerHTML = TRIG.map(t => '<option value="' + t[0] + '">' + t[1] + '</option>').join('');
$('#manualForm').addEventListener('submit', e => { e.preventDefault(); const out = e.submitter && e.submitter.dataset.out || 'resisted'; addCraving({ trigger: $('#m_trig').value, outcome: out }); toast('기록했어요'); });

let tk = 0;
setInterval(() => {
  if (!S || !S.quitAt || $('#app').hidden) return;
  renderClock();
  if (++tk % 30 === 0) { renderStats(); renderStrip(); renderRings(); renderTiles(); renderRewardProg(); renderPledgeStatus(); if (tab === 'home') renderMoney(); if (tab === 'body' && $('#stageSheet').hidden) renderBody(); checkSeen(); checkReward(); checkFood(); checkBadges(); }
}, 1000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S && S.quitAt) { cheerCur = ''; renderAll(); checkSeen(); checkReward(); checkFood(); checkBadges(); syncOnOpen(); if (navigator.clearAppBadge) navigator.clearAppBadge().catch(() => { }); } });
window.addEventListener('online', () => { if (ls.get('quit-push-dirty')) syncPush(); });

/* ---------- 시작 ---------- */
function start() {
  try { const o = JSON.parse(ls.get(LK) || 'null'); if (o) { S = o.S ? norm(o.S) : null; C = Array.isArray(o.C) ? o.C : []; } } catch (e) { }
  if (isIOS() && !isStandalone() && !ls.get(IK)) $('#install').hidden = false;
  show();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').then(() => syncOnOpen()).catch(err => console.warn('sw', err));
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloaded || !ls.get('quit-sw-ready')) { ls.set('quit-sw-ready', '1'); return; } reloaded = true; doSave(); location.reload(); });
  }
}
start();
