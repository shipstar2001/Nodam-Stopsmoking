import { STAGES, CATS, SOURCES, LIFE_NOTE, stageState, stageRate, MIN, HOUR, DAY, YEAR, won } from './stages.js';
import { BUYS, BANDS, BUY_NOTE, FOODS, canBuy, lastFood, nextTarget } from './buys.js';
import { cheerPool, flavorPool, CHEER_CATS } from './cheers.js';
import { nextLine, praiseAt, sayOf, toneOf, TONES } from './lines.js';
import { STEPS, blankLadder, defaultPrice, ladderState, bankOf, potOf, stepName, nextReward } from './ladder.js';
import { HORIZONS, basket, CIG_MIN, movedSum, BENEFITS, benefitState } from './rewards.js';
import { icon, buyIcon } from './icons.js';
import { newsFor, showNews } from './news.js';
import { ADJ, ANI, nameOf } from './names.js';
import { CHAPTERS, allChapters, blankQuest, dailyOf, levelOf, normQuest, PER_LEVEL, pickDaily, pruneDays, starsOf } from './quests.js';
import { ALARMS, alarmOf, peakOf, riskWeekOf, trigOf, RISK_HOURS, RECORD_HOURS, RISK_BEFORE } from './alarms.js';
import { GUIDES, guideOf, REPEATS, IDEAS, DAILY_AID, TIMES, normTask, normTasks, bucket, sorted, isDone, nextKey, streakOf, setDone, toggleStep, addVisit, reminders } from './tasks.js';
import { moneyModel, moneyChart, cravBins, columns, pairs, hbar, peaksOf, whenCounts, journeyPos } from './charts.js';
import { pastOf, moneyPoints, cigsIn, normGarden, gardenKeys, gardenOf, settle, lastSmoke, missed, runOf, runList, beatBest } from './totals.js';
import { BINS, binOf, ENOUGH, placeOf, rowsOf, shortRows } from './rank.js';
import { HELP } from './help.js';
import { GROW, sproutOf, sproutSvg, coinsOf, CASH, cashOf, cashSvg, layCash, pieces, SLOTS, PIGS, pigOf, pigArt, heapSvg } from './widgets.js';
import { backdrop, can, drop, guestOf, guestSvg, paintSky, spark } from './garden.js';
import { LETTER_DAYS, STARTS, arrived, daysLeft, freeDays as freeLetters, letterOf, letterTimes, normLetters, openAt as letterOpenAt, readOnes, waiting } from './letters.js';
import { report, unreadWeek, weeksSince, wonIn } from './weekly.js';
import { TOUR } from './tour.js';
import { SNAPPED, snapper } from './snap.js';
import { PLATFORM } from './platform.js';

const APP_VERSION = '2.9.0', NEWS = newsFor(PLATFORM.target);
const TOSS = PLATFORM.target === 'toss';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const num = n => Math.floor(n).toLocaleString('ko-KR');
const toDateInput = ms => { const d = new Date(ms); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const toLocalInput = ms => { const d = new Date(ms); return toDateInput(ms) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const fromDateInput = s => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2], 23, 59).getTime(); };
const fmtMD = ms => { const d = new Date(ms); return (d.getMonth() + 1) + '/' + d.getDate(); };
const fmtShort = ms => { const d = new Date(ms); return fmtMD(ms) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const fmtDay = ms => { const d = new Date(ms); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; };
const fmtDate = ms => new Date(ms).getFullYear() + '년 ' + fmtDay(ms);
const fmtDot = ms => toDateInput(ms).replace(/-/g, '.');
const dayKey = ms => toDateInput(ms);
const CHEV = '<svg class="chev" viewBox="0 0 8 13" aria-hidden="true"><path d="M1.5 1.5 6.5 6.5 1.5 11.5"/></svg>';
// 작은 ? 단추. 다른 단추 안에는 넣지 않아요
const qh = (k, name) => '<button class="qh" data-act="help" data-h="' + k + '" aria-label="' + name + ' 도움말"><i>?</i></button>';
// 길어지는 목록은 줄여 두고 "모두 보기"를 눌러야 펼쳐요. 앱을 새로 열면 다시 접혀요
const more = { lad: false, ben: false, st: false, bd: false, td: false, man: false, rk: false };
const moreRow = (k, name) => '<button class="row tap lg-more" data-act="more" data-k="' + k + '" aria-expanded="' + more[k] + '">' + (more[k] ? '접기' : name || '모두 보기') + '</button>';
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17.5 19.5 7.5"/></svg>';

const WD = ['일', '월', '화', '수', '목', '금', '토'];
const TRIG = [['meal', '식사 후'], ['coffee', '커피'], ['alcohol', '술자리'], ['stress', '스트레스'], ['morning', '아침'], ['bored', '심심함'], ['people', '흡연자 옆'], ['other', '기타']];
const TN = Object.fromEntries(TRIG);
const DEF_PLANS = { meal: '바로 일어나서 양치', coffee: '실내에서 마시기', alcohol: '피우러 따라 나가지 않기', stress: '3분 숨쉬기', morning: '물 한 컵, 바로 씻기', bored: '10분 걷기', people: '"끊었어요" 말하고 자리 옮기기' };
const SUG = ['계단 올라도 숨 안 차기', '한 달 십만 원 아끼기', '옷에서 담배 냄새 안 나기', '가족 걱정 안 시키기'];
const LK = 'quit-plan-v1', TK = 'quit-plan-tab', IK = 'quit-install-hidden', VK = 'quit-invite';

const TABS = [['home', '오늘', 'leaf'], ['reward', '보상', 'gift'], ['quest', '퀘스트', 'flag'], ['log', '기록', 'list'], ['me', '나', 'heart']];
// 예전 탭 이름과 토스 콘솔에 등록한 화면 주소(home, sos, plan, body, log)를 새 탭으로 이어요
const OLD = { plan: ['reward'], body: ['log', 'body'], log: ['log', 'crav'], guide: ['me'], sos: ['home'], league: ['quest', 'rank'] };

const blank = () => ({ v: 1, quitAt: null, perDay: 10, price: 4500, perPack: 20, best: 0, resets: 0, reasons: [], note: '', reward: { name: '', price: 0, base: 0, celebrated: '' }, rewardsDone: [], pledge: { amount: 0, holder: '', until: 0, broken: false }, plans: { ...DEF_PLANS }, todo: {}, tasks: [], seen: 0, ladder: null, checkins: [], attempts: [], badgesSeen: null, moves: [], lg: { key: '', a: -1, b: -1, on: false, wins: [], v: 1, till: '' }, fr: { key: '', code: '', on: false, names: {}, cheers: 0 }, rk: { key: '', on: false }, gd: null, undo: null, bestAck: 0, pig: 0, since: 0, asked: 0, sent: {}, quest: blankQuest(), alarm: { on: { risk: false, stage: false, reward: false, record: false, todo: false, letter: false, week: false, news: false }, riskHour: null, recordHour: 20, hide: false, askedRisk: false, askedReward: false }, notify: { on: false, milestones: true, dailyHour: 23, cheersOn: true, risk: true, reward: true, nudge: true, letter: true, week: true, vows: true, tone: 'mid', cheers: 3 }, letters: [], letterHide: false, weekSeen: '' });
const norm = d => {
  const b = blank(), o = Object.assign(b, d || {});
  o.reward = Object.assign(blank().reward, o.reward || {});
  o.pledge = Object.assign(blank().pledge, o.pledge || {});
  o.plans = Object.assign({ ...DEF_PLANS }, o.plans || {});
  o.notify = Object.assign(blank().notify, o.notify || {}); o.notify.tone = toneOf(o.notify.tone);
  o.said = Array.isArray(o.said) ? o.said.filter(x => typeof x === 'string').slice(-600) : []; // 이미 본 동기부여 문구
  o.todo = o.todo || {}; o.tasks = normTasks(o.tasks, o.todo);
  o.note = typeof o.note === 'string' ? o.note.slice(0, 120) : '';
  o.rewardsDone = Array.isArray(o.rewardsDone) ? o.rewardsDone.slice(-50) : [];
  o.reasons = Array.isArray(o.reasons) ? o.reasons.map(String).slice(0, 10) : [];
  o.checkins = Array.isArray(o.checkins) ? o.checkins.filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k)).slice(-3000) : [];
  o.attempts = Array.isArray(o.attempts) ? o.attempts.filter(a => a && +a.start && +a.end).slice(-200) : [];
  if (!Array.isArray(o.badgesSeen)) o.badgesSeen = null;
  o.moves = Array.isArray(o.moves) ? o.moves.filter(m => m && +m.at && +m.amount > 0).map(m => ({ at: +m.at, amount: Math.round(+m.amount) })).slice(-200) : [];
  o.lg = Object.assign(blank().lg, o.lg || {});
  if (!Array.isArray(o.lg.wins)) o.lg.wins = [];
  o.fr = Object.assign(blank().fr, o.fr || {});
  if (!o.fr.names || typeof o.fr.names !== 'object') o.fr.names = {};
  o.rk = Object.assign(blank().rk, o.rk || {}); o.gd = normGarden(o.gd); if (!o.undo || !o.undo.id) o.undo = null;
  o.news = typeof o.news === 'string' ? o.news : ''; o.newsDay = typeof o.newsDay === 'string' && o.newsDay.startsWith(NEWS.v + ' ') ? o.newsDay : '';
  // 2.7.1 전에 이미 넘은 최고 기록은 뒤늦게 알리지 않아요
  if (d && d.bestAck === undefined) o.bestAck = Date.now() - o.quitAt > (o.best || 0) ? o.quitAt : 0;
  o.pig = Math.max(0, +(+o.pig || 0).toFixed(4)) || 0; o.picked = !!o.picked; if (typeof o.motion !== 'boolean') delete o.motion; if (typeof o.snap !== 'boolean') delete o.snap; o.sent = o.sent && typeof o.sent === 'object' ? o.sent : {};
  o.quest = normQuest(o.quest); o.letters = normLetters(o.letters);
  o.alarm = Object.assign(blank().alarm, o.alarm || {});
  o.alarm.on = Object.assign(blank().alarm.on, o.alarm.on || {});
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

let S = null, C = [], tab = 'home', sub = 'body', qsub = 'quest', horizon = 'now';
const ls = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { } }
};

const el = () => S && S.quitAt ? Date.now() - S.quitAt : 0;
const perCig = () => (S.price || 0) / (S.perPack || 20);
const cigsAt = e => Math.max(0, Math.floor(e / DAY * (S.perDay || 0)));
// 이번 도전만 센 값과 지난 도전까지 합친 값(누적). 누적은 나 탭의 누적 기록에만 보여 줘요. 다른 탭은 마지막으로 피운 뒤부터 센 gCigs, gWon, gLogs를 써요
const curCigs = () => cigsAt(el()), curSaved = () => curCigs() * perCig();
let pastMemo = null, pastKey = '';
function past() {
  const A = S.attempts, k = [A.length, A.length && A[A.length - 1].end, S.quitAt, S.perDay, perCig()].join();
  if (k !== pastKey) { pastKey = k; pastMemo = pastOf(A, { quitAt: S.quitAt, perDay: S.perDay, perCig: perCig() }); }
  return pastMemo;
}
const unsmoked = () => past().cigs + curCigs();
const saved = () => past().won + curSaved();
const freeDays = () => Math.floor((past().ms + Math.max(0, el())) / DAY);
const firstStart = () => past().runs.length ? past().runs[0].start : S.quitAt;
const daily = () => (S.perDay || 0) * perCig();
const parts = ms => { ms = Math.abs(ms); return { d: Math.floor(ms / DAY), h: Math.floor(ms % DAY / HOUR), m: Math.floor(ms % HOUR / MIN), s: Math.floor(ms % MIN / 1000) }; };
const left = ms => ms >= 2 * YEAR ? Math.round(ms / YEAR) + '년' : ms >= 60 * DAY ? Math.round(ms / (30 * DAY)) + '개월' : ms >= DAY ? Math.ceil(ms / DAY) + '일' : ms >= HOUR ? Math.floor(ms / HOUR) + '시간 ' + Math.floor(ms % HOUR / MIN) + '분' : Math.max(1, Math.ceil(ms / MIN)) + '분';
const mins = m => m >= 60 ? num(m / 60) + '시간' + (m % 60 ? ' ' + m % 60 + '분' : '') : m + '분';
const segHtml = (list, cur, act) => list.map(t => '<button role="tab" data-act="' + act + '" data-t="' + t[0] + '" aria-selected="' + (cur === t[0]) + '">' + esc(t[1]) + '</button>').join('');
const barHtml = p => '<div class="bar"><i style="width:' + Math.round(Math.max(0, Math.min(1, p)) * 100) + '%"></i></div>';
const gl = (svg, cls) => '<i class="gl' + (cls ? ' ' + cls : '') + '">' + svg + '</i>';

let toastT = null;
function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 2800); }

/* ---------- 저장 ---------- */
let saveT = null;
function doSave() { clearTimeout(saveT); if (S) PLATFORM.save(LK, JSON.stringify({ S, C })); }
function save(now) { clearTimeout(saveT); if (now) doSave(); else saveT = setTimeout(doSave, 400); }
window.addEventListener('pagehide', doSave);
function addCraving(o) {
  C.unshift({ id: o.id || 'l' + Date.now(), at: Date.now(), trigger: o.trigger || 'other', level: 3, outcome: o.outcome });
  C = C.slice(0, 2000); save(true); renderAll(); checkBadges(); syncPushSoon();
}
function delCraving(id) { C = C.filter(x => x.id !== id); const back = undoRestart(id); save(true); renderAll(); syncPushSoon(); if (back) { toast('초기화를 되돌렸어요'); rkSync(true); } }

/* ---------- 이벤트 기록과 리뷰 요청 ---------- */
// 어느 기능을 쓰는지만 세요. 피운 기록, 금액, 이유처럼 사용자가 남긴 내용은 보내지 않아요.
const track = (name, params) => PLATFORM.log(name, params);
const trackOnce = name => { if (S.sent[name]) return; S.sent[name] = Date.now(); save(true); track(name); };
// 좋은 일이 있었던 직후에만, 두 달에 한 번까지 리뷰를 부탁해요. 최근 이틀 안에 피운 기록이 있으면 묻지 않아요.
let reviewDue = false;
function askReview() {
  const now = Date.now(); if (!PLATFORM.review || S.checkins.length < 3 || now - S.asked < 60 * DAY || C.some(x => x.outcome === 'smoked' && now - x.at < 2 * DAY)) return;
  reviewDue = true; setTimeout(sendReview, 1500);
}
// 움직임이 끝나고 축하 시트가 닫힌 다음에 띄워요
function sendReview() {
  if (!reviewDue || !S || growing || pigBusy || opened().length || tourAt >= 0) return;
  reviewDue = false; PLATFORM.review().then(ok => { if (!ok || !S) return; S.asked = Date.now(); save(true); track('review_ask'); });
}

/* ---------- 오늘 ---------- */
const GOALS = [[1, '첫 하루'], [3, '3일'], [7, '1주'], [14, '2주'], [30, '한 달'], [50, '50일'], [100, '100일'], [200, '200일'], [365, '1년']];
function goalOf(d) { const g = GOALS.find(x => d < x[0]); if (g) return g; const y = Math.floor(d / 365) + 1; return [y * 365, y + '년']; }
// 내용이 바뀐 때만 다시 그려요. 움직이는 그림이 30초마다 처음으로 돌아가지 않게요.
const put = (id, h) => { const o = $(id); if (o.__h !== h) { o.__h = h; o.innerHTML = h; } return o; };
const RC = 2 * Math.PI * 41;
const clockText = d => (d.getHours() < 12 ? '오전 ' : '오후 ') + (d.getHours() % 12 || 12) + ':' + pad(d.getMinutes());
function renderClock() {
  put('#nowT', clockText(new Date()));
  const e = el(), p = parts(e), d = Math.max(0, e) / DAY, g = goalOf(d);
  put('#hBig', p.d ? num(p.d) + '<em>일</em>' : p.h ? p.h + '<em>시간</em>' : p.m + '<em>분</em>');
  put('#hSub', e < 0 ? '뒤에 시작해요' : p.d ? pad(p.h) + ':' + pad(p.m) + ':' + pad(p.s) : p.h ? p.m + '분 ' + pad(p.s) + '초' : pad(p.s) + '초');
  const lt = left(g[0] * DAY - Math.max(0, e)).replace(/시간 \d+분/, '시간'), v = e < 0 ? 0 : Math.max(.012, d / g[0]) * RC;
  const o = put('#hGoal', '<svg viewBox="0 0 96 96" aria-hidden="true"><circle class="trk" cx="48" cy="48" r="41"/><circle class="val" cx="48" cy="48" r="41" transform="rotate(-90 48 48)" stroke-dasharray="' + v.toFixed(1) + ' ' + RC.toFixed(1) + '"/></svg><span>' + g[1] + '까지</span><b>' + lt.replace(/[^\d,]+/g, '<i>$&</i>') + '</b>');
  o.setAttribute('aria-label', g[1] + '까지 ' + lt + ' 남음');
}
function renderSky() { put('#back', backdrop()); paintSky($('#sky'), new Date(), $('#hBig')); }
function renderHome() {
  const now = new Date();
  $('#today').textContent = fmtDay(now.getTime()) + ' ' + WD[now.getDay()] + '요일';
  renderClock(); renderSky();
  put('#stats', [[won(gWon()), '아낀 돈'], [num(gCigs()) + '개비', '안 피움'], [num(okCount(gLogs())) + '번', '참음']].map(x => '<div><b>' + esc(x[0]) + '</b><span>' + x[1] + '</span></div>').join(''));
  put('#week', weekHtml());
  renderSprout(); renderPig(); renderDay();
  const rd = ladSt().find(x => x.ready), cl = $('#claimCard'); cl.hidden = !rd;
  if (rd) cl.innerHTML = gl(stepIcon(rd)) + '<span class="rt"><b>' + esc(rd.label + ' 보상을 받을 때예요') + '</b><small>' + esc((rd.name ? rd.name + ' · ' : '') + won(rd.price)) + '</small></span>' + CHEV;
  renderLetterCard(); renderWeekCard(); renderHomeList(); renderCheer(); renderBest(); renderAsks(); renderTodoCard();
}
// 아래쪽 묶음: 들어가 있는 친구 모임만
function renderHomeList() {
  if (!S || !S.quitAt) return;
  const row = (id, act, ic, em, b, small, bar) => '<button class="row tap" id="' + id + '" ' + act + '>' + gl(ic) + '<span class="rt"><em>' + esc(em) + '</em><b>' + esc(b) + '</b>' + (small ? '<small>' + esc(small) + '</small>' : '') + (bar || '') + '</span>' + CHEV + '</button>', F = S.fr.on && frV;
  $('#homeList').hidden = !F;
  put('#homeList', F ? row('friendCard', 'data-act="goFriend"', icon('people'), '친구 모임 ' + F.day + '일째', F.count > 1 ? '오늘 ' + F.count + '명 중 ' + F.done + '명 체크' : '친구를 초대해 보세요', '', F.count > 1 ? barHtml(F.done / F.count) : '') : '');
}

/* ---------- 정원: 새싹과 저금통 ---------- */
// 식물을 키운 날과 저금통에 들어갈 돈은 이번 도전을 시작한 때와 마지막으로 피운 때 가운데 늦은 쪽부터 세요
const garden = () => gardenOf({ quitAt: S.quitAt, logs: C, gd: S.gd, now: Date.now() });
const checkDays = () => gardenKeys(S.checkins, garden()).length;
const gTime = () => Date.now() - garden().at, gCigs = () => cigsIn(gTime(), S.perDay), gWon = () => gCigs() * perCig();
// 마지막으로 피운 뒤의 욕구 기록과, 다시 시작한 적이 있는지
const gLogs = () => { const at = garden().at; return C.filter(x => x.at > at); }, okCount = L => L.filter(x => x.outcome === 'resisted').length;
const again = () => S.attempts.length > 0 || lastSmoke(C, Date.now()) > 0;
// 2.7.1 전에 피운 기록이 있는 사람: 앱을 열 때 한 번만 정리해요. S.tidy는 일수를, S.gd는 식물과 저금통을 이미 정리했다는 표시예요
function tidy() {
  if (!S || !S.quitAt) return;
  if (!S.tidy) {
    const L = missed({ quitAt: S.quitAt, logs: C, attempts: S.attempts, now: Date.now() });
    if (L.length) { S.reach = Math.max(S.reach || 0, S.best || 0, el()); L.forEach(splitAt); S.bestAck = el() > S.best ? S.quitAt : 0; ls.set('quit-push-dirty', '1'); }
    S.tidy = 1; save(true);
  }
  if (S.tidy !== 2) { S.tidy = 2; ls.set('quit-push-dirty', '1'); save(true); } // 2.7.3: 웹 응원 알림의 금액도 마지막으로 피운 뒤로 바꿔 보내요
  if (S.gd) return;
  const x = settle({ quitAt: S.quitAt, logs: C, checkins: S.checkins, again: S.attempts.length > 0 || S.resets > 0, pig: S.pig, total: unsmoked(), perDay: S.perDay, now: Date.now() });
  if (x) { S.gd = x.gd; S.pig = x.pig; save(true); }
}
// 그때 다시 시작한 것으로 바꿔요. 그 흡연 기록을 지우면 되돌아가요
function splitAt(x) {
  const L = lad(), money = bankOf(L, curSaved()), at = +x.at;
  S.undo = { id: x.id, end: at, quitAt: S.quitAt, best: S.best, bestAck: S.bestAck, seen: S.seen, pig: S.pig, gd: S.gd, broken: S.pledge.broken, carry: L.carry, claimed: L.claimed, celebrated: L.celebrated };
  S.attempts = [...S.attempts, { start: S.quitAt, end: at, perDay: S.perDay, perCig: perCig() }].slice(-200); S.best = Math.max(S.best || 0, at - S.quitAt);
  S.resets = (S.resets || 0) + 1; S.quitAt = at; S.seen = 0; L.claimed = {}; L.celebrated = {}; L.carry = Math.round(money - curSaved() * (Number(L.ratio) || .5));
}
const farthest = () => Math.max(S.best || 0, el(), S.reach || 0); // 배지와 퀘스트의 장은 정리하기 전에 닿은 곳까지 그대로 둬요
const quiet = matchMedia('(prefers-reduced-motion:reduce)');
// 정원의 움직임: 처음에는 휴대폰의 동작 줄이기를 따르고, 나 탭에서 직접 고르면 그 선택을 따라요. 축하 화면 같은 다른 움직임은 늘 휴대폰 설정을 따라요.
const calm = () => S && typeof S.motion === 'boolean' ? !S.motion : quiet.matches;
const setCalm = () => document.documentElement.classList.toggle('calm', calm());
setCalm(); if (quiet.addEventListener) quiet.addEventListener('change', () => { setCalm(); if (S && S.quitAt && tab === 'me') renderMe(); });
let growing = false, pigBusy = false;
const wait = ms => new Promise(r => setTimeout(r, ms));
// 새싹: 체크한 날을 모두 더해서 자라요
function renderSprout() {
  if (growing) return;
  const g = sproutOf(checkDays()), on = checkedToday(), before = el() < 0;
  put('#plant', sproutSvg(g.n) + (on || before ? '' : '<span class="bub" style="top:' + ([44, 24][g.i] || 2) + '%">' + drop + '</span>') + (on ? '<span class="guest ' + guestToday() + '">' + guestSvg(guestToday()) + '</span>' : ''));
  put('#sproutCard', '<button class="wg-go' + (on || before ? ' off' : '') + '" data-act="sprout">' + (on ? CHECK + '체크했어요' : before ? '시작 전' : '오늘 체크') + '</button>');
}
const guestToday = () => guestOf(Math.floor(new Date(todayKey() + 'T12:00').getTime() / DAY));
const growRow = (list, i, art, small) => list.map((x, k) => '<li class="' + (k <= i ? 'on' : '') + (k === i ? ' now' : '') + '">' + art(x, k) + '<b>' + x[1] + '</b><small>' + small(x) + '</small></li>').join('');
const nextBar = (name, rest, p) => name ? '<div class="nx"><span>' + name + '</span><span>' + rest + '</span></div>' + barHtml(p) : '';
function openSprout() {
  const g = sproutOf(checkDays());
  $('#sgArt').innerHTML = sproutSvg(g.n); $('#sgT').textContent = g.name; $('#sgSub').textContent = '체크한 날 ' + num(g.n) + '일';
  $('#sgNext').innerHTML = nextBar(g.next, g.left + '일 남음', g.p);
  $('#sgAll').innerHTML = growRow(GROW, g.i, x => sproutSvg(x[0]), x => x[0] ? x[0] + '일' : '시작');
  $('#sgRuns').innerHTML = runRows('sprout'); openOv('#sproutSheet');
}
// 저금통: 안 피운 담배만큼의 담뱃값이 초원 바닥에 지폐와 동전으로 떨어져 있어요. 누르면 돼지 저금통으로 들어가요.
// S.pig는 넣은 개비 수예요. 돈을 하나씩 넣으므로 소수일 수 있어요.
const coins = () => coinsOf(gCigs(), S.pig, gWon(), perCig());
let laid = null, flying = 0;
function renderPig() {
  if (pigBusy || flying) return; if (S.pig > gCigs()) S.pig = gCigs(); // 시작 시각이나 흡연량을 고쳐 줄었을 때
  const c = coins(), g = pigOf(c.inside), rest = S.perDay ? (gCigs() + 1) / S.perDay * DAY - gTime() : 0;
  put('#pigArt', pigArt(g.i, g.p).replace(/pg\d+/g, 'pgHome')); renderGround(c.won); if (!pigAt.on) putPig(0);
  put('#pigCard', '<button class="wg-go coin' + (c.won ? '' : ' off') + '" data-act="coins">' + (c.won ? won(c.won) + ' 넣기' : perCig() ? left(rest).replace(/시간 .*/, '시간') + ' 뒤 +' + won(perCig()) : '저금통 보기') + '</button>');
}
function renderGround(w) {
  const first = !laid, old = laid || []; laid = layCash(old, pieces(w)); const box = $('#ground'), H = $('#sky').clientHeight;
  for (const o of [...box.children]) if (!laid.includes(o.__c)) o.remove();
  for (const x of laid) {
    if ([...box.children].some(o => o.__c === x)) continue;
    const [i, [l, t, deg]] = [x.i, SLOTS[x.slot]], [, bill, name, , , , d] = CASH[i], o = document.createElement('button'); o.__c = x; o.className = 'g-cash' + (first ? '' : ' new'); o.dataset.act = 'pick';
    o.style.cssText = 'left:' + l + '%;top:' + t + '%;z-index:' + Math.round(H * t / 100) + ';--r:' + deg + 'deg'; o.setAttribute('aria-label', name + (bill ? ' 지폐' : ' 동전') + ' 줍기');
    o.innerHTML = '<i style="width:' + (bill ? 54 : Math.round(d * 1.12)) + 'px">' + cashSvg(i) + '</i>'; box.append(o);
  }
  // 처음 한 번만, 누르면 된다고 알려 줘요
  const h = box.querySelector('.hint'), at = [...box.children].find(o => o.__c.slot === 0); if (S.picked || !at) { if (h) h.remove(); } else if (!h) at.insertAdjacentHTML('beforeend', '<span class="hint">눌러서 주워요</span>');
}
/* 돼지는 초원을 천천히 돌아다녀요. 자리는 그림 크기 가운데 발끝의 비율이에요. */
const pigAt = { x: .74, y: .9, on: false, next: 0, hold: 0 };
const depth = y => .84 + (y - .78) * 1.15; // 앞쪽에 있을수록 크게
function putPig(ms) {
  const o = $('#pigBox'), A = $('#sky'), W = A.clientWidth, H = A.clientHeight, w = o.offsetWidth, h = o.offsetHeight; if (!W || !h) return;
  $('#plant').style.zIndex = Math.round(H * .845);
  o.style.transition = ms ? 'transform ' + ms + 'ms linear' : 'none';
  o.style.transform = 'translate(' + (pigAt.x * W - w / 2).toFixed(1) + 'px,' + (pigAt.y * H - h).toFixed(1) + 'px) scale(' + depth(pigAt.y).toFixed(3) + ')';
  const z = Math.round(H * pigAt.y); if (ms) setTimeout(() => { if (pigAt.on) o.style.zIndex = z; }, ms / 2); else o.style.zIndex = z;
}
// 걷는 중에 멈출 때: 지금 보이는 자리를 그대로 자리로 삼아요
function stopPig(hold) {
  const o = $('#pigBox'), A = $('#sky').getBoundingClientRect(), r = o.getBoundingClientRect(); pigAt.hold = Date.now() + hold;
  if (pigAt.on && r.width) { pigAt.x = (r.left + r.width / 2 - A.left) / A.width; pigAt.y = (r.bottom - A.top) / A.height; pigAt.on = false; putPig(0); }
  o.classList.remove('walk', 'sniff');
}
const facing = left => $('#pigBox').classList.toggle('left', left);
const strolling = () => canMove() && S && S.quitAt && !document.hidden && !pigBusy && !flying && tourAt < 0 && !opened().length;
// 1초마다 불러요. 쉬는 시간이 끝났으면 다음 행동을 골라요.
function stroll() {
  const now = Date.now(), o = $('#pigBox'); if (!strolling()) { if (pigAt.on) stopPig(0); return; }
  if (pigAt.on || now < pigAt.next || now < pigAt.hold) return;
  const A = $('#sky').getBoundingClientRect(); if (A.bottom < 60 || A.top > innerHeight - 60) return;
  o.classList.remove('sniff'); const k = pigAt.idle ? 1 : Math.random(); pigAt.idle = k < .22;
  if (k < .12) { o.classList.add('sniff'); pigAt.next = now + 2300; return; }
  if (k < .22) { hop(); pigAt.next = now + 900; return; }
  // 갈 곳 여덟 군데를 골라 보고, 바닥의 돈을 덜 가리는 쪽으로 가요. 왼쪽으로 갈 때는 식물 뒤로 지나가요.
  const W = A.width, H = A.height, pw = o.offsetWidth / W * .55, ph = o.offsetHeight / H; let best = null;
  for (let n = 0; n < 8; n++) {
    const back = Math.random() < .28, x = back ? .16 + Math.random() * .26 : .5 + Math.random() * .34, y = back ? .775 + Math.random() * .02 : .79 + Math.random() * .17;
    const hid = (laid || []).filter(c => { const [l, t] = SLOTS[c.slot]; return Math.abs(l / 100 - x) < pw && t / 100 < y + .01 && t / 100 > y - ph; }).length, far = Math.hypot((x - pigAt.x) * W, (y - pigAt.y) * H), cost = hid * 3 + (far < 50 ? 2 : 0) + Math.random();
    if (!best || cost < best.cost) best = { x, y, far, cost };
  }
  const ms = Math.max(900, best.far / 34 * 1000); facing(best.x < pigAt.x); pigAt.x = best.x; pigAt.y = best.y; pigAt.on = true; o.classList.add('walk'); putPig(ms);
  const id = pigAt.id = {}; setTimeout(() => { if (pigAt.id !== id || !pigAt.on) return; pigAt.on = false; o.classList.remove('walk'); pigAt.next = Date.now() + 300 + Math.random() * 1700; }, ms);
}
// 돼지를 누르면 저금통을 열어요. 돼지에 가려진 돈을 눌렀으면 그 돈을 주워요.
function tapPig(b, e) {
  const m = e && e.clientX ? document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest('.g-cash')).find(Boolean) : null; if (m) return pickCash(m);
  if (pigBusy || flying) return; stopPig(1500); if (canMove()) hop(); openPig();
}
function openPig() {
  const c = coins(), g = pigOf(c.inside);
  $('#pgArt').innerHTML = pigArt(g.i, g.p); $('#pgT').textContent = won(c.inside); $('#pgSub').textContent = '담배 안 사고 모은 돈이에요. 진짜 돈은 아니에요.';
  $('#pgCash').innerHTML = cashOf(c.inside).map(([i, n]) => '<li aria-label="' + CASH[i][2] + (CASH[i][1] ? ' 지폐 ' : ' 동전 ') + n + (CASH[i][1] ? '장' : '개') + '">' + cashSvg(i) + '<b>×' + num(n) + '</b></li>').join('');
  $('#pgNext').innerHTML = nextBar(g.next, won(g.left) + ' 남음', g.p);
  $('#pgAll').innerHTML = growRow(PIGS, g.i, (x, k) => pigArt(k, k <= g.i ? .6 : 0), x => x[0] ? (x[0] / 1e4) + '만 원' : '시작');
  $('#pgRuns').innerHTML = runRows('pig'); openOv('#pigSheet');
}

/* ---------- 최고 기록과 지난 기록 ---------- */
const curRun = () => ({ start: S.quitAt, end: Date.now(), perDay: S.perDay, perCig: perCig(), grown: checkDays(), pig: coins().inside });
const runs = () => runList(S.attempts, curRun());
const lenText = ms => ms >= DAY ? num(ms / DAY) + '일' : ms >= HOUR ? num(ms / HOUR) + '시간' : Math.max(1, Math.floor(ms / MIN)) + '분';
const BEST = '<em class="best">최고</em>';
const plantName = n => sproutOf(n).name + (n ? ' ' + num(n) + '일' : '');
// 도전마다의 식물이나 저금통. 2.7.1 전의 도전에는 그림이 남아 있지 않아서 금연 일수만 보여 줘요.
function runRows(kind) {
  const L = runs(); if (L.length < 2) return '';
  return '<h3 class="run-h">지난 기록</h3><div class="group in">' + L.slice(0, 8).map(x => {
    const has = Number.isFinite(x.grown), art = !has ? '' : kind === 'pig' ? pigArt(pigOf(x.pig).i, pigOf(x.pig).p) : sproutSvg(x.grown);
    return '<div class="row run"><i class="run-a">' + art + '</i><span class="rt"><b>' + (!has ? '금연 ' + lenText(x.ms) : esc(kind === 'pig' ? won(x.pig) : plantName(x.grown))) + (x.best ? BEST : '') + '</b><small>' + (x.now ? '이번 도전 · ' : '') + fmtMD(x.start) + ' ~ ' + (x.now ? '오늘' : fmtMD(x.end)) + (has ? ' · 금연 ' + lenText(x.ms) : '') + '</small></span></div>';
  }).join('') + '</div>';
}
// 업데이트한 뒤 처음 연 날에 바뀐 내용을 오늘 탭 맨 위에 보여 줘요. 새로 시작한 사람에게는 보여 주지 않아요.
function renderNews() {
  const c = $('#newsCard'), on = showNews(S.news, S.newsDay, todayKey(), NEWS.v); c.hidden = !on; if (!on) return false;
  $('#vowCard').hidden = true;
  put('#newsCard', '<div class="nw-t"><b>이번에 바뀐 것</b><span>' + NEWS.v + '</span></div><ul>' + NEWS.items.slice(0, 3).map(x => '<li>' + icon(x[0]) + '<span>' + esc(x[1]) + '</span></li>').join('') + '</ul><div class="nw-b"><button class="btn small tinted" data-act="news">자세히</button><button class="btn small pri" data-act="newsOk">확인</button></div>');
  return true;
}
function newsOk() { S.news = NEWS.v; save(true); renderCheer(); renderBest(); }
function openNews() {
  $('#nwBody').innerHTML = NEWS.items.map(x => '<li>' + gl(icon(x[0])) + '<span class="rt"><b>' + esc(x[2]) + '</b><small>' + esc(x[3]) + '</small></span></li>').join('');
  openOv('#newsSheet'); if (S.news !== NEWS.v) newsOk();
}
// 최고 기록을 넘으면 오늘 탭 위쪽에 알려 줘요. 앱을 열자마자 시트를 띄우지 않으려고 카드로 보여 줘요.
let bestPop = 0;
function renderBest() {
  const c = $('#bestCard'), on = !renderNews() && beatBest(S.attempts, S.best, el()) && S.bestAck !== S.quitAt; c.hidden = !on; if (!on) return; $('#vowCard').hidden = true;
  put('#bestCard', gl(icon('trophy')) + '<span class="rt"><b>최고 기록 깼어요</b><small>전에는 ' + lenText(S.best) + ', 지금은 ' + lenText(el()) + '</small></span>' + CHEV);
  if (bestPop !== S.quitAt && tab === 'home' && !document.hidden) { bestPop = S.quitAt; track('best_record'); setTimeout(() => { if (!c.hidden && tab === 'home') confetti(c); }, 500); }
}
function openBest() {
  S.bestAck = S.quitAt; save(true); const L = runs(), last = L.filter(x => !x.now).sort((a, b) => b.ms - a.ms)[0];
  $('#beT').textContent = '금연 ' + lenText(el()); $('#beSub').textContent = '전에 세운 ' + lenText(S.best) + ' 기록을 깼어요';
  $('#beRuns').innerHTML = [[plantName(checkDays()), '식물', last && Number.isFinite(last.grown) ? '전 ' + plantName(last.grown) : ''], [won(coins().inside), '저금통', last && Number.isFinite(last.pig) ? '전 ' + won(last.pig) : '']].map(x => '<div><b>' + esc(x[0]) + '</b><span>' + x[1] + '</span>' + (x[2] ? '<small>' + esc(x[2]) + '</small>' : '') + '</div>').join('');
  openOv('#bestSheet'); PLATFORM.tap(); setTimeout(() => confetti($('#beIc')), 280); renderCheer(); renderBest();
}


/* 정원의 움직임. 움직임 줄이기를 켠 사람에게는 결과만 바로 보여 줘요. */
const canMove = () => !calm() && tab === 'home' && !!$('#sky').animate;
const spot = (o, x, y) => { const A = $('#sky').getBoundingClientRect(), r = o.getBoundingClientRect(); return [r.left - A.left + r.width * x, r.top - A.top + r.height * y]; };
function fly(html, cls, x, y, frames, opt) {
  const m = document.createElement('i'); m.className = 'fx-i ' + cls; m.innerHTML = html; m.style.left = x + 'px'; m.style.top = y + 'px'; $('#fx').append(m);
  const a = m.animate(frames, { fill: 'both', easing: 'cubic-bezier(.2,.7,.4,1)', ...opt }); a.onfinish = () => m.remove(); return a;
}
const TINT = ['#ffc53d', '#ff9db0', '#4fd6a0', '#6fc3ff'];
function burst(x, y, n, far) {
  for (let i = 0; i < n; i++) {
    const a = (i + Math.random() * .6) / n * 2 * Math.PI, r = far * (.65 + Math.random() * .5), dx = Math.cos(a) * r, dy = Math.sin(a) * r * .85;
    fly(spark, 'sp', x, y, [{ transform: 'translate(0,0) scale(.2)', opacity: 1 }, { transform: 'translate(' + dx * .85 + 'px,' + dy * .85 + 'px) scale(1.1) rotate(60deg)', opacity: 1, offset: .55 }, { transform: 'translate(' + dx + 'px,' + (dy + 12) + 'px) scale(0) rotate(120deg)', opacity: 0 }], { duration: 800 + Math.random() * 350 }).effect.target.style.color = TINT[i % 4];
  }
}
const rise = (text, x, y) => fly(esc(text), 'up1', x, y, [{ transform: 'translate(-50%,8px) scale(.7)', opacity: 0 }, { transform: 'translate(-50%,-10px) scale(1.08)', opacity: 1, offset: .22 }, { transform: 'translate(-50%,-18px) scale(1)', opacity: 1, offset: .75 }, { transform: 'translate(-50%,-34px) scale(1)', opacity: 0 }], { duration: 1500 });
async function showGarden() { const r = $('#sky').getBoundingClientRect(); if (r.top < -40 || r.bottom > innerHeight - 70) { window.scrollTo({ top: Math.max(0, r.top + scrollY - 90), behavior: 'smooth' }); await wait(420); } }
// 오늘 체크: 물을 주면 새싹이 쑥 자라요
async function growPlant(from) {
  const g0 = sproutOf(from), g = sproutOf(checkDays()), up = g.i > g0.i, end = () => { growing = false; if (S && S.quitAt) renderSprout(); };
  if (!canMove()) { end(); if (up) setTimeout(() => stageUp('sprout'), 400); return; }
  try {
    const b = $('#plant .bub'); if (b) b.remove();
    const go = $('#sproutCard .wg-go'); go.className = 'wg-go off'; go.innerHTML = CHECK + '체크했어요';
    await showGarden();
    const art = $('#plant .sprout'), [x, y] = spot(art, .5, .86), top = Math.max(74, y - art.getBoundingClientRect().height * .74), cx = Math.min($('#sky').clientWidth - 70, x + 62);
    fly(can, 'can', cx, top, [{ transform: 'translate(46px,-14px) rotate(8deg)', opacity: 0 }, { transform: 'translate(0,0) rotate(0)', opacity: 1, offset: .16 }, { transform: 'rotate(-34deg)', opacity: 1, offset: .32 }, { transform: 'rotate(-30deg)', opacity: 1, offset: .8 }, { transform: 'translate(30px,-10px) rotate(6deg)', opacity: 0 }], { duration: 1650, easing: 'ease-in-out' });
    await wait(480); PLATFORM.tap();
    for (let i = 0; i < 16; i++) { const sx = cx - 34 + Math.random() * 6, sy = top + 6, tx = x - 26 + Math.random() * 52, ty = y - 6 + Math.random() * 10; fly(drop, 'dr', sx, sy, [{ transform: 'scale(.5)', opacity: 0 }, { opacity: 1, offset: .12 }, { transform: 'translate(' + (tx - sx) * .7 + 'px,' + (ty - sy) * .45 + 'px) scale(1)', opacity: 1, offset: .55 }, { transform: 'translate(' + (tx - sx) + 'px,' + (ty - sy) + 'px) scale(.8)', opacity: 1, offset: .94 }, { transform: 'translate(' + (tx - sx) + 'px,' + (ty - sy) + 'px) scale(1.6,.3)', opacity: 0 }], { duration: 460 + Math.random() * 120, delay: i * 48, easing: 'cubic-bezier(.5,.1,.9,.7)' }); }
    await wait(980);
    $('#plant').__h = ''; $('#plant').innerHTML = sproutSvg(g.n);
    const s = $('#plant .sprout'); s.classList.add('grow'); const [px, py] = spot(s, .5, .42), over = Math.max(70, spot($('#plant .sway'), .5, 0)[1] - 16);
    burst(px, py, 16, 92); rise(up ? g.name + (hasEnd(g.name) ? '이' : '가') + ' 됐어요' : '하루만큼 컸어요', px, over); PLATFORM.tap();
    await wait(up ? 1100 : 1000);
  } catch (e) { console.warn('grow', e); }
  end(); if (up) stageUp('sprout'); setTimeout(sendReview, 700);
}
const hasEnd = w => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0; };
// 돈 하나가 떠올라 돼지 등의 구멍으로 들어가요. 지폐는 접혀서 들어가요.
function throwCash(m, wait0) {
  const k = m.__c.i, bill = CASH[k][1], art = m.querySelector('i'), [x, y] = spot(m, .5, .5), w = art.offsetWidth, h0 = w * (bill ? 32 / 68 : 1), [sx, sy] = spot($('#pigArt .slot'), .5, .5), h = bill ? w * .48 : h0, dx = sx - x, dy = sy - y - h / 2;
  const thin = 'scale(' + (bill ? (15 / w).toFixed(3) : '.34') + ',1)', lie = 'scaleY(.74) rotate(' + SLOTS[m.__c.slot][2] + 'deg)', full = 'inset(-4px)', high = Math.min(0, dy) - 34;
  const a = fly(cashSvg(k), 'mny', x, y, [{ transform: lie, clipPath: full }, { transform: 'translate(' + dx * .5 + 'px,' + high + 'px) rotate(' + (dx < 0 ? -10 : 10) + 'deg) scale(1.18)', offset: .46, clipPath: full, easing: 'cubic-bezier(.4,0,.6,1)' }, { transform: 'translate(' + dx + 'px,' + (dy - 6) + 'px) ' + thin, offset: .78, clipPath: full, easing: 'ease-in' }, { transform: 'translate(' + dx + 'px,' + (dy + h) + 'px) ' + thin, clipPath: 'inset(-4px -4px 100% -4px)' }], { duration: 720, delay: wait0 });
  a.effect.target.style.cssText += ';width:' + w + 'px;height:' + h0 + 'px;margin:' + -h0 / 2 + 'px 0 0 ' + -w / 2 + 'px'; m.remove();
  return a.finished.then(() => {
    const pig = $('#pigArt .pig'); PLATFORM.tap();
    pig.animate([{ transform: 'none' }, { transform: 'translateY(2px) scale(1.09,.9)' }, { transform: 'translateY(-5px) scale(.96,1.05)' }, { transform: 'none' }], { duration: 190 });
  }).catch(() => { });
}
const slotPop = text => { const [x, y] = spot($('#pigArt .slot'), .5, 0); rise(text, Math.max(46, Math.min($('#sky').clientWidth - 46, x)), Math.max(112, y - 14)); };
let stage0 = -1, dropAt = 0;
const trackDrop = () => { if (Date.now() - dropAt > 6e4) track('coin_drop'); dropAt = Date.now(); };
// 다 들어갔으면 화면을 맞추고, 새로 꾸밀 수 있게 됐으면 축하해요
function landed() {
  const up = pigOf(coins().inside).i > stage0; stage0 = -1; $('#pigArt').__h = ''; $('#pigCard').__h = ''; renderPig(); if (up) stageUp('pig'); setTimeout(sendReview, 700);
}
// 바닥의 돈 하나를 눌렀을 때
function pickCash(m) {
  if (pigBusy || !m.isConnected) return; const c = coins(), v = Math.min(CASH[m.__c.i][0], c.won); if (!(v > 0)) return renderPig();
  if (stage0 < 0) stage0 = pigOf(c.inside).i;
  // 화면이 닫혀도 기록이 남게 먼저 저장하고 움직임을 보여 줘요. 10원보다 적게 남으면 함께 넣어요.
  S.pig = c.won - v < 10 ? gCigs() : Math.min(gCigs(), +(S.pig + v / perCig()).toFixed(4)); S.picked = true; save(true); trackDrop(); laid = laid.filter(x => x !== m.__c); const h = $('#ground .hint'); if (h) h.remove();
  if (!canMove()) { m.remove(); landed(); return; }
  flying++; stopPig(2200); facing(spot(m, .5, .5)[0] < pigAt.x * $('#sky').clientWidth); $('#pigArt .pig').classList.add('happy');
  const now = coins(), g = pigOf(now.inside);
  setTimeout(() => throwCash(m, 0).then(() => {
    if (!S || !S.quitAt) { flying = 0; return; }
    slotPop('+' + won(v)); const q = $('#pigArt .heap'); if (q) q.innerHTML = heapSvg(g.p);
    if (!--flying) setTimeout(() => { if (!flying && !pigBusy && S && S.quitAt) landed(); }, 420);
  }), 0);
}
// 버튼: 바닥의 돈을 모두 넣어요
async function dropCoins() {
  if (pigBusy || flying) return; const c = coins(); if (!c.won) { if (canMove()) hop(); return openPig(); }
  const g0 = pigOf(c.inside), g = pigOf(c.inside + c.won), up = g.i > g0.i; stage0 = g0.i;
  S.pig = gCigs(); S.picked = true; save(true); trackDrop();
  if (!canMove()) { landed(); return; }
  pigBusy = true; const go = $('#pigCard .wg-go'); go.classList.add('off');
  try {
    stopPig(2500); await showGarden(); const h = $('#ground .hint'); if (h) h.remove();
    const pig = $('#pigArt .pig'), list = [...$('#ground').children].sort((a, b) => a.__c.i - b.__c.i), n = list.length, gap = 120, heap = $('#pigArt .heap'), T = n * gap + 600; laid = []; pig.classList.add('happy');
    list.forEach((m, i) => setTimeout(() => throwCash(m, 0).then(() => { if (heap) heap.innerHTML = heapSvg(up ? g0.p + (1 - g0.p) * (i + 1) / n : g0.p + (g.p - g0.p) * (i + 1) / n); }), i * gap));
    await wait(T + 180);
    const [px, py] = spot(pig, .5, .5); burst(px, py, 16, 80); slotPop('+' + won(c.won)); hop();
    await wait(up ? 900 : 800);
  } catch (e) { console.warn('coins', e); }
  pigBusy = false; if (!S || !S.quitAt) return; landed();
}
function hop() { const p = $('#pigArt .pig'); if (p && p.animate && !calm()) p.animate([{ transform: 'none' }, { transform: 'scale(1.08,.9)', offset: .18 }, { transform: 'translateY(-22px) rotate(-4deg)', offset: .5 }, { transform: 'translateY(0) scale(1.08,.92)', offset: .82 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' }); }
// 새 단계가 됐을 때: 큰 그림과 색종이
function stageUp(kind) {
  if (!S || !S.quitAt || opened().length || tourAt >= 0) return;
  const pig = kind === 'pig', g = pig ? pigOf(coins().inside) : sproutOf(checkDays());
  $('#upArt').innerHTML = pig ? pigArt(g.i, .6) : sproutSvg(g.n);
  $('#upT').textContent = pig ? g.name + (g.i === 7 ? '가 됐어요' : hasEnd(g.name) ? '이 생겼어요' : '가 생겼어요') : g.name + (hasEnd(g.name) ? '이' : '가') + ' 됐어요';
  $('#upSub').textContent = pig ? won(coins().inside) + '을 넣었어요' : '체크한 날 ' + num(g.n) + '일';
  openOv('#upSheet'); PLATFORM.tap(); setTimeout(() => confetti($('#upArt')), 280);
}
function confetti(o) {
  if (quiet.matches || !o.animate) return; const r = o.getBoundingClientRect(), box = document.createElement('div'); box.className = 'conf'; document.body.append(box);
  for (let i = 0; i < 44; i++) {
    const m = document.createElement('i'), a = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = 150 + Math.random() * 190, dx = Math.cos(a) * v, dy = Math.sin(a) * v, spin = (Math.random() - .5) * 900;
    m.style.cssText = 'left:' + (r.left + r.width / 2) + 'px;top:' + (r.top + r.height * .6) + 'px;background:' + TINT[i % 4] + (i % 3 ? '' : ';border-radius:50%;height:9px'); box.append(m);
    m.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + dx * .8 + 'px,' + dy + 'px) rotate(' + spin * .5 + 'deg)', opacity: 1, offset: .35, easing: 'cubic-bezier(.4,0,.8,.6)' }, { transform: 'translate(' + dx * 1.15 + 'px,' + (dy + 420) + 'px) rotate(' + spin + 'deg)', opacity: 0 }], { duration: 1700 + Math.random() * 900, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' });
  }
  setTimeout(() => box.remove(), 2800);
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') $$('.conf').forEach(o => o.remove()); });

/* ---------- 미래의 나에게 쓰는 편지 ---------- */
const ENV = '<svg class="env" viewBox="0 0 64 48" aria-hidden="true"><rect x="3" y="7" width="58" height="38" rx="6" fill="#ffe3b8"/><path d="M4 42 26 25M60 42 38 25" stroke="#e8bd80" stroke-width="2.4" stroke-linecap="round"/><path class="flap" d="M4.5 9.5 28 28q4 3 8 0L59.5 9.500Q58 7 55 7H9Q6 7 4.5 9.500Z" fill="#ffd08a" stroke="#e8bd80" stroke-width="2" stroke-linejoin="round"/><circle class="seal" cx="32" cy="27" r="6.5" fill="#0a7a4f"/><path class="seal" d="M32 30.500v-4M32 27.500q-3.5 0-3.5-3 3.5 0 3.5 3ZM32 26.500q3.5 0 3.5-3-3.5 0-3.5 3Z" fill="#a5f3d1" stroke="#a5f3d1" stroke-width=".8"/></svg>';
const dayWord = l => { const d = daysLeft(l, Date.now()); return d <= 0 ? '오늘' : d === 1 ? '내일' : d + '일 뒤'; };
let ltDay = 7, ltDraft = '', mailId = '', ltDel = '';
function renderLetterCard() {
  const c = $('#letterCard'), a = arrived(S.letters, Date.now())[0], first = !S.letters.length && !S.letterHide; c.hidden = !(a || first) || el() < 0; if (c.hidden) return;
  c.classList.toggle('new', !!a);
  put('#letterCard', a ? '<button class="mail-in" data-act="letterRead" data-id="' + a.id + '">' + ENV + '<span class="rt"><b>' + a.days + '일 전에 쓴 편지가 열렸어요</b><small>' + fmtDay(a.at) + '에 썼어요</small></span>' + CHEV + '</button>'
    : '<div class="mail-in">' + ENV + '<span class="rt"><b>일주일 뒤에 볼 편지</b><small>지금 심정을 적어 둬요</small></span><button class="btn small tinted" data-act="letterNew">쓰기</button><button class="x" data-act="letterHide" aria-label="닫기">×</button></div>');
}
function openLetter() {
  const free = freeLetters(S.letters, Date.now()); if (!free.length) { openBox(); return; }
  if (!free.includes(ltDay)) ltDay = free[0]; $('#ltText').value = ltDraft; renderLetter(); openOv('#letterSheet');
}
function renderLetter() {
  const free = freeLetters(S.letters, Date.now()), at = new Date(letterOpenAt(Date.now(), ltDay));
  $('#ltDays').innerHTML = LETTER_DAYS.map(d => '<button role="tab" data-act="ltDay" data-t="' + d + '" aria-selected="' + (d === ltDay) + '"' + (free.includes(d) ? '' : ' disabled') + '>' + d + '일 뒤</button>').join('');
  $('#ltDate').textContent = fmtDay(at.getTime()) + ' ' + WD[at.getDay()] + '요일에 열려요'; $('#ltGo').disabled = !$('#ltText').value.trim();
  $('#ltStart').innerHTML = STARTS.map((s, i) => '<button class="chip" data-act="ltStart" data-i="' + i + '">' + esc(s.trim()) + '</button>').join('');
  const al = alList().some(a => a.id === 'letter'); $('#ltAlarm').hidden = !al;
  if (al) $('#ltAlarm').innerHTML = '<label class="row"><span class="rt">열리는 날 알림</span><input type="checkbox" class="sw" data-al="letter"' + (S.alarm.on.letter ? ' checked' : '') + '></label>';
}
function sealLetter() {
  const text = $('#ltText').value; if (!text.trim() || !freeLetters(S.letters, Date.now()).includes(ltDay)) return;
  const l = letterOf(text, ltDay, Date.now()); S.letters = [...S.letters, l].slice(-100); ltDraft = ''; save(true); track('letter_write', { days: ltDay });
  closeOv('#letterSheet'); renderAll(); syncPushSoon(); toast(fmtDay(l.open) + '에 열려요'); sendOff();
}
// 봉한 편지가 화면 위로 날아가요
function sendOff() {
  if (quiet.matches || !document.body.animate) return; const m = document.createElement('div'); m.className = 'off-mail'; m.innerHTML = ENV; document.body.append(m);
  m.animate([{ transform: 'translate(-50%,40px) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,0) scale(1)', opacity: 1, offset: .28 }, { transform: 'translate(-50%,0) scale(1.04) rotate(-3deg)', opacity: 1, offset: .5 }, { transform: 'translate(20vw,-70vh) scale(.3) rotate(24deg)', opacity: 0 }], { duration: 1500, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'both' }).onfinish = () => m.remove();
}
function readLetter(id) {
  const l = S.letters.find(x => x.id === id); if (!l || l.open > Date.now()) return; const fresh = !l.read; mailId = id;
  if (fresh) { l.read = Date.now(); save(true); track('letter_open', { days: l.days }); syncAlarm(); }
  $('#mlT').textContent = l.days + '일 전에 쓴 편지'; if (!fresh) $('#mlT').textContent = fmtDay(l.at) + '에 쓴 편지';
  $('#mlArt').innerHTML = ENV; $('#mlArt').classList.toggle('go', fresh); $('#mlArt').hidden = !fresh;
  $('#mlDate').textContent = fmtDate(l.at); $('#mlText').textContent = l.text;
  // 편지를 쓴 뒤로 달라진 것
  const to = Math.min(Date.now(), l.open), ck = S.checkins.filter(k => { const t = new Date(k + 'T12:00').getTime(); return t >= l.at - DAY / 2 && t <= to; }).length, ok = C.filter(x => x.outcome === 'resisted' && x.at >= l.at && x.at <= to).length;
  $('#mlSince').innerHTML = [['+' + won(wonIn(wonRuns(), l.at, to)), '그동안 아낀 돈'], [ck + '일', '체크'], [ok + '번', '참음']].map(x => '<div><b>' + esc(x[0]) + '</b><span>' + x[1] + '</span></div>').join('');
  $('#mlReply').hidden = !freeLetters(S.letters, Date.now()).length;
  closeOv('#boxSheet'); openOv('#mailSheet'); if (fresh) renderHome();
}
function renderBox() {
  const now = Date.now(), W = waiting(S.letters, now), A = arrived(S.letters, now), R = readOnes(S.letters);
  const wd = l => { const d = new Date(l.open); return fmtDay(l.open) + ' ' + WD[d.getDay()] + '요일'; }, del = l => '<button class="x' + (ltDel === l.id ? ' arm' : '') + '" data-act="letterDel" data-id="' + l.id + '" aria-label="편지 지우기">' + (ltDel === l.id ? '지우기' : '×') + '</button>';
  $('#bxBody').innerHTML = (A.length + W.length ? '<div class="group in">' + A.map(l => '<button class="row tap" data-act="letterRead" data-id="' + l.id + '">' + gl(icon('mail')) + '<span class="rt"><b>' + l.days + '일 전에 쓴 편지</b><small>열렸어요</small></span><span class="go">읽기</span></button>').join('') +
    W.map(l => { const p = 1 - (l.open - now) / (l.open - l.at); return '<div class="row">' + gl(icon('lock'), 'off') + '<span class="rt"><b>' + wd(l) + '</b><small>' + dayWord(l) + ' 열려요</small>' + barHtml(p) + '</span>' + del(l) + '</div>'; }).join('') + '</div>' : '<p class="cap center" style="padding:26px 0 6px">기다리는 편지가 없어요.</p>') +
    (R.length ? '<h3 class="ch-h">읽은 편지</h3><div class="group in">' + R.map(l => '<div class="row"><button class="rt" data-act="letterRead" data-id="' + l.id + '"><b>' + fmtDay(l.at) + '에 쓴 편지</b><small class="one">' + esc(l.text) + '</small></button>' + del(l) + '</div>').join('') + '</div>' : '');
  $('#bxNew').hidden = !freeLetters(S.letters, now).length;
}
function openBox() { ltDel = ''; renderBox(); openOv('#boxSheet'); }
function delLetter(id) {
  if (ltDel !== id) { ltDel = id; renderBox(); setTimeout(() => { if (ltDel === id) { ltDel = ''; if (S && !$('#boxSheet').hidden) renderBox(); } }, 4000); return; }
  ltDel = ''; S.letters = S.letters.filter(l => l.id !== id); save(true); renderBox(); renderHome(); syncPushSoon();
}

/* ---------- 주간 리포트 ---------- */
let wkBack = 0;
const wonRuns = () => [...past().runs.map(r => ({ start: r.start, end: r.end, perDay: r.won / Math.max(1e-9, (r.end - r.start) / DAY), perCig: 1 })), { start: S.quitAt, end: Date.now(), perDay: S.perDay, perCig: perCig() }];
const weekReport = back => report({ list: C, state: dayStates(), runs: wonRuns(), first: firstStart(), now: Date.now() }, back);
const newWeek = () => unreadWeek(firstStart(), S.weekSeen, Date.now());
const cravText = r => r.diff === null ? '담배 생각 ' + r.n + '번' : r.diff < 0 ? '담배 생각이 ' + -r.diff + '번 줄었어요' : r.diff > 0 ? '담배 생각이 ' + r.diff + '번 늘었어요' : '담배 생각이 지난주와 같아요';
function renderWeekCard() {
  const c = $('#weekCard'); c.hidden = !newWeek(); if (c.hidden) return;
  const r = weekReport(1), top = Math.max(1, ...r.days.map(d => d.n));
  put('#weekCard', '<span class="mini7" aria-hidden="true">' + r.days.map(d => '<i style="height:' + Math.round(14 + 86 * d.n / top) + '%"' + (d.n ? '' : ' class="no"') + '></i>').join('') + '</span><span class="rt"><em>' + fmtMD(r.from) + ' ~ ' + fmtMD(r.to) + '</em><b>지난주 리포트</b><small>' + esc(r.n || r.prev && r.prev.n ? cravText(r).replace('지난주', '전주') : '담배 없는 날 ' + r.free + '일') + '</small></span>' + CHEV);
}
const HT = ['밤 12시~새벽 4시', '새벽 4시~아침 8시', '아침 8시~낮 12시', '낮 12시~오후 4시', '오후 4시~저녁 8시', '저녁 8시~밤 12시'];
function renderWeek() {
  const max = weeksSince(firstStart(), Date.now()); wkBack = Math.max(0, Math.min(max - 1, wkBack));
  if (tab === 'log' && sub === 'week' && wkBack === 1 && newWeek()) { S.weekSeen = newWeek(); save(true); track('week_open'); setTimeout(() => { if (S && S.quitAt) { renderHome(); syncAlarm(); } }, 0); }
  const r = weekReport(wkBack), pv = r.prev, was = r.back ? '전주' : '지난주', delta = (a, b, unit) => !pv ? '' : a === b ? was + '와 같음' : was + '보다 ' + (a > b ? '+' : '-') + unit(Math.abs(a - b));
  const dl = ['월', '화', '수', '목', '금', '토', '일'], day = v => v + '일', cell = (v, t, d) => '<div><b>' + esc(v) + '</b><span>' + t + '</span>' + (d ? '<small>' + esc(d) + '</small>' : '') + '</div>';
  const al = PLATFORM.alarms && alList().some(a => a.id === 'risk') && !S.alarm.on.risk && r.peak.length;
  put('#weekBox', '<section class="card"><div class="wk-h"><button class="prev" data-act="wkMove" data-d="1" aria-label="이전 주"' + (wkBack >= max - 1 ? ' disabled' : '') + '>' + CHEV + '</button><p><b>' + (r.back ? r.back === 1 ? '지난주' : r.back + '주 전' : '이번 주') + '</b><small>' + fmtDay(r.from) + ' ~ ' + fmtDay(r.to) + '</small></p><button data-act="wkMove" data-d="-1" aria-label="다음 주"' + (wkBack ? '' : ' disabled') + '>' + CHEV + '</button></div>' +
    '<div class="week">' + r.days.map((d, i) => '<span class="wd ' + (d.s || 'no') + (!r.back && i === r.len - 1 ? ' td' : '') + '" role="img" aria-label="' + dl[i] + '요일 ' + (DAYST[d.s] || '아직') + '"><em>' + dl[i] + '</em><i>' + (DMARK[d.s] || '') + '</i></span>').join('') + '</div>' +
    '<div class="stats">' + cell(won(r.won), '아낀 돈', delta(r.won, pv ? pv.won : 0, won)) + cell(day(r.free), '담배 없는 날', delta(r.free, pv ? pv.free : 0, day)) + cell(day(r.checked), '체크', delta(r.checked, pv ? pv.checked : 0, day)) + '</div></section>' +
    '<section class="card"><h3>담배 생각</h3><p class="headline">' + num(r.n) + '번<small>' + esc(!pv ? '' : r.diff ? was + '보다 ' + Math.abs(r.diff) + '번 ' + (r.diff < 0 ? '줄었어요' : '늘었어요') : was + '와 같아요') + '</small></p>' +
      (r.n || pv && pv.n ? pairs(r.days.map((d, i) => ({ label: dl[i], a: pv ? pv.days[i].n : null, b: d.n, tip: dl[i] + '요일 ' + (pv ? was + ' ' + pv.days[i].n + '번, ' : '') + (r.back ? '이 주 ' : '이번 주 ') + d.n + '번' }))) + (pv ? '<div class="legend"><span><i style="background:var(--prev)"></i>' + was + '</span><span><i style="background:var(--g)"></i>' + (r.back ? '이 주' : '이번 주') + '</span></div>' : '') : '') + '</section>' +
    (r.peak.length ? '<section class="card"><h3>담배가 가장 당긴 시간</h3><p class="headline sm">' + r.peak.map(i => HT[i]).join('<br>') + '</p>' + columns(r.hour.map((v, i) => ({ ok: v, label: i * 4 + '시', tip: HB[i] + ' ' + v + '번' })), { hot: r.peak }) +
      (r.trig ? '<div class="wk-t"><b>' + esc(TN[r.trig.k]) + ' ' + r.trig.n + '번</b>' + (S.plans[r.trig.k] ? '<span>' + esc(S.plans[r.trig.k]) + '</span>' : '') + '</div>' : '') + (al ? '<button class="btn wide tinted" data-act="alAsk">이 시간 전에 알림 받기</button>' : '') + '</section>' : ''));
}

// 최근 7일: 피운 날, 체크한 날, 담배 없이 지낸 날
const DAYST = { sm: '피운 날', ck: '체크한 날', fr: '담배 없는 날', no: '기록 없음' };
function dayStates() {
  const smoked = new Set(C.filter(x => x.outcome === 'smoked').map(x => dayKey(x.at))), checked = new Set(S.checkins);
  return t0 => { const k = dayKey(t0), f = dayFree(t0); return f === null ? '' : smoked.has(k) ? 'sm' : checked.has(k) && f ? 'ck' : f ? 'fr' : 'no'; };
}
const dayStart = (back = 0) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - back); return d.getTime(); };
const DMARK = { sm: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8l8 8M16 8l-8 8"/></svg>', ck: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17.5 19.5 7.5"/></svg>' };
function weekHtml() {
  const st = dayStates(); return Array.from({ length: 7 }, (_, i) => { const t = dayStart(6 - i), s = st(t) || 'no', d = new Date(t); return '<span class="wd ' + s + (i === 6 ? ' td' : '') + '" role="img" aria-label="' + d.getDate() + '일 ' + DAYST[s] + '"><em>' + (i === 6 ? '오늘' : WD[d.getDay()]) + '</em><i>' + (DMARK[s] || '') + '</i></span>'; }).join('');
}

/* 동기부여 문구: 고른 맛의 문구를 볼 때마다 하나씩 보여 줘요. 한 바퀴를 다 돌기 전에는 같은 문구가 나오지 않아요 */
let cheerCur = '', cheerTab = 'all';
function cheerCtx() {
  const P = S.pledge, tt = topTrigger();
  return {
    e: el(), perDay: S.perDay, price: S.price, perPack: S.perPack, pastN: 0, pastWon: 0, tone: S.notify.tone, now: Date.now(), hour: new Date().getHours(), wd: new Date().getDay(), coins: coins().won > 0,
    resisted: okCount(gLogs()), logged: gLogs().length,
    cravDrop: (cd => cd.pct > 0 ? cd : null)(cravDrop()), checkStreak: checkStreak(),
    vows: {
      reasons: S.reasons, note: S.note, reward: nextReward(lad()),
      pledge: P.amount > 0 && P.holder ? { amount: P.amount, until: P.until, broken: P.broken } : null,
      riskPlan: tt && S.plans[tt] ? S.plans[tt] : ''
    }
  };
}
const PEPPER = '<svg viewBox="0 0 20 20" aria-hidden="true"><path class="b" d="M12.8 5.6c2.7.5 4 2.7 3.3 5.5C15 15.4 10 18 3.3 17.6c-.9 0-1-1.1-.2-1.4 3.2-1.1 5-2.9 5.6-6 .5-2.9 1.9-5.1 4.1-4.6z"/><path class="s" d="M13 5.8c.2-1.7 1-2.9 2.6-3.5"/></svg>';
const HEAT = { hot: 3, mid: 2, mild: 1 };
const heat = t => '<span class="heat">' + [1, 2, 3].map(i => '<i' + (i <= HEAT[t] ? ' class="on"' : '') + '>' + PEPPER + '</i>').join('') + '</span>';
function renderCheer() {
  const list = flavorPool(cheerCtx()), t = toneOf(S.notify.tone), card = $('#vowCard'); let c = list.find(x => x.id === cheerCur);
  if (!c) { const n = nextLine(list, S.said); c = n.line; if (c) { S.said = n.seen; cheerCur = c.id; save(); } }
  card.hidden = !c; if (!c) return;
  card.className = 'card cheer ' + t; put('#vowCard', '<span class="q">' + esc(c.text) + '</span>' + heat(t)); card.setAttribute('aria-label', c.text + ' 누르면 다른 문구가 나와요');
}
async function readInbox() {
  try { const c = await caches.open('inbox-v1'); const r = await c.match('/__inbox'); return r ? await r.json() : []; } catch (e) { return []; }
}
const SAMPLE = { hot: '한 대만 같은 소리 하고 있네.', mid: '한 대만요? 한 대만 피운 적 없잖아요.', mild: '많이 힘들죠? 조금만 있으면 지나가요.' };
async function renderCheerSheet() {
  const now = toneOf(S.notify.tone), list = cheerPool(cheerCtx()).filter(c => !c.tone);
  $('#chSeg').hidden = TOSS; $('#chSeg').innerHTML = segHtml([['all', '문구 맵기'], ['inbox', '받은 알림']], cheerTab, 'chTab');
  $('#chTone').hidden = cheerTab !== 'all';
  $('#chTone').innerHTML = Object.keys(TONES).map(k => '<button class="tone ' + k + '" role="radio" data-act="tone" data-v="' + k + '" aria-checked="' + (now === k) + '">' + heat(k) + '<span class="rt"><b>' + TONES[k] + '</b><small>' + SAMPLE[k] + '</small></span><i class="ck">' + CHECK + '</i></button>').join('');
  if (cheerTab === 'all') {
    $('#chBody').innerHTML = Object.entries(CHEER_CATS).map(([k, name]) => {
      const items = list.filter(c => c.cat === k);
      return items.length ? '<h3 class="ch-h">' + esc(name) + '</h3><ul class="ch-list">' + items.map(c => '<li>' + esc(c.text) + '</li>').join('') + '</ul>' : '';
    }).join('');
  } else {
    const box = await readInbox();
    $('#chBody').innerHTML = box.length ? '<ul class="ch-list">' + box.map(x => '<li><span class="ib-t">' + esc(fmtShort(x.at) + ' · ' + x.title) + '</span>' + esc(x.body) + '</li>').join('') + '</ul>' : '<p class="cap" style="padding:20px 0">아직 받은 알림이 없어요.</p>';
  }
}

/* ---------- 비흡연자 체크 ---------- */
const todayKey = () => dayKey(Date.now());
const checkedToday = () => S.checkins.includes(todayKey());
function checkStreak() {
  const set = new Set(gardenKeys(S.checkins, garden())); let n = 0, t = new Date(); t.setHours(12, 0, 0, 0);
  if (!set.has(dayKey(t.getTime()))) t = new Date(t.getTime() - DAY);
  while (set.has(dayKey(t.getTime()))) { n++; t = new Date(t.getTime() - DAY); }
  return n;
}
function maxCheckStreak() {
  const ks = [...new Set(S.checkins)].sort(); let best = 0, run = 0, prev = null;
  for (const k of ks) { const t = new Date(k + 'T12:00').getTime(); run = prev !== null && Math.round((t - prev) / DAY) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = t; }
  return best;
}
function checkin() {
  if (checkedToday() || el() < 0) return;
  const from = checkDays(); S.checkins.push(todayKey()); S.checkins = S.checkins.slice(-1000); save(true);
  PLATFORM.tap(); growing = true;
  renderAll(); checkBadges(); afterStars(); syncPushSoon(); syncAlarm();
  growPlant(from);
  if (S.fr.on) frSend('check').catch(() => { });
  track('daily_check', { total: checkDays() });
  // 시작하고 2주가 지난 뒤에도 기록하는지: 14일째부터 일주일 안의 첫 체크를 한 번만 세요
  if (S.since && Date.now() - S.since >= 13 * DAY && Date.now() - S.since < 21 * DAY) trackOnce('check_day14');
  if ([7, 14, 30].includes(checkStreak())) askReview();
}

/* ---------- 보상 ---------- */
function lad() {
  if (!S.ladder || !S.ladder.items) S.ladder = blankLadder(daily(), 0.5);
  const L = S.ladder;
  L.claimed = L.claimed || {}; L.celebrated = L.celebrated || {};
  for (const s of STEPS) if (!L.items[s.id]) L.items[s.id] = { name: '', price: defaultPrice(s, daily(), L.ratio || 0.5) };
  return L;
}
const ladSt = () => ladderState(lad(), Math.max(0, el()), gWon(), daily());
const pot = () => potOf(lad(), gWon());
const buyByName = name => BUYS.find(b => b.name === name);
const stepIcon = x => { const b = x.name && buyByName(x.name); return b ? buyIcon(b.id) : icon('gift'); };
const movedNow = () => movedSum(S.moves.filter(m => m.at >= garden().at));
const unmoved = () => Math.max(0, Math.round(gWon()) - movedNow());

function renderReward() {
  const e = Math.max(0, el()), ds = daily(), hz = HORIZONS.find(x => x.id === horizon), at = e + hz.days * DAY;
  const money = cigsIn(Math.max(0, gTime()) + hz.days * DAY, S.perDay) * perCig();
  $('#mLbl').textContent = hz.days ? '지금처럼 안 피우면' : again() ? '마지막으로 피운 뒤 아낀 돈' : '지금까지 아낀 돈';
  $('#mBig').innerHTML = num(money) + '<em>원</em>';
  renderNextCig();
  renderMoneyChart(e, at, money);
  $('#mSeg').innerHTML = segHtml(HORIZONS.map(h => [h.id, h.label]), horizon, 'horizon');
  // 살 수 있는 것은 하나만: 지금은 다음 목표, 나중을 고르면 그때 살 수 있는 것 가운데 가장 큰 것
  const nf = hz.days ? null : nextTarget(money), b = nf ? null : basket(money, 1)[0];
  $('#mBuy').innerHTML = nf ? '<li class="next">' + gl(buyIcon(nf.id), 'off') + '<span class="rt"><b>' + esc(nf.name) + '</b><small>' + esc(won(nf.price - money) + ' 더 모으면' + (ds > 0 ? ' · ' + Math.ceil((nf.price - money) / ds) + '일 뒤' : '')) + '</small>' + barHtml(money / nf.price) + '</span></li>'
    : b ? '<li>' + gl(buyIcon(b.id)) + '<span class="rt"><b>' + esc(b.name + (b.k > 1 ? ' ' + b.k + b.unit : '')) + '</b></span><span class="val">' + esc(won(b.price * b.k)) + '</span></li>' : '';
  renderReceipt();
  // 나에게 주는 보상: 지금 받을 것과 다음 것만
  const L = lad(), all = ladSt(), nx = all.find(x => !x.done && !x.ready), few = all.filter(x => x.ready || x === nx);
  $('#ladder').innerHTML = (more.lad ? all : few.length ? few : all.slice(-1)).map(x => {
    const rt = '<b>' + esc(x.name || x.label + ' 보상') + '</b><small>' + esc((x.name ? x.label + ' · ' : '') + won(x.price)) + '</small>' + (x.name && !x.done && !x.ready ? barHtml(stepPart(x)) : '');
    if (x.ready && x.name) return '<div class="row">' + gl(stepIcon(x)) + '<button class="rt" data-act="step" data-id="' + x.id + '">' + rt + '</button><button class="btn small pri" data-act="claim" data-id="' + x.id + '">샀어요</button></div>';
    if (x.done) return '<div class="row done">' + gl(CHECK_IC, '') + '<span class="rt">' + rt + '</span><span class="val">' + esc(fmtMD(L.claimed[x.id])) + ' 받음</span></div>';
    return '<button class="row tap" data-act="step" data-id="' + x.id + '">' + gl(stepIcon(x), x.name ? '' : 'off') + '<span class="rt">' + rt + '</span>' + (x.name ? '<span class="val">' + (Number.isFinite(x.daysLeft) ? x.daysLeft + '일 뒤' : '') + '</span>' : '<span class="go">고르기</span>') + CHEV + '</button>';
  }).join('') + moreRow('lad');
  $('#potTxt').textContent = '보상으로 쓸 돈 ' + won(pot()); $('#ladRt').hidden = !more.lad;
  if (document.activeElement !== $('#ladRatio')) $('#ladRatio').value = String(L.ratio);
  // 앱 밖에서 받는 혜택: 한 줄로 접어 둬요
  const B = BENEFITS.filter(b => !(TOSS && b.noToss));
  $('#benefits').innerHTML = '<button class="row tap fold" data-act="more" data-k="ben" aria-expanded="' + more.ben + '">' + gl(icon('gift')) + '<span class="rt"><b>금연하면 받는 혜택</b></span><span class="val">' + B.length + '개</span>' + CHEV + '</button>' + (!more.ben ? '' : B.map(b => {
    const s = benefitState(b, e);
    return '<button class="row tap" data-act="benefit" data-id="' + b.id + '">' + gl(icon(b.icon), s.ready ? '' : 'off') + '<span class="rt"><b>' + esc(b.title) + '</b><small>' + esc(b.sub) + '</small></span>' + (s.ready ? '' : '<span class="val">D-' + s.left + '</span>') + CHEV + '</button>';
  }).join(''));
  const done = (S.rewardsDone || []).filter(x => x.at >= garden().at);
  $('#rwDone').hidden = !done.length || !more.lad; $('#rwDone').innerHTML = doneRows(done);
}
// 받은 보상: 보상 탭에는 마지막으로 피운 뒤의 것만, 누적 기록에는 모두
function doneRows(done) {
  return '<div class="row"><span class="rt"><b>받은 보상</b></span><span class="val">' + esc(won(done.reduce((a, x) => a + (x.price || 0), 0))) + '</span></div>' + done.slice().reverse().map(x => '<div class="row"><span class="rt"><b>' + esc(x.name) + '</b><small>' + esc(fmtDay(x.at)) + '</small></span><span class="val">' + esc(won(x.price)) + '</span></div>').join('');
}
/* 영수증: 보상 탭을 열고 영수증이 보이면 한 번 출력해요. 누르면 다시 출력해요. */
let rcAt = Date.now(), rcDone = false;
// 숫자로 만드는 막대 무늬. 읽는 기계로 찍어도 아무 뜻이 없어요
function barcode(s) {
  let x = 0, h = ''; const W = [[2, 1, 1, 3], [1, 2, 3, 1], [3, 1, 1, 2], [1, 1, 2, 3], [2, 2, 1, 2], [1, 3, 2, 1], [3, 2, 1, 1], [1, 1, 3, 2], [2, 3, 1, 1], [1, 2, 1, 3]];
  const bar = (w, gap) => { h += '<rect x="' + x + '" width="' + w + '" height="40"/>'; x += w + gap; };
  bar(1, 1); bar(1, 2); for (const c of s) { const w = W[+c]; bar(w[0], w[1]); bar(w[2], w[3]); } bar(1, 1); bar(1, 0);
  return '<svg class="rc-bar" viewBox="0 0 ' + x + ' 40" preserveAspectRatio="none" aria-hidden="true">' + h + '</svg>';
}
function renderReceipt() {
  const n = gCigs(), hide = !n; $('#receipt').hidden = $('#rcH').hidden = hide; $('#moveRow').innerHTML = rowBtn('move', 'won', '저축 계좌로 옮긴 돈', '', won(movedNow())); $('#moveRow').hidden = hide && !S.moves.length; if (hide) return;
  const d = new Date(rcAt), no = toDateInput(rcAt).replace(/-/g, '') + String(Math.max(0, Math.floor(gTime() / DAY))).padStart(4, '0'), kv = (k, v, c) => '<span class="rc-kv' + (c ? ' ' + c : '') + '"><span>' + k + '</span><span>' + v + '</span></span>';
  put('#rcPaper', '<b class="rc-t">영 수 증</b><span class="rc-c">노담 · 안 산 담배</span>' + kv('발행', fmtDot(rcAt) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds())) + kv('기간', fmtDot(garden().at) + ' ~ ' + fmtDot(rcAt).slice(5)) +
    '<span class="rc-l"></span><span class="rc-g hd"><span>품목</span><span>단가</span><span>수량</span><span>금액</span></span><span class="rc-l"></span>' +
    '<span class="rc-g"><span>담배 1개비</span><span>' + num(Math.round(perCig())) + '</span><span>' + num(n) + '</span><span>' + num(gWon()) + '</span></span><span class="rc-l"></span>' +
    kv('갑으로 치면', (n / (S.perPack || 20)).toFixed(1) + '갑') + kv('아낀 시간', mins(n * CIG_MIN)) + '<span class="rc-l"></span>' + kv('합계', won(gWon()), 'tot') + kv('낸 돈', '0원') + '<span class="rc-l"></span>' + barcode(no) + '<span class="rc-c sm">' + no.replace(/(\d{4})(?=\d)/g, '$1 ') + '</span><span class="rc-c">안 사 주셔서 고맙습니다</span>');
}
function printReceipt() {
  rcDone = true; rcAt = Date.now(); renderReceipt(); const p = $('#rcPaper'); p.classList.remove('wait'); if (quiet.matches || !p.animate) return;
  // 한 줄씩 밀려 나오는 것처럼 글자 한 줄 높이만큼 끊어서 움직여요
  const line = Math.max(8, Math.round(p.offsetHeight / 15)); p.getAnimations().forEach(x => x.cancel()); p.animate([{ transform: 'translateY(-101%)' }, { transform: 'none' }], { duration: line * 95, easing: 'steps(' + line + ',end)' });
}
if ('IntersectionObserver' in window) new IntersectionObserver(l => { if (l[l.length - 1].isIntersecting && tab === 'reward' && !rcDone) printReceipt(); }, { threshold: .12 }).observe($('#receipt'));
else $('#rcPaper').classList.remove('wait');
const CHECK_IC = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5 10 17 18.5 7.5"/></svg>';
// 돈 그래프: 손가락을 올리면 그날의 금액을 보여 줘요
let mModel = null;
function renderMoneyChart(e, at, money) {
  const box = $('#mChart'); box.hidden = money <= 0; mModel = null; if (money <= 0) return;
  const now = Date.now(), start = Math.min(now, garden().at), o = { start, now, end: now + (at - e), saved: gWon(), money };
  mModel = moneyModel(o); const yr = at - e > 300 * DAY;
  box.innerHTML = moneyChart(o, [fmtMD(o.start), at > e ? (yr ? fmtDot(o.end).slice(0, 7) : fmtMD(o.end)) : '오늘']);
  box.setAttribute('aria-label', fmtDay(o.start) + '부터 모인 돈, 오늘 ' + won(gWon()) + (at > e ? ', ' + fmtDay(o.end) + ' ' + won(money) : ''));
}
function moneyScrub(ev) {
  const plot = $('#mChart .plot'); if (!plot || !mModel) return;
  const r = plot.getBoundingClientRect(), x = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), v = mModel.at(x), h = plot.querySelector('.hair');
  h.hidden = false; h.style.left = x * 100 + '%'; h.style.setProperty('--y', mModel.y(v.won) * 100 + '%');
  $('#mSub').textContent = fmtDay(v.t) + (v.past ? '까지 ' : '이면 ') + won(v.won);
  mHold = true;
}
let mHold = false;
function moneyEnd() { if (!mHold) return; mHold = false; const h = $('#mChart .hair'); if (h) h.hidden = true; renderNextCig(); }
// 다음 한 개비 값이 쌓이는 때
function renderNextCig() {
  if (mHold) return;
  const hz = HORIZONS.find(x => x.id === horizon), e = el();
  let t;
  if (hz.days) t = fmtDate(Date.now() + hz.days * DAY) + ' · 지금보다 ' + won(cigsIn(Math.max(0, gTime()) + hz.days * DAY, S.perDay) * perCig() - gWon()) + ' 더';
  else if (e < 0 || !S.perDay) t = '하루 ' + won(daily()) + '씩 모여요';
  else t = left((gCigs() + 1) / S.perDay * DAY - gTime()) + ' 뒤 +' + won(perCig()) + ' · 하루 ' + won(daily());
  $('#mSub').textContent = t;
}
let stepId = null;
// 보상까지 얼마나 왔는지: 돈과 날짜 중 덜 찬 쪽
const stepPart = x => Math.min(x.price > 0 ? pot() / x.price : 1, x.days ? Math.max(0, el()) / DAY / x.days : 1);
function openStep(id) {
  const x = ladSt().find(s => s.id === id); if (!x) return;
  stepId = id; $('#spT').textContent = x.label + ' 보상'; $('#spName').value = x.name; $('#spPrice').value = x.price || '';
  // 그날까지 모일 돈 안에서 고를 수 있는 것
  const can = pot() + daily() * (lad().ratio || .5) * x.dayLeft;
  $('#spSug').innerHTML = canBuy(can, 5).map(b => '<button class="chip" data-act="stepPick" data-v="' + b.id + '">' + esc(b.name) + '</button>').join('');
  stepHint(); openOv('#stepSheet');
}
function stepHint() {
  const x = ladSt().find(s => s.id === stepId), price = Math.max(0, +$('#spPrice').value || 0), per = daily() * (lad().ratio || .5);
  const d = Math.ceil(Math.max(x.dayLeft, per > 0 ? Math.max(0, price - pot()) / per : 0));
  $('#spHint').textContent = !price ? '' : d <= 0 ? '지금 바로 받을 수 있어요.' : fmtDay(Date.now() + d * DAY) + '쯤 받을 수 있어요.';
}
function saveStep() {
  lad().items[stepId] = { name: $('#spName').value.trim().slice(0, 30), price: Math.max(0, Math.round(+$('#spPrice').value || 0)) };
  if (lad().items[stepId].price > 0 && alarmStep() && canAsk('reward')) asking('reward');
  save(true); closeOv('#stepSheet'); renderAll(); syncPushSoon();
}
function claimStep(id) {
  const st = ladSt().find(x => x.id === id); if (!st || !st.ready) return;
  lad().claimed[id] = Date.now();
  S.rewardsDone.push({ name: st.name || st.label + ' 보상', price: st.price, at: Date.now() });
  save(true); renderAll(); toast(stepName(st) + ' 받았어요. 축하해요!'); setTimeout(checkBadges, 3000); syncPush(); track('reward_claim'); askReview();
}
function openMove() { $('#mvAmt').value = unmoved() || ''; renderMoves(); openOv('#moveSheet'); }
function renderMoves() { $('#mvList').innerHTML = S.moves.map((m, i) => [m, i]).reverse().slice(0, 30).map(([m, i]) => '<li><span class="rt"><b>' + esc(won(m.amount)) + '</b><small>' + esc(fmtDay(m.at)) + '</small></span><button class="x" data-act="delMove" data-i="' + i + '" aria-label="삭제">×</button></li>').join(''); }
function saveMove() {
  const a = Math.round(+$('#mvAmt').value || 0); if (a <= 0) { toast('옮긴 금액을 적어 주세요'); return; }
  S.moves.push({ at: Date.now(), amount: a }); save(true); closeOv('#moveSheet'); renderAll(); toast(won(a) + ' 기록했어요');
}
function openBenefit(id) {
  const b = BENEFITS.find(x => x.id === id); if (!b) return;
  $('#bnT').textContent = b.title; $('#bnSub').textContent = b.sub; $('#bnText').textContent = b.text; $('#bnHow').textContent = b.how;
  $('#bnSrc').innerHTML = '출처 · <a href="' + b.url + '" target="_blank" rel="noopener">' + esc(b.srcName) + '</a> · 2026년 12월에 확인했어요. 신청 전에 최신 안내를 확인하세요.';
  openOv('#benefitSheet');
}
// 새 음식 값이 모이면 알려 주고 다음 목표로 넘어가요
function checkFood() {
  const lf = lastFood(gWon()), seen = FOODS.findIndex(b => b.id === S.foodSeen), now = lf ? FOODS.indexOf(lf) : -1;
  if (now === seen) return;
  const first = S.foodSeen === undefined;
  S.foodSeen = lf ? lf.id : ''; save();
  if (!first && now > seen) toast(lf.name + ' 값이 모였어요');
}
function renderBuys() {
  const s = gWon(), ds = daily(); let lo = 0, h = '';
  for (const band of BANDS) {
    const rows = BUYS.filter(b => b.price > lo && b.price <= band.max).sort((a, b) => a.price - b.price); lo = band.max;
    h += '<h3 class="ch-h">' + esc(band.name) + '</h3><ul class="rows inset buy-list">' + rows.map(b => {
      const k = Math.floor(s / b.price);
      return '<li class="' + (k ? 'ok' : '') + '">' + gl(buyIcon(b.id), k ? '' : 'off') + '<span class="rt"><b>' + esc(b.name) + '</b><small>' + esc(won(b.price)) + '</small></span><span class="val">' + esc(k ? k + b.unit : ds > 0 ? left((b.price - s) / ds * DAY) + ' 뒤' : '') + '</span></li>';
    }).join('') + '</ul>';
  }
  $('#buyBody').innerHTML = h + '<p class="note" style="margin-top:16px">' + esc(BUY_NOTE) + ' <a href="https://www.price.go.kr/" target="_blank" rel="noopener">참가격</a></p>';
}

/* ---------- 퀘스트 ---------- */
const STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.2 1.2-6.5L2.5 9.5l6.6-.9z"/></svg>';
let chOpen = null, qMap = [];
const dayDone = () => S.quest.day[todayKey()] || [];
function questCtx() {
  const by = {}; for (const x of C) if (x.outcome === 'resisted') by[x.trigger] = (by[x.trigger] || 0) + 1;
  const e = Math.max(0, el()), best = Math.max(0, farthest()), ck = new Set(S.checkins);
  return {
    nowDays: e / DAY, bestDays: best / DAY, by, resisted: Object.values(by).reduce((a, x) => a + x, 0), todo: S.todo, reasons: S.reasons.length, note: !!S.note.trim(),
    breaths: S.quest.breaths, streak: maxCheckStreak(), checkins: S.checkins.length, rewards: S.rewardsDone.length, moves: S.moves.length, unsmoked: Math.max(cigsAt(best), unsmoked()),
    fullDays: Object.entries(S.quest.day).filter(([k, v]) => v.length === 2 && ck.has(k)).length
  };
}
const questNow = () => qMap = allChapters(questCtx(), S.quest.done);
const readyList = () => qMap.flatMap(c => c.list).filter(q => q.st === 'ready');
const got = c => c.list.filter(q => q.st === 'ready').reduce((a, q) => a + q.star, 0);
const stars = () => starsOf(S.quest, S.checkins.length);
// 처음 켰을 때: 이미 해낸 것은 조용히 완료로 옮겨요
function questInit() {
  if (S.quest.seen) return;
  questNow(); const l = readyList(); l.forEach(q => S.quest.done[q.id] = Date.now());
  S.quest.seen = true; S.quest.lv = levelOf(stars()).lv; save(true); checkBadgesQuiet(); renderHome(); renderQuest();
  if (l.length) toast('이미 깬 퀘스트 ' + l.length + '개를 채워 뒀어요');
}
function checkBadgesQuiet() { if (Array.isArray(S.badgesSeen)) { S.badgesSeen = [...new Set([...S.badgesSeen, ...BADGES.filter(badgeEarned).map(b => b.id)])]; renderBadges(); } }
// 오늘의 퀘스트 두 개는 하루 동안 그대로 두려고 저장해요
function today2() {
  const k = todayKey(), q = S.quest;
  if (!q.today || q.today.k !== k) {
    const n = {}; C.forEach(x => n[x.trigger] = (n[x.trigger] || 0) + 1);
    const base = ['coffee', 'meal', 'stress', 'bored', 'morning', 'people'].filter(t => (S.plans[t] || '').trim()), mine = base.filter(t => n[t]).sort((a, b) => n[b] - n[a]).slice(0, 3);
    q.today = { k, ids: pickDaily(Math.floor(new Date(k + 'T12:00').getTime() / DAY), mine.length ? mine : base) };
    pruneDays(q); save();
  }
  return q.today.ids;
}
const dqInfo = id => id.startsWith('p:') ? { title: S.plans[id.slice(2)] || '내 상황 행동 하기', sub: TN[id.slice(2)] } : dailyOf(id) || { title: id };
function renderDay() {
  const on = checkedToday(), n = checkStreak(), done = dayDone(), ids = today2(), cnt = (on ? 1 : 0) + done.length;
  questNow(); const rd = readyList();
  const row = (attr, ok, title, small, go) => '<button class="row tap q' + (ok ? ' on' : '') + '" ' + attr + ' aria-pressed="' + ok + '"><span class="ck">' + CHECK + '</span><span class="rt"><b>' + esc(title) + '</b>' + (small ? '<small>' + esc(small) + '</small>' : '') + '</span>' + (go && !ok ? CHEV : '') + '</button>';
  $('#dayCard').innerHTML = '<div class="day-h"><span class="hq"><b>오늘의 퀘스트</b>' + qh('day', '오늘의 퀘스트') + '</span><span class="s3" role="img" aria-label="3개 중 ' + cnt + '개 완료">' + [0, 1, 2].map(i => '<i class="' + (i < cnt ? 'on' : '') + '">' + STAR + '</i>').join('') + '</span></div>' +
    row('id="checkCard" data-act="checkin"', on, '오늘도 비흡연자', n ? n + '일 연속' : '') +
    ids.map(id => { const d = dqInfo(id); return row('data-act="dq" data-id="' + esc(id) + '"', done.includes(id), d.title, d.sub, d.auto); }).join('') +
    (rd.length ? '<button class="row tap got" ' + (rd.length === 1 ? 'data-act="qClaim" data-id="' + rd[0].id + '"' : 'data-act="tab" data-t="quest"') + '><i class="gl">' + STAR + '</i><span class="rt"><b>' + esc(rd.length === 1 ? rd[0].title : '깬 퀘스트 ' + rd.length + '개') + '</b></span><span class="go">별 받기</span></button>' : '');
  tabDot(); renderLevel();
}
function dqDone(id, on) {
  const k = todayKey(), l = dayDone().filter(x => x !== id); if (on) l.push(id);
  if (l.length) S.quest.day[k] = l; else delete S.quest.day[k];
  save(true); if (on && navigator.vibrate) navigator.vibrate(12);
  renderHome(); renderQuest(); if (on) afterStars();
  if (S.fr.on) frSend('quest', { n: l.length }).catch(() => { });
}
function dqTap(id) {
  const d = dqInfo(id), on = dayDone().includes(id);
  if (!d.auto) return dqDone(id, !on);
  if (on) return;
  if (d.auto === 'body') setTab('log', 'body'); else if (d.auto === 'reasons') ACTS.reasons(); else startSos();
}
function dqAuto(kind) { const id = today2().find(x => (dailyOf(x) || {}).auto === kind); if (id && !dayDone().includes(id)) dqDone(id, true); }
// 별이 늘었을 때: 레벨이 오르거나 오늘 것을 모두 깼으면 알려요
const lvUp = lv => '레벨 ' + lv + ([0, 3, 6].includes(lv % 10) ? '으로' : '로') + ' 올랐어요';
function afterStars(msg) {
  const lv = levelOf(stars()).lv, up = lv > S.quest.lv; if (up) { S.quest.lv = lv; save(true); }
  const all = !msg && checkedToday() && dayDone().length === 2;
  const t = [msg, all ? '오늘 퀘스트를 다 깼어요' : '', up ? lvUp(lv) : ''].filter(Boolean).join(' · '); if (t) toast(t);
}
function tabDot() { const b = $('#tabs [data-t=quest]'); if (b) b.classList.toggle('dot1', readyList().length > 0); }

const PX = [34, 66, 84, 66, 38], PH = 80;
function pathSvg(ch) {
  let h = '';
  for (let i = 0; i < ch.list.length - 1; i++) {
    const x = PX[i], y = i * PH + PH / 2, X = PX[i + 1], Y = y + PH;
    h += '<path class="' + (ch.list[i].st === 'done' ? 'on' : '') + '" d="M' + x + ' ' + y + 'C' + x + ' ' + (y + PH / 2) + ' ' + X + ' ' + (Y - PH / 2) + ' ' + X + ' ' + Y + '"/>';
  }
  return '<svg class="trail" width="120" height="' + PH * ch.list.length + '" aria-hidden="true">' + h + '</svg>';
}
const qSmall = q => q.st === 'lock' ? (q.boss ? num(q.days) + '일을 채우면' : '') : q.st === 'done' ? fmtDay(S.quest.done[q.id]) : q.st === 'ready' ? '별 ' + q.star + '개 받기' : q.boss ? left(q.days * DAY - Math.max(0, el())) + ' 남음' : q.need > 1 ? num(q.v) + ' / ' + num(q.need) : '';
// 장 안에서는 깬 순서대로 먼저 놓아서, 이어진 길의 끝이 지금 위치가 돼요. 보스는 늘 마지막이에요.
const RANK = { done: 0, ready: 1, open: 2, lock: 3 };
const trail = c => { const at = q => q.boss ? 9 : RANK[q.st]; return c.list.slice().sort((a, b) => at(a) - at(b) || (a.st === 'done' ? S.quest.done[a.id] - S.quest.done[b.id] : b.p - a.p)); };
const MARKS = CHAPTERS.map(c => c.quests.find(q => q.boss).days), MARK_T = ['1일', '3일', '2주', '한 달', '100일', '1년'];
// 지금 있는 장: 다음 보스가 있는 장. 보스를 넘기고 별을 받기 전이면 아직 그 장이에요.
function chNow() {
  const d = Math.max(0, el()) / DAY, i = qMap.findIndex((c, k) => MARKS[k] > d || c.list.some(q => q.boss && q.st === 'ready'));
  return qMap.slice(Math.max(0, i)).find(c => c.open && !c.clear) || qMap.filter(c => c.open && !c.clear).pop() || qMap.filter(c => c.open).pop();
}
const lvCells = l => '<div class="lvb" role="img" aria-label="다음 레벨까지 별 ' + l.left + '개">' + Array.from({ length: PER_LEVEL }, (_, i) => '<i class="' + (i < l.in ? 'on' : '') + '"></i>').join('') + '</div>';
// 오늘 탭의 레벨. 다른 탭에서 받은 별은 오늘 탭으로 돌아왔을 때 채워지는 모습을 보여 줘요.
let lvShown = null;
function renderLevel() {
  const n = stars(), l = levelOf(n), o = put('#lvBar', '<b>레벨 ' + l.lv + '</b>' + lvCells(l) + '<span>' + STAR + l.in + ' / ' + PER_LEVEL + '</span>' + CHEV);
  if (tab !== 'home') return;
  const was = lvShown === null ? null : levelOf(lvShown), more = was && n > lvShown; lvShown = n;
  if (!more || quiet.matches || !o.animate) return;
  const up = l.lv > was.lv;
  $$('#lvBar .lvb i').slice(up ? 0 : was.in, l.in).forEach((c, k) => c.animate([{ transform: 'scale(.4)', opacity: .2 }, { transform: 'scale(1.15,2)', opacity: 1, offset: .55 }, { transform: 'none' }], { duration: 520, delay: k * 70, easing: 'ease-out', fill: 'backwards' }));
  if (up) { $('#lvBar b').animate([{ transform: 'none' }, { transform: 'scale(1.35)', offset: .35 }, { transform: 'scale(.94)', offset: .7 }, { transform: 'none' }], { duration: 760, easing: 'ease-out' }); if (canMove()) { const r = $('#lvBar b').getBoundingClientRect(), k = $('#sky').getBoundingClientRect(); burst(r.left + r.width / 2 - k.left, k.height - 6, 14, 70); } }
}
function renderJourney(cur) {
  const e = el(), d = Math.max(0, e) / DAY, x = journeyPos(d, MARKS) * 100, l = levelOf(stars()), first = 50 / MARKS.length;
  $('#lvCard').innerHTML = '<div class="jr"><span class="pin" style="left:' + Math.max(8, Math.min(92, x)).toFixed(1) + '%">' + (e < 0 ? '시작 전' : d < 1 ? '첫날' : num(d) + '일') + '</span><div class="jl"><i style="width:' + Math.max(0, Math.min(100, (x - first) / (100 - 2 * first) * 100)).toFixed(1) + '%"></i></div><div class="jn">' +
    qMap.map((c, i) => '<button class="' + (c.clear ? 'clear' : c.open ? 'open' : 'lock') + (c.id === chOpen ? ' sel' : '') + '" data-act="chap" data-id="' + c.id + '" aria-pressed="' + (c.id === chOpen) + '" aria-label="' + (i + 1) + '장 ' + esc(c.name) + (c === cur ? ', 지금 여기' : c.clear ? ', 완료' : '') + '"><i>' + (c.clear ? CHECK : i + 1) + (got(c) ? '<s>' + STAR + '</s>' : '') + '</i><em>' + MARK_T[i] + '</em></button>').join('') + '</div></div>' +
    '<div class="lvl"><b>레벨 ' + l.lv + '</b>' + lvCells(l) + '<span>' + STAR + num(stars()) + '</span></div>';
}
function renderQuest() {
  const seg = $('#qSeg'); seg.hidden = !PLATFORM.league; if (!PLATFORM.league) qsub = 'quest';
  seg.innerHTML = segHtml([['quest', '퀘스트'], ['rank', '순위'], ['friend', '친구']], qsub, 'qsub');
  $$('[data-qsub]').forEach(v => v.hidden = v.dataset.qsub !== qsub);
  questNow();
  const cur = chNow(); if (chOpen === null || !qMap.some(c => c.id === chOpen)) chOpen = (got(cur) ? cur : qMap.find(got) || cur).id;
  renderJourney(cur);
  const i = qMap.findIndex(c => c.id === chOpen), c = qMap[i], list = trail(c), here = c === cur ? list.find(q => q.st !== 'done') : null;
  $('#chapters').innerHTML = '<section class="group chap' + (c.open ? '' : ' lock') + '"><div class="ch-t"><span class="rt"><small>' + (i + 1) + '장' + (c === cur ? '<em>지금 여기</em>' : '') + '</small><b>' + esc(c.name) + '</b></span><span class="pips" role="img" aria-label="' + c.list.length + '개 중 ' + c.n + '개 완료">' + c.list.map((q, k) => '<i class="' + (k < c.n ? 'on' : '') + '"></i>').join('') + '</span></div>' +
    '<div class="qmap">' + pathSvg({ list }) + list.map((q, j) => {
      const on = q === here;
      return '<button class="qn ' + q.st + (q.boss ? ' boss' : '') + (on ? ' here' : '') + '" style="--x:' + PX[j] + 'px;--p:' + q.p.toFixed(3) + '" ' + (q.st === 'lock' ? 'disabled' : 'data-act="' + (q.st === 'ready' ? 'qClaim' : 'quest') + '" data-id="' + q.id + '"') + '><span class="nd"><i>' + (q.st === 'ready' ? STAR : q.st === 'done' && !q.boss ? CHECK : icon(q.icon)) + '</i></span><span class="rt">' + (q.boss ? '<em>보스</em>' : '') + '<b>' + esc(q.title) + '</b><small>' + esc(qSmall(q) || (on ? q.why : '')) + '</small></span></button>';
    }).join('') + '</div></section>' + (c === cur ? '' : '<button class="link" data-act="chap" data-id="' + cur.id + '">지금 위치로</button>');
}
const findQ = id => { questNow(); for (const [i, c] of qMap.entries()) { const q = c.list.find(x => x.id === id); if (q) return { q, c, i }; } return {}; };
const GO = { reasons: '이유 적기', note: '한마디 적기', sos: '3분 호흡 열기', reward: '보상 보기', home: '오늘 탭으로 가기' };
function openQuest(id) {
  const { q, c, i } = findQ(id); if (!q) return;
  $('#qsCh').textContent = (i + 1) + '장 · ' + c.name; $('#qsT').textContent = q.title; $('#qsWhy').textContent = q.why;
  $('#qsIc').className = 'medal' + (q.st === 'done' ? ' won' : ''); $('#qsIc').innerHTML = icon(q.icon);
  $('#qsStatus').innerHTML = q.st === 'done' ? '<p>' + fmtDay(S.quest.done[id]) + '에 깼어요</p>' : (q.need > 1 || q.boss ? barHtml(q.p) : '') + '<p>' + esc(q.boss ? fmtDay(S.quitAt + q.days * DAY) + '에 깰 수 있어요' : q.need > 1 ? num(q.v) + ' / ' + num(q.need) : '') + '</p>';
  const b = $('#qsGo'), self = q.go && q.go.startsWith('done:'); b.hidden = q.st === 'done' || !!q.boss;
  if (!b.hidden) { b.textContent = self ? '할 일 열기' : GO[q.go]; b.dataset.act = 'qGo'; b.dataset.go = q.go; b.dataset.id = id; }
  openOv('#questSheet');
}
function questGo(go, id) {
  closeOv('#questSheet');
  if (go.startsWith('done:')) openTask(go.slice(5));
  else if (go === 'sos') startSos(); else if (go === 'reward' || go === 'home') setTab(go); else ACTS[go]();
}
function claimQuest(id) {
  const { q, i } = findQ(id); if (!q || q.st !== 'ready') return;
  S.quest.done[id] = Date.now(); save(true); track('quest_claim'); if (navigator.vibrate) navigator.vibrate(q.boss ? [20, 60, 40] : 15);
  questNow(); const clear = qMap[i].clear; if (clear || q.boss) chOpen = null; if (clear) checkBadgesQuiet();
  renderAll();
  if (!q.boss && !clear) return afterStars(q.title + ' · 별 +' + q.star);
  const lv = levelOf(stars()).lv, up = lv > S.quest.lv; S.quest.lv = Math.max(lv, S.quest.lv); save(true);
  $('#clIc').innerHTML = icon('crown'); $('#clStar').innerHTML = STAR.repeat(q.star); $('#clT').textContent = clear ? (i + 1) + '장을 모두 깼어요' : q.won;
  $('#clText').textContent = q.boss ? q.why : up ? lvUp(lv) + '.' : '';
  $('#clSrc').innerHTML = q.boss ? '출처 · ' + STAGES.find(s => s.id === q.stage).src.map(k => '<a href="' + SOURCES[k].url + '" target="_blank" rel="noopener">' + esc(SOURCES[k].name) + '</a>').join(', ') : '';
  openOv('#clearSheet');
}

/* ---------- 서버에 물어보기, 별명 ---------- */
// 12초 안에 답이 없으면 연결 실패로 봐요. "불러오는 중"에 머물지 않고 다시 시도할 수 있어요
async function ask(path, body, fail) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 12e3);
  try {
    const r = await fetch(PLATFORM.api + path, { signal: c.signal, ...(body && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }) });
    return { ok: r.ok, status: r.status, d: await r.json().catch(() => null) };
  } catch (e) { throw new Error(fail); } finally { clearTimeout(t); }
}
let nick = [0, 0];
const dMD = s => { const p = s.split('-'); return +p[1] + '월 ' + +p[2] + '일'; };
function rollNick() { nick = [Math.floor(Math.random() * ADJ.length), Math.floor(Math.random() * ANI.length)]; $('#joName').textContent = nameOf(...nick); }
// 참가 시트: 순위(rank), 모임 만들기(create), 초대받은 모임 들어가기(friend)가 같이 써요
const JOIN = {
  rank: ['순위에 올리기', '올리기', '다른 이용자에게 별명과 금연 일수가 보이고, 별명, 금연 시작 시각, 마지막으로 앱을 연 때가 순위 서버에 저장되는 데 동의해요. 2주 동안 앱을 열지 않으면 순위에서 빠지고, 다시 열면 다시 올라가요. 순위에서 나가면 바로 지워져요.'],
  create: ['친구 모임', '만들기', ''], friend: ['친구 모임', '들어가기', '']
};
JOIN.create[2] = JOIN.friend[2] = '모임 사람들에게 별명, 날짜별 금연 체크, 퀘스트 별 개수, 받은 응원 수가 보이고 모임 서버에 저장되는 데 동의해요. 초대받은 사람은 들어오기 전에 별명 하나와 인원만 볼 수 있어요. 피웠다고 기록한 날도 저장되지만 체크하지 않은 날로만 보여요. 나가면 바로 지워지고, 30일 동안 아무도 쓰지 않으면 모임도 지워져요.';
let joinMode = 'rank';
function openJoin(mode) {
  joinMode = mode; [$('#joT').textContent, $('#joGo').textContent, $('#joText').textContent] = JOIN[mode];
  if (S.lg.a >= 0) { nick = [S.lg.a, S.lg.b]; $('#joName').textContent = nameOf(...nick); } else rollNick();
  $('#joAgree').checked = false; $('#joGo').disabled = true; openOv('#joinSheet');
}
const newKey = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
async function joinGo() {
  if (!$('#joAgree').checked) return;
  $('#joGo').disabled = true; [S.lg.a, S.lg.b] = nick;
  try {
    if (joinMode === 'rank') return await rkJoin();
    return await frJoin();
  } catch (e) { toast(e.message); $('#joGo').disabled = false; }
}

/* ---------- 금연 일수 순위 ---------- */
// rkV: 서버가 준 순위. 별명을 올리지 않아도 내 위치는 휴대폰에서 계산해서 볼 수 있어요.
let rkV = null, rkErr = '', rkBusy = false, rkAt = 0, rkArm = false;
const RK_FAIL = '순위 서버에 연결하지 못했어요';
async function rkCall(b) {
  const { ok, d } = await ask('/api/rank', b && { key: S.rk.key, ...b }, RK_FAIL);
  if (!ok || !d || !Array.isArray(d.dist)) throw new Error(d && d.error || RK_FAIL);
  rkV = d; rkErr = ''; rkAt = Date.now(); return d;
}
const rkSend = () => rkCall({ action: 'sync', a: S.lg.a, b: S.lg.b, quitAt: S.quitAt, agree: true });
// 순위 화면을 열 때
async function rkLoad() {
  if (!PLATFORM.league || !S || rkBusy) return; rkBusy = true;
  try { await (S.rk.on && el() >= 0 ? rkSend() : rkCall()); } catch (e) { rkErr = navigator.onLine === false ? '인터넷에 연결되면 볼 수 있어요' : e.message; }
  rkBusy = false; renderRank();
}
// 앱을 열 때와 금연 시작 시각이 바뀔 때. 이름을 올린 사람만 보내요
function rkSync(now) { if (!PLATFORM.league || !S || !S.rk.on || el() < 0 || !now && Date.now() - rkAt < 6 * HOUR) return; rkSend().then(renderRank).catch(() => { rkAt = 0; }); }
async function rkJoin() {
  if (el() < 0) throw new Error('금연을 시작한 뒤에 올릴 수 있어요');
  if (!S.rk.key) S.rk.key = newKey(); await rkSend(); S.rk.on = true; save(true); track('rank_join'); closeOv('#joinSheet'); renderRank(); toast('순위에 올렸어요');
}
async function rkLeave() {
  if (!rkArm) { rkArm = true; $('#rkOut').textContent = '한 번 더 누르면 순위에서 지워져요'; setTimeout(() => { rkArm = false; renderRank(); }, 4000); return; }
  rkArm = false; try { await rkCall({ action: 'leave' }); S.rk.on = false; save(true); renderRank(); toast('순위에서 지웠어요'); } catch (e) { toast(e.message); }
}
function renderRank() {
  const box = $('#rank'); if (!box || !PLATFORM.league || !S || !S.quitAt || rkArm) return;
  if (!rkV) { box.innerHTML = rkErr ? '<section class="card"><p class="cap">' + esc(rkErr) + '</p><button class="btn small tinted" data-act="rkRetry" style="margin-top:12px">다시 시도</button></section>' : '<p class="loading">불러오는 중…</p>'; return; }
  const days = Math.floor(Math.max(0, el()) / DAY), P = placeOf(rkV, days), L = rowsOf(rkV, days, S.rk.on ? nameOf(S.lg.a, S.lg.b) : ''), ex = BINS.map(() => 0); L.forEach(x => { if (x.ex) ex[binOf(x.days)]++; });
  const max = Math.max(...P.bins.map((v, i) => v + ex[i])), seg = (v, c) => v ? '<i class="' + c + '" style="height:' + (v / max * 100).toFixed(1) + '%"></i>' : '', some = L.some(x => x.ex);
  const [big, sub] = P.total === 1 ? ['금연 ' + days + '<em>일</em>', '아직 순위에 올린 다른 이용자가 없어요'] : P.total < 5 ? [P.rank + '<em>위</em>', '이용자 ' + P.total + '명 중 · 금연 ' + days + '일'] : ['상위 ' + P.top + '<em>%</em>', '이용자 ' + num(P.total) + '명 중 ' + num(P.rank) + '위 · 금연 ' + num(days) + '일'];
  box.innerHTML = '<section class="card"><div class="hd-q"><p class="lbl">내 위치</p>' + qh('rank', '순위') + '</div><p class="rk-big">' + big + '</p><p class="cap">' + sub + '</p>' +
    '<div class="cols peak rkc" style="--n:' + BINS.length + '">' + BINS.map((b, i) => '<div class="col' + (i === P.mine ? ' top' : '') + '" role="img" aria-label="' + b[1] + ' 이용자 ' + P.bins[i] + '명' + (ex[i] ? ', 예시 ' + ex[i] + '명' : '') + (i === P.mine ? ', 내 자리' : '') + '"><span class="cb">' + (i === P.mine ? '<b>나</b>' : '') + seg(ex[i], 'ex') + seg(P.bins[i], 'ok') + (P.bins[i] + ex[i] ? '' : '<i class="no"></i>') + '</span></div>').join('') + '</div><div class="colx" style="--n:' + BINS.length + '">' + BINS.map(b => '<span>' + b[1] + '</span>').join('') + '</div>' +
    (some ? '<div class="legend"><span><i style="background:var(--g)"></i>이용자</span><span><i class="ex"></i>예시</span></div>' : '') + '</section>' +
    (S.rk.on ? '' : '<section class="group"><div class="row">' + gl(icon('trophy')) + '<span class="rt"><b>순위에 올리기</b><small>별명과 금연 일수만 보여요</small></span><button class="btn small tinted" data-act="rkJoin">올리기</button></div></section>') +
    '<section class="group">' + shortRows(L, more.rk).map(x => x === null ? '<div class="lg-skip" aria-hidden="true"><i></i><i></i><i></i></div>' : '<div class="row lg-row' + (x.me ? ' me' : '') + (x.ex ? ' ex' : '') + '"><span class="n' + (x.rank <= 3 && !x.ex ? ' top' : '') + '">' + (x.ex ? '' : x.rank) + '</span><span class="rt"><b>' + (x.me ? (x.name ? esc(x.name) + ' (나)' : '나') : esc(x.name)) + (x.ex ? '<em>예시</em>' : '') + '</b></span><span class="val">' + num(x.days) + '일</span></div>').join('') + (L.length > 9 ? moreRow('rk') : '') + '</section>' +
    '<p class="note">이용자가 스스로 기록한 일수예요.' + (some ? ' 예시는 실제 이용자가 아니고, 이용자가 ' + ENOUGH + '명이 되면 사라져요.' : '') + '</p>' + (S.rk.on ? '<button class="link red" data-act="rkLeave" id="rkOut">순위에서 나가기</button>' : '');
}

/* ---------- 친구 모임 ---------- */
// frV: 내 모임, frInv: 아직 답하지 않은 초대 코드, frPeek: 그 초대의 인원과 초대한 별명
let frV = null, frErr = '', frBusy = false, frInv = '', frPeek = null, frName = '';
const codeText = c => c.slice(0, 4) + '-' + c.slice(4);
const cleanInv = v => { const c = String(v || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); return /^[2-9A-HJKMNP-Z]{8}$/.test(c) ? c : ''; };
const setInv = c => { frInv = c; frPeek = null; PLATFORM.save(VK, c); };
const inviteIn = url => { try { return cleanInv(new URL(url).searchParams.get('f')); } catch (e) { return ''; } };
async function frCall(b) {
  const { ok, status, d } = await ask('/api/friends', b, '모임 서버에 연결하지 못했어요');
  if (!ok || !d || d.error) throw Object.assign(new Error(d && d.error || '모임 서버에 연결하지 못했어요'), { status });
  return d;
}
function frApply(v) {
  if (!v.joined) { frGone(); return v; }
  frV = v; frErr = ''; const me = v.list.find(x => x.me), n = me.cheers - S.fr.cheers;
  if (n > 0) toast('친구에게 응원을 ' + n + '번 받았어요');
  if (!S.fr.on || S.fr.code !== v.code || n) { S.fr.on = true; S.fr.code = v.code; S.fr.cheers = me.cheers; save(true); }
  renderFriends(); renderHomeList(); return v;
}
const frSend = async (action, extra) => frApply(await frCall({ action, key: S.fr.key, code: S.fr.code, ...extra }));
function frGone() { S.fr = { ...S.fr, code: '', on: false, names: {}, cheers: 0 }; frV = null; save(true); renderFriends(); renderHomeList(); }
async function frLoad() {
  if (!PLATFORM.league || !S || frBusy) return; frBusy = true; frErr = '';
  const failed = e => { frErr = navigator.onLine === false ? '인터넷에 연결되면 볼 수 있어요' : e.message; };
  if (S.fr.on) try {
    const v = await frSend('view'), now = v.today === todayKey();
    // 오프라인일 때 누른 오늘 체크와 퀘스트를 이어서 보내요(서버 날짜가 오늘일 때만)
    if (v.joined && now && !v.checked && checkedToday()) await frSend('check');
    if (v.joined && now && v.quest !== dayDone().length) await frSend('quest', { n: dayDone().length });
  } catch (e) { if (e.status === 404) { frGone(); toast('쓰지 않은 지 30일이 지나 모임이 지워졌어요'); } else failed(e); }
  if (frInv && frInv === S.fr.code) setInv('');
  if (frInv) try { frPeek = await frCall({ action: 'view', key: S.fr.key || newKey(), code: frInv }); }
  catch (e) { if (e.status === 404) { setInv(''); toast(e.message); } else failed(e); }
  frBusy = false; renderFriends(); renderHomeList();
}
const frLabel = x => S.fr.names[x.id] || x.name;
const frFace = x => (S.fr.names[x.id] || x.name.split(' ').pop()).slice(0, 1);
const frInviteCard = () => {
  const p = frPeek; if (!frInv || !p) return '';
  const busy = S.fr.on, full = p.full;
  return '<section class="card fr-inv"><p class="lbl">받은 초대</p><h2 class="big-t">' + esc(p.host) + '님의 모임</h2><p class="cap">' + (full ? '다섯 명이 다 찼어요.' : busy ? '지금 모임에서 나가면 들어갈 수 있어요.' : p.count + '명이 같이 끊고 있어요.') + '</p>' + (full || busy ? '' : '<button class="btn pri wide" data-act="frIn">들어가기</button>') + '<button class="link" data-act="frNo">초대 지우기</button></section>';
};
function renderFriends() {
  const box = $('#friends'), v = frV; if (!box || !PLATFORM.league || !S || (document.activeElement && document.activeElement.id === 'frCode')) return;
  const err = frErr ? '<section class="card"><p class="cap">' + esc(frErr) + '</p><button class="btn small tinted" data-act="frRetry" style="margin-top:12px">다시 시도</button></section>' : '';
  if (S.fr.on && !v) { box.innerHTML = err || '<p class="loading">불러오는 중…</p>'; return; }
  if (!S.fr.on) {
    box.innerHTML = err + (frInviteCard() || '<section class="card lg-hero"><div class="hd-q"><h2>친구랑 같이 끊기</h2>' + qh('friend', '친구 모임') + '</div><p class="s">다섯 명까지 모여서 서로 응원해요</p><button class="btn wide" data-act="frNew">모임 만들기</button></section>') +
      '<section class="group"><form class="row fr-code" id="frForm"><input id="frCode" placeholder="초대 코드" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="초대 코드"><button class="btn small tinted" type="submit">들어가기</button></form></section>';
    return;
  }
  const L = v.list, me = L.find(x => x.me), solo = v.count === 1, room = v.count < v.max;
  box.innerHTML = err + frInviteCard() + '<section class="card lg-hero"><div class="lg-top"><div><p class="lbl">오늘 체크</p><p class="lg-rk">' + v.done + '<em>/ ' + v.count + '명</em></p></div><div class="lg-of"><p class="lbl">' + v.len + '일 중 ' + v.day + '일째</p><p class="s">' + dMD(v.end) + '까지</p></div></div>' +
    '<ul class="faces">' + L.map(x => '<li class="' + (x.on ? 'on' : '') + '"><i>' + esc(frFace(x)) + (x.on ? '<s>' + CHECK + '</s>' : '') + '</i><span>' + (x.me ? '나' : esc(S.fr.names[x.id] || x.name.split(' ').pop())) + '</span></li>').join('') + (room ? '<li><button data-act="frInvite" aria-label="친구 초대하기"><i class="add"></i><span>초대</span></button></li>' : '') + '</ul>' +
    (v.checked ? (solo ? '<button class="btn wide" data-act="frInvite">친구 초대하기</button>' : '') : '<button class="btn wide" data-act="frCheck">오늘도 비흡연자</button>') + '</section>' +
    (v.last && v.day <= 3 ? '<section class="card nav-card">' + gl(icon('trophy')) + '<span class="rt"><em>지난 2주 1위</em><b>' + esc(v.last.names.map(x => x.me ? '나' : S.fr.names[x.id] || x.name).join(', ')) + '</b><small>체크 ' + v.last.n + '일</small></span></section>' : '') +
    '<h2 class="sec">순위</h2><section class="group">' + L.map(x => '<div class="row lg-row' + (x.me ? ' me' : '') + '"><span class="n' + (x.rank === 1 && x.n ? ' top' : '') + '">' + x.rank + '</span>' + (x.me ? '<span class="rt">' : '<button class="rt" data-act="frName" data-id="' + x.id + '" aria-label="' + esc(frLabel(x)) + ' 이름 바꾸기">') + '<b>' + esc(frLabel(x)) + (x.me ? ' (나)' : '') + '</b><span class="mini-dots" role="img" aria-label="' + v.len + '일 중 ' + x.n + '일 체크">' + x.days.map((d, i) => '<i class="' + (d ? 'on' : i + 1 > v.day ? 'yet' : '') + (i + 1 === v.day ? ' td' : '') + '"></i>').join('') + '</span><small>' + x.n + '일<span class="st1">' + STAR + x.stars + '</span></small>' + (x.me ? '</span>' : '</button>') +
      (x.me ? '<span class="hb got1" role="img" aria-label="받은 응원 ' + x.cheers + '">' + icon('heart') + x.cheers + '</span>' : '<button class="hb' + (v.cheered.includes(x.id) ? ' on' : '') + '" data-act="frCheer" data-id="' + x.id + '" aria-label="' + esc(frLabel(x)) + ' 응원하기">' + icon('heart') + (x.cheers || '') + '</button>') + '</div>').join('') + '</section>' +
    (room ? '<section class="group"><button class="row tap" data-act="frCopy">' + '<span class="rt"><b>초대 코드</b></span><span class="val code">' + codeText(v.code) + '</span><span class="go">복사</span></button></section>' : '') +
    '<button class="link red" data-act="frLeave" id="frLeaveBtn">모임에서 나가기</button>';
}
async function frJoin() {
  if (!S.fr.key) S.fr.key = newKey(); save(true); const made = joinMode === 'create';
  let v = frApply(await frCall({ action: made ? 'create' : 'join', key: S.fr.key, code: made ? undefined : frInv, a: nick[0], b: nick[1], agree: true }));
  setInv(''); track(made ? 'friend_create' : 'friend_join'); closeOv('#joinSheet');
  if (v.today === todayKey()) { if (checkedToday() && !v.checked) v = await frSend('check'); if (dayDone().length) await frSend('quest', { n: dayDone().length }); }
  toast(made ? '모임을 만들었어요' : '모임에 들어왔어요');
}
async function frInvite() {
  const code = S.fr.code, url = await PLATFORM.inviteLink(code); track('friend_invite');
  shareMsg('같이 담배 끊자. 초대 코드는 ' + codeText(code) + '야.' + (url ? '\n' + url : ''));
}
let frArmed = false;
async function frLeave() {
  if (!frArmed) { frArmed = true; $('#frLeaveBtn').textContent = '한 번 더 누르면 기록이 지워져요'; setTimeout(() => { frArmed = false; renderFriends(); }, 4000); return; }
  frArmed = false;
  try { await frCall({ action: 'leave', key: S.fr.key, code: S.fr.code }); frGone(); toast('모임에서 나왔어요'); if (frInv) frLoad(); } catch (e) { toast(e.message); }
}
function frFind(text) { const c = cleanInv(text); if (!c) { toast('초대 코드 여덟 글자를 확인해 주세요'); return; } setInv(c); document.activeElement.blur(); frLoad(); }
function frRename() {
  const v = $('#nmIn').value.trim().slice(0, 10); if (v) S.fr.names[frName] = v; else delete S.fr.names[frName];
  save(true); closeOv('#nameSheet'); renderFriends();
}

/* ---------- 사용법: 실제 화면을 하나씩 짚어 줘요 ---------- */
let tourAt = -1, tourL = [];
function startTour() { tourL = TOUR.filter(t => !t.league || PLATFORM.league); tourGo(0); }
const tourAtEls = () => { const t = tourL[tourAt], l = $$(t.part || t.at).filter(o => o.offsetParent); return t.one ? l.slice(-1) : l; };
function tourGo(i, back) {
  if (i >= tourL.length) return endTour(true);
  const t = tourL[tourAt = Math.max(0, i)]; opened().forEach(o => closeOv('#' + o.id)); setTab(t.tab, t.sub);
  if (!tourAtEls().length) return tourGo(back && i > 0 ? i - 1 : i + 1); // 짚을 곳이 지금 화면에 없으면 넘어가요
  $('#tour').hidden = false; $('#tour').firstElementChild.style.opacity = 0;
  tourAtEls().pop().scrollIntoView({ block: 'center' }); requestAnimationFrame(tourPlace);
  $('#trN').firstElementChild.style.width = (i + 1) / tourL.length * 100 + '%'; $('#trPrev').hidden = i === 0; $('#trN').setAttribute('aria-label', tourL.length + '단계 중 ' + (i + 1) + '단계');
  $('#trT').textContent = t.t; $('#trD').textContent = t.d; $('#trGo').textContent = i === tourL.length - 1 ? '시작하기' : '다음'; $('#trGo').focus({ preventScroll: true });
}
function tourPlace() {
  if (tourAt < 0) return;
  const R = tourAtEls().map(o => o.getBoundingClientRect()), r = { left: Math.min(...R.map(x => x.left)), top: Math.min(...R.map(x => x.top)), right: Math.max(...R.map(x => x.right)), bottom: Math.max(...R.map(x => x.bottom)) }, H = innerHeight, top = Math.max(8, r.top - 6), bot = Math.min(H - 8, r.bottom + 6), hole = $('#trHole'), box = $('#trBox'), b = box.offsetHeight;
  Object.assign(hole.style, { opacity: 1, left: Math.max(6, r.left - 6) + 'px', top: top + 'px', width: Math.min(innerWidth - 12, r.right - r.left + 12) + 'px', height: bot - top + 'px' });
  // 자리가 넓은 쪽에 설명을 놓고, 둘 다 좁으면 아래쪽에 겹쳐 놓아요
  box.style.top = (H - bot >= b + 24 ? bot + 14 : top >= b + 24 ? top - b - 14 : H - b - 20) + 'px';
}
function endTour(done) {
  if (tourAt < 0) return; tourAt = -1; $('#tour').hidden = true; track(done ? 'tour_done' : 'tour_skip');
  if (frInv) setTab('quest', 'friend'); else setTab('home');
}
window.addEventListener('resize', () => { tourPlace(); if (S && S.quitAt && tab === 'home') putPig(0); });

/* ---------- 기록: 몸 ---------- */
const nextStage = e => STAGES.find(s => s.at > e);
function stageStatusText(s, e) { const st = stageState(s, e); return st === 'done' ? '달성' : st === 'now' ? '진행 중' : left(s.at - e) + ' 뒤'; }
function renderBody() {
  const e = el(), done = STAGES.filter(s => stageState(s, e) === 'done').length, nx = nextStage(e);
  const cur = STAGES.filter(s => stageState(s, e) === 'now').pop() || STAGES.filter(s => s.at <= e).pop();
  let h = '<p class="lbl">' + (e < 0 ? '시작 전' : '지금 몸은') + '</p><p class="nt">' + esc(cur ? cur.title : '담배를 끊으면 20분 뒤부터 달라져요') + '</p>';
  const cutAt = h.length;
  if (nx) h += '<div class="nx"><span>' + esc(nx.title) + '</span><span>' + esc(left(nx.at - e)) + ' 뒤 · ' + stageRate(nx, e) + '%</span></div>' + barHtml(stageRate(nx, e) / 100);
  const at = cur ? STAGES.indexOf(cur) : -1;
  $('#nowCard').innerHTML = h.slice(0, cutAt) + '<div class="segs" role="img" aria-label="' + STAGES.length + '단계 중 ' + done + '단계 달성">' + STAGES.map((s, i) => '<i class="' + stageState(s, e) + (i === at ? ' at' : '') + '"></i>').join('') + '</div><p class="done-n"><b>' + done + '단계 달성</b><span>' + STAGES.length + '단계 중' + qh('body', '회복 단계') + '</span></p>' + h.slice(cutAt);
  // 지금 단계와 앞으로 올 세 단계만. 나머지는 모두 보기에서
  const few = [...(cur ? [cur] : []), ...STAGES.filter(s => s.at > e).slice(0, 3)];
  $('#stMore').innerHTML = moreRow('st', STAGES.length + '단계 모두 보기'); $('#lifeNote').hidden = !more.st;
  $('#stages').innerHTML = (more.st ? STAGES : few).map(s => {
    const st = stageState(s, e), r = stageRate(s, e);
    return '<li class="' + st + '" data-act="stage" data-id="' + s.id + '" role="button" tabindex="0"><span class="dot"' + (st === 'done' ? '' : ' style="--p:' + r + '"') + '></span><span><span class="when">' + esc(s.label) + '</span><p class="tt">' + esc(s.title) + '</p></span><span class="st">' + esc(stageStatusText(s, e)) + '<small>' + r + '%</small></span></li>';
  }).join('');
  $('#lifeNote').innerHTML = esc(LIFE_NOTE.text) + ' (' + LIFE_NOTE.src.map(k => '<a href="' + SOURCES[k].url + '" target="_blank" rel="noopener">' + SOURCES[k].name + '</a>').join(', ') + ')';
}
function openStage(id) {
  const s = STAGES.find(x => x.id === id); if (!s) return; dqAuto('body');
  const e = el(), st = stageState(s, e), reach = S.quitAt + (st === 'now' ? s.end : s.at), r = stageRate(s, e);
  $('#stCat').textContent = CATS[s.cat];
  $('#stWhen').textContent = '금연 ' + s.label + (s.end ? '' : ' 뒤');
  $('#stT').textContent = s.title;
  $('#stStatus').innerHTML = barHtml(r / 100) + '<p>' + r + '% · ' + (st === 'done' ? fmtDate(S.quitAt + (s.end || s.at)) + '에 달성했어요' : st === 'now' ? fmtDate(reach) + '쯤 끝나요' : fmtDate(reach) + '쯤 · ' + esc(left(s.at - e)) + ' 남음') + '</p>';
  $('#stText').textContent = s.text;
  $('#stTip').hidden = !s.tip; $('#stTip').textContent = s.tip || '';
  $('#stSrc').innerHTML = '출처 · ' + s.src.map(k => '<a href="' + SOURCES[k].url + '" target="_blank" rel="noopener">' + esc(SOURCES[k].name) + '</a>').join(', ');
  openOv('#stageSheet');
}
function checkSeen() {
  const e = el(); if (e < 0) return;
  const last = STAGES.filter(s => s.at <= e).pop(); if (!last) return;
  if (!S.seen) { S.seen = last.at; save(); return; }
  if (last.at > S.seen) { S.seen = last.at; save(); toast(last.label + ' · ' + last.title); }
}

/* ---------- 기록: 욕구 ---------- */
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
// 이번 시도의 첫 주와 최근 7일의 하루 평균 흡연 욕구 비교
function cravDrop() {
  const e = el(); if (e < 8 * DAY) return { wait: Math.ceil(8 - e / DAY) };
  const q = S.quitAt, now = Date.now(), from = Math.max(q + 7 * DAY, now - 7 * DAY), span = (now - from) / DAY;
  const a = C.filter(x => x.at >= q && x.at < q + 7 * DAY).length, b = C.filter(x => x.at >= from).length;
  if (a < 3) return { few: true };
  const ra = a / 7, rb = b / span;
  return { pct: Math.round((1 - rb / ra) * 100), ra, rb };
}
let cvSpan = 'd', cvSel = -1;
const CV = { d: ['14일', 14, 1], w: ['12주', 12, 7] };
function cravChart() {
  const [, n, step] = CV[cvSpan], B = cravBins(C, Date.now(), n, step), sel = B[cvSel], sum = B.reduce((a, b) => [a[0] + b.ok, a[1] + b.bad], [0, 0]);
  const say = b => '참음 ' + b.ok + '번' + (b.bad ? ', 피움 ' + b.bad + '번' : ''), when = b => step === 1 ? fmtDay(b.from) : fmtDay(b.from) + ' ~ ' + fmtDay(b.to);
  return '<div class="cv-h"><p id="cvRead">' + (sel ? '<b>' + when(sel) + '</b>' + say(sel) : '<b>최근 ' + CV[cvSpan][0] + '</b>' + say({ ok: sum[0], bad: sum[1] })) + '</p><div class="segm mini" role="tablist" aria-label="기간">' + segHtml(Object.entries(CV).map(([k, v]) => [k, v[0]]), cvSpan, 'cvSpan') + '</div></div>' +
    columns(B.map((b, i) => ({ ok: b.ok, bad: b.bad, label: i === 0 ? fmtMD(b.from) : i === n - 1 ? (step === 1 ? '오늘' : '이번 주') : i === Math.floor(n / 2) ? fmtMD(b.from) : '', tip: when(b) + ' ' + say(b) })), { act: 'cvBar', sel: cvSel }) +
    (C.some(x => x.outcome === 'smoked') ? '<div class="legend"><span><i style="background:var(--g)"></i>참음</span><span><i style="background:var(--c)"></i>피움</span></div>' : '');
}
// 상황별 횟수. plan이면 정해 둔 행동도 같이 보여 줘요
function trigRows(list, plan) {
  const by = {}; list.forEach(x => { const r = by[x.trigger] = by[x.trigger] || { n: 0, ok: 0 }; r.n++; if (x.outcome === 'resisted') r.ok++; });
  const T = Object.entries(by).sort((a, b) => b[1].n - a[1].n).slice(0, 5), mx = T.length ? T[0][1].n : 1;
  return T.map(([k, r]) => '<li><div class="tn"><b>' + esc(TN[k] || '기타') + '</b><span>' + r.n + '번' + (r.ok < r.n ? ' 중 ' + r.ok + '번 참음' : '') + '</span></div>' + hbar([[r.ok, 'ok'], [r.n - r.ok, 'bad']], mx) + (!plan ? '' : S.plans[k] ? '<em>' + esc(S.plans[k]) + '</em>' : k !== 'other' ? '<button data-act="plans">뭘 할지 정하기</button>' : '') + '</li>').join('');
}
const HB = ['0~4시', '4~8시', '8~12시', '12~16시', '16~20시', '20~24시'];
let logAll = false;
function renderCrav() {
  const R = gLogs(), n = C.length, rn = R.length, cd = cravDrop();
  $('#headline').innerHTML = n ? num(okCount(R)) + '번 참음' + (again() ? '<small class="bl">마지막으로 피운 뒤</small>' : '') : '아직 기록 없음';
  $('#cravChart').innerHTML = n ? cravChart() : '<p class="cap" style="margin-top:6px">피우고 싶을 때 빨간 버튼을 누르면 여기에 쌓여요.</p>';
  const dr = $('#drop'); dr.hidden = !!(cd.wait || cd.few); if (!dr.hidden) dr.textContent = cd.pct > 0 ? '첫 주보다 하루 평균 ' + cd.pct + '% 줄었어요' : cd.pct < 0 ? '첫 주보다 하루 평균 ' + -cd.pct + '% 늘었어요' : '첫 주와 비슷해요';
  $('#manualForm').hidden = !more.man; $('#manBtn').setAttribute('aria-expanded', more.man);
  $('#pat').hidden = $('#whenCard').hidden = !rn; $('#logCard').hidden = !n;
  if (!n) { $('#log').innerHTML = ''; return; }
  $('#patT').innerHTML = trigRows(R, true);
  const { hour } = whenCounts(R), ph = peaksOf(hour);
  // 기록이 적거나 가장 많은 칸이 셋 이상이면 어느 때라고 말하지 않아요
  if (rn < 3 || ph.length > 2) ph.length = 0;
  $('#whenH').textContent = !ph.length ? '시간대' : ph.map(i => HB[i]).join(', ') + '에 가장 많아요';
  $('#patH').innerHTML = columns(hour.map((v, i) => ({ ok: v, label: i * 4 + '시', tip: HB[i] + ' ' + v + '번' })), { hot: ph });
  $('#log').innerHTML = C.slice(0, logAll ? 100 : 5).map(x => '<li><span class="w">' + esc(fmtShort(x.at)) + '</span><span class="t">' + esc(TN[x.trigger] || '기타') + '</span><span class="' + (x.outcome === 'smoked' ? 'bad' : 'ok') + '">' + (x.outcome === 'smoked' ? '피움' : '참음') + '</span><button class="x" data-act="delc" data-id="' + esc(x.id) + '" aria-label="삭제">×</button></li>').join('');
  const m = $('#logMore'); m.hidden = n <= 5; m.textContent = logAll ? '접기' : '더 보기';
}

/* ---------- 기록: 달력과 배지 ---------- */
let calM = null;
function dayFree(t0) {
  const t1 = t0 + DAY, now = Date.now(); if (t0 > now) return null;
  return [...S.attempts, { start: S.quitAt, end: now }].some(r => t1 > r.start && t0 <= r.end);
}
function renderCal() {
  const now = new Date(); if (!calM) calM = new Date(now.getFullYear(), now.getMonth(), 1);
  const y = calM.getFullYear(), m = calM.getMonth(), days = new Date(y, m + 1, 0).getDate(), tk = todayKey();
  const st = dayStates(), cnt = { sm: 0, ck: 0, fr: 0 };
  let h = '<div class="cal-h"><button class="prev" data-act="calMove" data-d="-1" aria-label="이전 달">' + CHEV + '</button><b>' + y + '년 ' + (m + 1) + '월</b><button data-act="calMove" data-d="1" aria-label="다음 달">' + CHEV + '</button></div><div class="cal">' + WD.map(d => '<span class="cw">' + d + '</span>').join('') + '<span></span>'.repeat(calM.getDay());
  for (let d = 1; d <= days; d++) {
    const t0 = new Date(y, m, d).getTime(), s = st(t0); if (s in cnt) cnt[s]++;
    h += '<span class="cd2 ' + (s === 'ck' ? 'fr ckd' : s === '' ? 'off' : s) + (dayKey(t0) === tk ? ' td' : '') + '">' + d + '</span>';
  }
  $('#calCard').innerHTML = h + '</div><div class="cal-sum"><span class="ck"><i></i>체크한 날<b>' + cnt.ck + '일</b></span><span class="fr"><i></i>담배 없는 날<b>' + (cnt.ck + cnt.fr) + '일</b></span>' + (cnt.sm ? '<span class="sm"><i></i>피운 날<b>' + cnt.sm + '일</b></span>' : '') + '</div>';
}
// 지난 도전과 이번 도전이 이어진 날
function renderTries() {
  const c = $('#tryCard'), all = runs(); c.hidden = all.length < 2; if (c.hidden) return;
  const top = all.find(x => x.best), L = all.slice(0, 5); if (top && !L.includes(top)) L.push(top); const mx = Math.max(top ? top.ms : 0, 1);
  c.innerHTML = '<h3>이어 온 날<small>' + num(all.length) + '번 도전</small></h3>' + L.map(x => '<div class="cmp' + (x.now ? ' me' : '') + '"><span>' + (x.now ? '이번' : fmtMD(x.start) + ' 시작') + '</span>' + hbar([[Math.max(x.ms, mx * .01), x.now ? 'ok' : 'mute']], mx) + '<b>' + lenText(x.ms) + '</b>' + (Number.isFinite(x.grown) || x.best ? '<small>' + (Number.isFinite(x.grown) ? esc(plantName(x.grown) + ' · 저금통 ' + won(x.pig)) : '') + (x.best ? BEST : '') + '</small>' : '') + '</div>').join('');
}
const BADGES = [
  { id: 'd1', days: 1, name: '첫 하루', t: '1' }, { id: 'd3', days: 3, name: '3일', t: '3' }, { id: 'd7', days: 7, name: '1주', t: '7' }, { id: 'd14', days: 14, name: '2주', t: '14' },
  { id: 'd30', days: 30, name: '1개월', t: '30' }, { id: 'd50', days: 50, name: '50일', t: '50' }, { id: 'd100', days: 100, name: '100일', t: '100' }, { id: 'd200', days: 200, name: '200일', t: '200' }, { id: 'd365', days: 365, name: '1년', t: '365' },
  { id: 'r1', name: '처음 참은 날', ic: 'shield', ok: () => C.some(x => x.outcome === 'resisted') },
  { id: 'r10', name: '10번 참기', ic: 'shield', ok: () => C.filter(x => x.outcome === 'resisted').length >= 10 },
  { id: 'c7', name: '7일 연속 체크', ic: 'leaf', ok: () => maxCheckStreak() >= 7 },
  { id: 'rw1', name: '첫 보상', ic: 'gift', ok: () => (S.rewardsDone || []).length > 0 },
  { id: 'mv1', name: '첫 저축', ic: 'won', ok: () => S.moves.length > 0 },
  ...(PLATFORM.league ? [{ id: 'lg1', name: '대회 완주', ic: 'trophy', ok: () => S.lg.wins.length > 0 }] : []),
  ...CHAPTERS.map((c, i) => ({ id: 'q' + (i + 1), name: (i + 1) + '장 완료', ic: 'crown', ok: () => c.quests.every(q => S.quest.done[q.id]) }))
];
const badgeEarned = b => b.days ? farthest() >= b.days * DAY : b.ok();
// 끝난 대회 배지는 이미 받은 사람에게만 보여요
const badgeList = () => BADGES.filter(b => b.id !== 'lg1' || badgeEarned(b));
function renderBadges() {
  const e = Math.max(0, el()), all = badgeList();
  const best = Math.max(0, farthest()) / DAY, i = BADGES.findIndex(b => b.days && b.days > best), nb = BADGES[i], from = i > 0 ? BADGES[i - 1].days : 0;
  $('#badges').innerHTML = (more.bd ? all : all.filter(b => badgeEarned(b) || b === nb)).map(b => { const on = badgeEarned(b); return '<li class="' + (on ? 'on' : '') + '"><span class="bd" aria-hidden="true">' + (b.t || icon(b.ic)) + '</span><b>' + esc(b.name) + '</b>' + (!on && b.days ? '<small>D-' + Math.ceil(b.days - e / DAY) + '</small>' : '') + '</li>'; }).join('');
  $('#badgeN').textContent = all.length + '개 중 ' + all.filter(badgeEarned).length + '개'; $('#bdMore').textContent = more.bd ? '접기' : '모두 보기'; $('#bdMore').setAttribute('aria-expanded', more.bd);
  $('#badgeNext').hidden = !nb; if (nb) $('#badgeNext').innerHTML = '<div class="nx"><span>다음 배지 · ' + esc(nb.name) + '</span><span>' + left(nb.days * DAY - e) + ' 뒤</span></div>' + barHtml((e / DAY - from) / (nb.days - from));
}
function checkBadges() {
  if (!S || !S.quitAt) return;
  const got = BADGES.filter(badgeEarned).map(b => b.id);
  if (!Array.isArray(S.badgesSeen)) { S.badgesSeen = got; save(); return; }
  const fresh = got.filter(id => !S.badgesSeen.includes(id)); if (!fresh.length) return;
  S.badgesSeen = [...S.badgesSeen, ...fresh]; save();
  toast('새 배지 · ' + fresh.map(id => BADGES.find(b => b.id === id).name).join(', ')); renderBadges();
}
function renderLog() {
  $('#logSeg').innerHTML = segHtml([['week', '주간'], ['body', '몸'], ['crav', '담배 생각'], ['cal', '달력']], sub, 'sub');
  $$('[data-sub]').forEach(v => v.hidden = v.dataset.sub !== sub);
  renderWeek(); renderBody(); renderCrav(); renderCal(); renderBadges();
}

/* ---------- 나 ---------- */
const rowBtn = (act, ic, title, small, val) => '<button class="row tap" data-act="' + act + '">' + gl(icon(ic)) + '<span class="rt"><b>' + esc(title) + '</b>' + (small ? '<small>' + esc(small) + '</small>' : '') + '</span>' + (val ? '<span class="val">' + esc(val) + '</span>' : '') + CHEV + '</button>';
function pledgeState() { const P = S.pledge; if (!(P.amount > 0 && P.holder)) return 'none'; if (P.broken) return 'broken'; if (Date.now() > P.until) return 'done'; return 'active'; }
function renderMe() {
  const P = S.pledge, ps = pledgeState();
  $('#meTotal').innerHTML = rowBtn('total', 'stairs', '누적 기록 보기', '금연 ' + num(freeDays()) + '일 · ' + won(saved()));
  $('#meVows').innerHTML = rowBtn('reasons', 'heart', '끊는 이유', S.reasons[0] || '', S.reasons.length ? S.reasons.length + '개' : '적기') +
    rowBtn('note', 'note', '힘들 때 볼 한마디', S.note, S.note ? '' : '적기') +
    rowBtn('letters', 'mail', '편지함', waiting(S.letters, Date.now())[0] ? dayWord(waiting(S.letters, Date.now())[0]) + ' 열려요' : '', S.letters.length ? S.letters.length + '통' : '쓰기') +
    rowBtn('plans', 'list', '이럴 땐 이렇게', '', TRIG.filter(t => S.plans[t[0]]).length + '개') +
    (ps === 'none' ? '' : rowBtn('pledge', 'won', '서약금', won(P.amount) + ' · ' + P.holder, ps === 'active' ? left(P.until - Date.now()) + ' 남음' : ps === 'done' ? '돌려받기' : '어겼어요'));
  renderTodos();
  $('#meSet').innerHTML = rowBtn('settings', 'gear', '금연 정보', '하루 ' + S.perDay + '개비 · 한 갑 ' + won(S.price)) + (TOSS ? (alList().length ? rowBtn('alarm', 'bell', '알림', '', alAny() ? '켜짐' : '꺼짐') : '') : rowBtn('notify', 'bell', '알림', '', S.notify.on ? '켜짐' : '꺼짐')) +
    '<label class="row">' + gl(icon('walk')) + '<span class="rt"><b>정원 움직임</b>' + (calm() && quiet.matches && S.motion === undefined ? '<small>휴대폰에서 동작 줄이기를 켜 둬서 꺼져 있어요</small>' : '') + '</span><input type="checkbox" class="sw" id="gdMove"' + (calm() ? '' : ' checked') + '></label>' +
    '<label class="row">' + gl(icon('snap')) + '<span class="rt"><b>담배 부러뜨리기</b><small>피우고 싶을 때 먼저 나와요</small></span><input type="checkbox" class="sw" id="snOn"' + (S.snap === false ? '' : ' checked') + '></label>' +
    rowBtn('cheerAll', 'heart', '문구 맵기', '', TONES[toneOf(S.notify.tone)]) +
    rowBtn('openImport', 'save', '기록 백업') + rowBtn('tour', 'flag', '사용법 다시 보기') + rowBtn('sources', 'book', '근거');
  $('#meWipe').innerHTML = '<button class="row tap" data-act="askWipe">' + gl(icon('reset'), 'red') + '<span class="rt"><b class="red">초기화</b></span></button>';
  $('#ver').textContent = '버전 ' + APP_VERSION + ' · 바뀐 내용';
}
/* 누적 기록: 지난 도전까지 모두 합친 값은 여기에서만 보여 줘요 */
function openTotal() {
  const now = Date.now(), w = saved(), from = Math.min(now, firstStart()), done = S.rewardsDone || [], moved = movedSum(S.moves);
  $('#ttBig').innerHTML = num(w) + '<em>원</em>'; $('#ttSub').textContent = fmtDate(from) + '부터 아낀 돈';
  const ch = $('#ttChart'); ch.hidden = w <= 0; if (w > 0) { ch.innerHTML = moneyChart({ start: from, now, end: now, saved: w, money: w, pts: moneyPoints(past(), S.quitAt, now, w) }, [fmtMD(from), '오늘']); ch.setAttribute('aria-label', fmtDay(from) + '부터 오늘까지 ' + won(w)); }
  $('#ttStats').innerHTML = [[num(freeDays()) + '일', '금연'], [num(unsmoked()) + '개비', '안 피움'], [num(okCount(C)) + '번', C.length + '번 중 참음']].map(x => '<div><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>').join('');
  renderTries(); $('#ttTrig').hidden = !C.length; $('#ttTrigL').innerHTML = trigRows(C);
  $('#ttMore').innerHTML = (moved ? '<div class="row"><span class="rt"><b>저축 계좌로 옮긴 돈</b></span><span class="val">' + esc(won(moved)) + '</span></div>' : '') + (done.length ? doneRows(done) : ''); $('#ttMore').hidden = !moved && !done.length;
  openOv('#totalSheet');
}
function renderReasons() {
  $('#reasons').innerHTML = S.reasons.map((r, i) => '<li><span class="rt"><b>' + esc(r) + '</b></span><button class="x" data-act="delReason" data-i="' + i + '" aria-label="삭제">×</button></li>').join('');
  $('#reasonSug').innerHTML = SUG.filter(s => !S.reasons.includes(s)).map(s => '<button class="chip" data-act="sugReason" data-v="' + esc(s) + '">' + esc(s) + '</button>').join('');
}
function addReason(v) { if (!v || S.reasons.length >= 10) return; S.reasons.push(v); save(true); renderReasons(); renderAll(); syncPushSoon(); }
function openPlans() { $('#plans').innerHTML = TRIG.filter(t => t[0] !== 'other').map(t => '<label class="row"><span>' + esc(t[1]) + '</span><input data-plan="' + t[0] + '" value="' + esc(S.plans[t[0]] || '') + '" maxlength="40"></label>').join(''); openOv('#planSheet'); }
function openPledge() { $('#plAmt').value = S.pledge.amount || ''; $('#plWho').value = S.pledge.holder || ''; $('#plUntil').value = S.pledge.until ? toDateInput(S.pledge.until) : ''; renderPledgeStatus(); openOv('#pledgeSheet'); }
function renderPledgeStatus() {
  const st = pledgeState(), P = S.pledge;
  $('#plStatus').innerHTML = st === 'none' ? '' : st === 'active' ? '<span class="pill ok">' + esc(left(P.until - Date.now())) + ' 남았어요</span>' : st === 'done' ? '<span class="pill ok">약속 지켰어요. 돌려받으세요</span>' : '<span class="pill bad">약속을 못 지켰어요</span> <button class="btn small" data-act="newPledge">새 서약</button>';
}

/* ---------- 할 일 ---------- */
let tkId = '', tkNew = false, tkAll = false, tkDel = false;
const taskOf = id => S.tasks.find(t => t.id === id), tkName = t => t.title || (guideOf(t.id) || {}).title || '';
const timeText = v => { const [h, m] = v.split(':').map(Number); return (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + '시' + (m ? ' ' + m + '분' : ''); };
const dayGap = key => Math.round((Date.parse(key) - Date.parse(todayKey())) / DAY);
const dayText = key => { const d = dayGap(key); return d === 0 ? '오늘' : d === 1 ? '내일' : d < 0 ? -d + '일 지남' : fmtDay(fromDateInput(key)); };
function taskSmall(t) {
  const on = t.steps.filter(s => s.on).length, st = streakOf(t, todayKey());
  return [t.rep ? REPEATS[t.rep] : '', t.time && !t.doneAt ? timeText(t.time) : '', st > 1 ? st + '번 연속' : '', on < t.steps.length && !t.doneAt ? on + ' / ' + t.steps.length : '', t.visits.length ? '방문 ' + t.visits.length + '번' : '', t.date && t.place ? t.place : ''].filter(Boolean).join(' · ');
}
function taskRow(t) {
  const key = todayKey(), done = isDone(t, key), k = done ? '' : nextKey(t, key), sm = taskSmall(t);
  return '<div class="row q tk' + (done ? ' on' : '') + '"><button class="ckb" data-act="tkCheck" data-id="' + esc(t.id) + '" aria-pressed="' + done + '" aria-label="' + esc(tkName(t)) + ' 완료"><span class="ck">' + CHECK + '</span></button><button class="tkb" data-act="task" data-id="' + esc(t.id) + '"><span class="rt"><b>' + esc(tkName(t)) + '</b>' + (sm ? '<small>' + esc(sm) + '</small>' : '') + '</span>' +
    (k ? '<span class="val' + (dayGap(k) < 0 ? ' late' : '') + '">' + esc(dayText(k)) + '</span>' : '') + CHEV + '</button></div>';
}
const taskList = () => { const pl = taskOf('pledge'); if (pl && !pl.doneAt && pledgeState() !== 'none') { pl.doneAt = Date.now(); S.todo.pledge = true; } return sorted(S.tasks.filter(t => !t.gone && tkName(t).trim()), todayKey()); };
function renderTodos() {
  const key = todayKey(), L = taskList(), open = L.filter(t => bucket(t, key) !== 'done'), done = L.filter(t => bucket(t, key) === 'done');
  $('#todo').innerHTML = (more.td ? open : open.slice(0, 3)).map(taskRow).join('') + (open.length > 3 ? moreRow('td', open.length + '개 모두 보기') : '') + '<button class="row tap add" data-act="tkNew"><i class="plus" aria-hidden="true"></i><span class="rt"><b>할 일 추가</b></span></button>';
  const d = $('#todoDone'); d.hidden = !done.length;
  d.innerHTML = '<button class="row tap" data-act="tkAll" aria-expanded="' + tkAll + '"><span class="rt"><b>끝낸 할 일</b></span><span class="val">' + done.length + '개</span>' + CHEV + '</button>' + (tkAll ? done.map(taskRow).join('') : '');
}
// 오늘 탭에는 오늘 할 일과 날짜가 지난 할 일만
function renderTodoCard() {
  const key = todayKey(), L = taskList().filter(t => bucket(t, key) === 'today'), c = $('#todoCard'); c.hidden = !L.length; if (!L.length) return;
  c.innerHTML = '<div class="day-h"><b>할 일</b><button class="go" data-act="tkMore">모두 보기</button></div>' + L.slice(0, 4).map(taskRow).join('');
}
function taskSaved(t) { if (guideOf(t.id)) S.todo[t.id] = !!t.doneAt; save(true); renderTodos(); renderTodoCard(); renderDay(); renderQuest(); syncPushSoon(); }
function openTask(id) { const t = taskOf(id); if (!t) return; tkId = id; delete t.gone; tkDel = false; tkNew = !tkName(t); renderTask(); openOv('#taskSheet'); }
function newTask(o) { const t = normTask({ id: 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ...o }); S.tasks.push(t); openTask(t.id); return t; }
function taskClosed() { const t = taskOf(tkId); if (t && !tkName(t).trim()) S.tasks = S.tasks.filter(x => x !== t); tkId = ''; if (t) { t.title = t.title.trim(); taskSaved(t); } }
const canRemind = () => TOSS ? alList().some(a => a.id === 'todo') : pushCapable();
const tellText = () => { const d = Math.floor(el() / DAY); return (d >= 1 ? '담배 끊은 지 ' + num(d) + '일 됐어.' : '오늘부터 담배를 끊었어.') + ' 나한테 담배 권하지 말고, 힘들어하면 말려 줘.'; };
function renderTask() {
  const t = taskOf(tkId), g = guideOf(tkId), kind = g ? g.kind : '', key = todayKey(), done = isDone(t, key), opt = (v, x, on) => '<option value="' + v + '"' + (on ? ' selected' : '') + '>' + esc(x) + '</option>';
  const gone = GUIDES.filter(x => (taskOf(x.id) || {}).gone), chips = (act, L) => '<div class="chips">' + L.map(x => '<button class="chip" data-act="' + act + '" data-v="' + esc(x[0]) + '" data-r="' + esc(x[1] || '') + '">' + esc(x[2] || x[0]) + '</button>').join('') + '</div>';
  const field = (id, label, v, ph) => '<label class="row"><span>' + label + '</span><input id="' + id + '" value="' + esc(v) + '" maxlength="40" placeholder="' + ph + '" autocomplete="off"></label>';
  let h = g ? '<h2 class="big-t">' + esc(g.title) + '</h2><p class="cap">' + esc(g.why) + '</p>' : '<input id="tkTitle" class="big-in" maxlength="40" placeholder="뭘 할까요?" value="' + esc(t.title) + '" autocomplete="off" aria-label="할 일">';
  if (!g && !t.title) h += chips('tkIdea', [...gone.map(x => ['guide:' + x.id, '', x.title]), ...IDEAS]);
  if (kind === 'pledge') h += '<button class="btn wide tinted" data-act="tkPledge">' + (pledgeState() === 'none' ? '금액과 맡길 사람 정하기' : won(S.pledge.amount) + ' · ' + esc(S.pledge.holder)) + '</button>';
  if (kind === 'people') h += '<div class="bubble">' + esc(tellText()) + '</div><button class="btn wide tinted" data-act="tkSend">메시지 보내기</button>';
  if (kind !== 'pledge') h += (t.steps.length ? '<div class="group in">' + t.steps.map((s, i) => '<div class="row q tk' + (s.on ? ' on' : '') + '"><button class="tkb" data-act="tkStep" data-i="' + i + '" aria-pressed="' + s.on + '"><span class="ck">' + CHECK + '</span><span class="rt"><b>' + esc(s.t) + '</b></span></button><button class="x" data-act="tkStepDel" data-i="' + i + '" aria-label="지우기">×</button></div>').join('') + '</div>' : '') +
    '<form class="addrow" id="tkStepForm"><input id="tkStepIn" maxlength="40" placeholder="' + (kind === 'people' ? '알릴 사람' : '세부 항목') + '" autocomplete="off" aria-label="' + (kind === 'people' ? '알릴 사람' : '세부 항목') + '"><button class="btn tinted">추가</button></form>';
  if (kind === 'daily') h += '<h3>매일 할 일로 만들기</h3>' + chips('tkDaily', DAILY_AID.map(x => [x]));
  h += '<div class="group in">' + (kind === 'visit' ? field('tkPlace', '장소', t.place, t.id === 'clinic' ? '보건소 이름' : '병원 이름') : '') +
    '<label class="row"><span>' + (kind === 'visit' ? '예약한 날' : t.rep ? '시작하는 날' : '날짜') + '</span><input type="date" id="tkDate" value="' + t.date + '"></label>' +
    '<label class="row"><span>시각</span><select class="mini" id="tkTime">' + opt('', '안 정함', !t.time) + [...new Set([...TIMES, ...(t.time ? [t.time] : [])])].sort().map(x => opt(x, timeText(x), x === t.time)).join('') + '</select></label>' +
    (g ? '' : '<label class="row"><span>반복</span><select class="mini" id="tkRep">' + Object.entries(REPEATS).map(x => opt(x[0], x[1], x[0] === t.rep)).join('') + '</select></label>') +
    (t.time && canRemind() ? '<label class="row"><span class="rt">이 시각에 알림</span><input type="checkbox" class="sw" id="tkRem"' + (remindOn(t) ? ' checked' : '') + '></label>' : '') + '</div>';
  if (kind === 'visit') h += '<div class="row2"><a class="btn" target="_blank" rel="noopener" href="https://map.naver.com/p/search/' + encodeURIComponent(t.place.trim() || (t.id === 'clinic' ? '보건소' : '병원')) + '">지도에서 찾기</a><button class="btn" data-act="tkVisit">다녀왔어요</button></div>' +
    (t.visits.length ? '<ul class="rows inset">' + t.visits.map((d, i) => '<li><span class="rt"><b>' + fmtDate(fromDateInput(d)) + '</b></span><span class="val">' + (i + 1) + '번째 방문</span></li>').reverse().join('') + '</ul>' : '');
  if (!g || kind === 'visit') h += '<textarea id="tkNote" rows="3" maxlength="300" placeholder="' + (t.id === 'doctor' ? '증상과 물어볼 것' : '메모') + '" aria-label="메모">' + esc(t.note) + '</textarea>';
  if (!tkNew) h += '<button class="btn wide big ' + (done ? '' : 'pri') + '" data-act="tkDone">' + (done ? '다시 하기' : t.rep ? '오늘 했어요' : '다 했어요') + '</button><button class="link red" data-act="tkRemove">' + (tkDel ? '한 번 더 누르면 지워져요' : '할 일 지우기') + '</button>';
  $('#taskBody').innerHTML = h;
}
const remindOn = t => t.rem && (TOSS ? S.alarm.on.todo : S.notify.on);
function taskDone(t, on) { setDone(t, on, todayKey(), Date.now()); if (on) { if (navigator.vibrate) navigator.vibrate(12); } taskSaved(t); }
async function taskRemind(t, on) {
  if (on && TOSS && !S.alarm.on.todo) await alToggle('todo', true); else if (on && !TOSS && !S.notify.on) await pushOn();
  t.rem = on && (TOSS ? S.alarm.on.todo : S.notify.on); taskSaved(t); if (tkId === t.id) renderTask();
}
// 날짜나 시각을 바꾸면: 시각·반복만 고르면 오늘부터, 끝낸 예약을 다시 잡으면 다시 할 일로
const taskWhen = f => x => { const t = taskOf(tkId); f(t, x.value); if ((t.time || t.rep) && !t.date) t.date = todayKey(); if (t.date && t.doneAt && (guideOf(t.id) || {}).kind === 'visit') t.doneAt = 0; if (!t.time) t.rem = false; taskSaved(t); renderTask(); };
const TASK_IN = {
  tkDate: taskWhen((t, v) => { t.date = v; if (!v) { t.time = ''; t.rep = ''; } }), tkTime: taskWhen((t, v) => { t.time = v; }),
  tkRep: taskWhen((t, v) => { if (t.doneAt && v) t.doneAt = 0; t.rep = v; }), tkRem: x => taskRemind(taskOf(tkId), x.checked)
};
const TASK_ACTS = {
  task: b => openTask(b.dataset.id), tkNew: () => { newTask({}); $('#tkTitle').focus({ preventScroll: true }); }, tkAll: () => { tkAll = !tkAll; renderTodos(); },
  tkMore: () => { more.td = true; renderTodos(); setTab('me'); $('#todoH').scrollIntoView({ block: 'start' }); },
  tkCheck: b => { const t = taskOf(b.dataset.id); taskDone(t, !isDone(t, todayKey())); },
  tkDone: () => { const t = taskOf(tkId), on = !isDone(t, todayKey()); taskDone(t, on); if (on) closeOv('#taskSheet'); else renderTask(); },
  tkStep: b => { const t = taskOf(tkId), was = t.doneAt; toggleStep(t, +b.dataset.i, Date.now()); taskSaved(t); renderTask(); if (!was && t.doneAt) toast('다 했어요'); },
  tkStepDel: b => { const t = taskOf(tkId); t.steps.splice(+b.dataset.i, 1); taskSaved(t); renderTask(); },
  tkIdea: b => { const v = b.dataset.v; if (v.startsWith('guide:')) { const n = tkId; tkId = ''; S.tasks = S.tasks.filter(t => t.id !== n); openTask(v.slice(6)); return; } const t = taskOf(tkId); t.title = v; t.rep = b.dataset.r; if (t.rep) t.date = todayKey(); taskSaved(t); renderTask(); },
  tkDaily: b => { newTask({ title: b.dataset.v, rep: 'day', date: todayKey(), time: '09:00' }); },
  tkVisit: () => { const t = taskOf(tkId); addVisit(t, todayKey(), Date.now()); taskSaved(t); renderTask(); toast('방문을 기록했어요'); },
  tkSend: () => shareMsg(tellText()),
  tkPledge: () => { closeOv('#taskSheet'); openPledge(); },
  tkRemove: () => { if (!tkDel) { tkDel = true; renderTask(); return; } const t = taskOf(tkId); if (guideOf(t.id)) { t.gone = true; t.rem = false; } else S.tasks = S.tasks.filter(x => x !== t); tkId = ''; closeOv('#taskSheet'); save(true); renderAll(); syncPushSoon(); }
};
async function shareMsg(text) {
  if (await PLATFORM.shareText(text)) return;
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('복사했어요'); } catch (e) { toast('메시지를 보내지 못했어요'); }
}

/* ---------- 화면 전환 ---------- */
// 한 화면에서 오류가 나도 나머지 화면과 서버 연결은 계속해요. 오류는 개발자 도구에 그대로 남아요
const safely = (...L) => L.forEach(f => { try { f(); } catch (e) { setTimeout(() => { throw e; }); } });
function renderAll() { setCalm(); if (!S || !S.quitAt) return; safely(renderHome, renderReward, renderQuest, renderRank, renderFriends, renderLog, renderMe); }
function setTab(t, s, keep) {
  if (!TABS.some(x => x[0] === t)) { const o = OLD[t] || ['home']; t = o[0]; s = s || o[1]; }
  if (s) setSub(s);
  if (t === 'home' && tab !== 'home' && S && S.quitAt) { cheerCur = ''; renderCheer(); renderBest(); requestAnimationFrame(renderLevel); } // 오늘 탭으로 돌아올 때마다 새 문구
  if (t === 'reward' && tab !== t && 'IntersectionObserver' in window) { rcDone = false; if (!quiet.matches) $('#rcPaper').classList.add('wait'); }
  tab = t; ls.set(TK, t);
  // 안내가 실제로 보인 날을 남겨요. 다른 화면으로 바로 들어온 날은 세지 않아요
  if (t === 'home' && S && S.quitAt && !S.newsDay && !$('#newsCard').hidden) { S.newsDay = NEWS.v + ' ' + todayKey(); save(true); }
  $$('[data-view]').forEach(v => v.hidden = v.dataset.view !== t);
  $('#tabs').innerHTML = TABS.map(x => '<button data-act="tab" data-t="' + x[0] + '"' + (x[0] === t ? ' aria-current="page"' : '') + '>' + icon(x[2]) + '<span>' + x[1] + '</span></button>').join('');
  $('#topT').textContent = TABS.find(x => x[0] === t)[1];
  if (t === 'log') renderLog();
  if (t === 'quest') { chOpen = null; safely(renderQuest, renderRank, renderFriends); subLoad(); }
  tabDot();
  if (!keep) window.scrollTo(0, 0);
}
const subLoad = () => { if (tab !== 'quest') return; if (qsub === 'rank') rkLoad(); else if (qsub === 'friend') frLoad(); };
const onScroll = () => $('#topbar').classList.toggle('on', window.scrollY > 56 && !$('#app').hidden);
window.addEventListener('scroll', onScroll, { passive: true });
function show() {
  $('#loading').hidden = true;
  const has = !!(S && S.quitAt);
  $('#setup').hidden = has; $('#app').hidden = !has; $('#nav').hidden = !has;
  if (has) { renderAll(); setTab(tab); checks(); if ((S.fr.on || frInv) && !(tab === 'quest' && qsub === 'friend')) frLoad(); if (!(tab === 'quest' && qsub === 'rank')) rkSync(); }
  else { if (!$('#s_quit').value) $('#s_quit').value = toLocalInput(Date.now()); renderSetup(); $('#s_inv').hidden = !frInv; }
}
function checks() { questInit(); checkSeen(); checkFood(); checkBadges(); }
function setSub(s) { if (['quest', 'rank', 'friend'].includes(s)) qsub = PLATFORM.league ? s : 'quest'; else sub = s; }
function renderSetup() {
  const y = Math.max(0, +$('#s_per').value || 0) * Math.max(0, +$('#s_price').value || 0) / 20 * 365;
  $('#s_year').textContent = won(y);
  $('#s_buy').textContent = basket(y, 2).map(b => b.name + (b.k > 1 ? ' ' + b.k + b.unit : '')).join(' + ');
}

/* ---------- 3분 호흡 ---------- */
let sosTrig = null, cdT = null, brT = null, leftS = 180, praised = false;
function renderSos() {
  const r = S.reasons.slice(0, 2), nx = ladSt().find(x => !x.done && x.price > 0);
  $('#sosWhy').innerHTML = (S.note ? '<p class="sos-note">' + esc(S.note) + '</p>' : '') + r.map(x => '<span>' + esc(x) + '</span>').join('') + (r.length ? '' : '<span>' + esc(won(gWon())) + ' 아꼈어요</span>') + (nx && !nx.ready ? '<span>' + esc(nx.name || nx.label + ' 보상') + '까지 ' + nx.daysLeft + '일</span>' : '');
  $('#sosTrig').innerHTML = TRIG.slice(0, 7).map(t => '<button class="chip" data-act="sosTrig" data-k="' + t[0] + '" aria-pressed="' + (sosTrig === t[0]) + '">' + esc(t[1]) + '</button>').join('');
  $('#sosPlan').textContent = sosTrig && S.plans[sosTrig] ? S.plans[sosTrig] : '';
}
function breathe(inh) {
  $$('.orb').forEach(o => o.style.transitionDuration = (inh ? 4 : 6) + 's'); $('.breath').classList.toggle('in', inh);
  $('#cue').textContent = inh ? '들이쉬기' : '내쉬기'; brT = setTimeout(() => breathe(!inh), (inh ? 4 : 6) * 1000);
}
// 안 피우기로 하고 돌아왔으면 제목 자리에서 3분 동안 칭찬해요
function renderPraise() {
  const h = $('#sosT'), t = praised ? praiseAt(S.notify.tone, 180 - leftS, okCount(gLogs())).replace(/([.?]) /, '$1\n') : sayOf(S.notify.tone).sos;
  h.classList.toggle('praise', praised); if (h.textContent === t) return;
  h.textContent = t; if (praised) { h.style.animation = 'none'; void h.offsetWidth; h.style.animation = ''; }
}
function startSos(praise) {
  track('sos_open'); praised = !!praise;
  stopSos(); sosTrig = null; leftS = 180; askNow.risk = false; renderAsks(); renderSos(); renderPraise(); $('#cd').textContent = '3:00'; openOv('#sos'); requestAnimationFrame(() => breathe(true));
  cdT = setInterval(() => {
    leftS--; if (praised) renderPraise();
    if (leftS <= 0) { stopSos(); $('#cd').textContent = '0:00'; $('#cue').textContent = sayOf(S.notify.tone).end; if (navigator.vibrate) navigator.vibrate(200); S.quest.breaths++; if (canAsk('risk')) asking('risk'); save(true); dqAuto('sos'); renderHome(); renderQuest(); return; }
    $('#cd').textContent = Math.floor(leftS / 60) + ':' + pad(leftS % 60);
  }, 1000);
}
function stopSos() { clearInterval(cdT); clearTimeout(brT); cdT = null; $('.breath').classList.remove('in'); }

/* ---------- 담배 부러뜨리기: 처음 시작할 때 한 번, 그리고 "지금 피우고 싶어요"와 3분 호흡 사이 ---------- */
let snapGo = null, snapT = null, snapAt = '', snapSay = '';
const snapUi = snapper($('#snStage'), { calm, tick: () => PLATFORM.tap(), hit: () => PLATFORM.hit(), done: () => { $('#snap').classList.add('broke'); $('#snT').textContent = snapSay; snapT = setTimeout(() => snapDone('snap'), snapAt === 'start' ? 1500 : 1050); } });
// go: 부러뜨리거나 건너뛴 뒤에 할 일. 뒤로 가기로 닫으면 하지 않아요
function openSnap(at, title, hint, say, go) {
  snapAt = at; snapSay = say; snapGo = go; clearTimeout(snapT); $('#snT').textContent = title; $('#snD').textContent = hint; $('#snOff').hidden = at !== 'sos';
  $('#snap').classList.remove('broke', 'bye'); openOv('#snap'); snapUi.start(); $('#snStage').focus({ preventScroll: true });
}
function snapDone(how) { const go = snapGo; if (!go) return; snapGo = null; clearTimeout(snapT); track('snap', { at: snapAt, how }); go(); }
// 다음 화면을 뒤에 먼저 그려 놓고 서서히 사라져요
function snapLeave() { const o = $('#snap'); o.classList.add('bye'); setTimeout(() => { o.hidden = true; o.classList.remove('bye'); snapUi.stop(); }, 420); }
// 뒤로 가기로 닫으면 원래 화면으로 돌아가요. 처음 시작할 때 이미 부러뜨렸으면 그대로 시작해요
function snapClosed() { if (snapGo && snapAt === 'start' && snapUi.broke) return snapDone('snap'); snapGo = null; clearTimeout(snapT); snapUi.stop(); }
function urge() {
  if (S.snap === false) return startSos();
  const L = SNAPPED[toneOf(S.notify.tone)].filter(x => x !== snapSay), say = sayOf(S.notify.tone), back = document.activeElement;
  openSnap('sos', say.snap, say.push, L[Math.floor(Math.random() * L.length)], () => { startSos(); lastFocus = back; snapLeave(); });
}

/* ---------- 시트: 뒤로 가기로도 닫혀요 ---------- */
let lastFocus = null, popping = false;
const opened = () => $$('.ov').filter(o => !o.hidden && !o.classList.contains('bye'));
const inHist = () => !!(history.state && history.state.ov);
function openOv(id) {
  lastFocus = document.activeElement; const o = $(id); o.hidden = false; o.firstElementChild.scrollTop = 0; document.body.style.overflow = 'hidden';
  if (!inHist() && !popping) history.pushState({ ov: 1 }, '');
  const b = o.querySelector('[data-act=close]'); if (b) b.focus({ preventScroll: true });
}
function hideOv(o) {
  o.hidden = true; if (o.id === 'clearSheet') askReview(); if (reviewDue) setTimeout(sendReview, 900); if (o.id === 'sos') stopSos(); if (o.id === 'snap') snapClosed(); if (o.id === 'taskSheet') taskClosed();
  if (['reasonSheet', 'noteSheet', 'planSheet', 'pledgeSheet', 'notifySheet'].includes(o.id)) renderAll();
  if (!opened().length) document.body.style.overflow = '';
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}
function closeOv(id) {
  const o = $(id); if (o.hidden) return; hideOv(o);
  // 시트를 바꿔 여는 경우가 있어서, 정말 다 닫혔을 때만 기록을 하나 되돌려요
  setTimeout(() => { if (!opened().length && inHist() && !popping) { popping = true; history.back(); } }, 0);
}
window.addEventListener('popstate', () => {
  if (popping) { popping = false; if (opened().length) history.pushState({ ov: 1 }, ''); return; }
  const o = opened().pop(); if (!o) return; hideOv(o);
  if (opened().length) history.pushState({ ov: 1 }, '');
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && tourAt >= 0) return endTour(false);
  if (e.key === 'Escape') { const o = opened().pop(); if (o) closeOv('#' + o.id); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-act=stage]')) { e.preventDefault(); openStage(e.target.dataset.id); }
});
$$('.ov').forEach(o => o.addEventListener('click', e => { if (e.target === o) closeOv('#' + o.id); }));

// 다시 시작: 금연 일수, 식물, 저금통은 처음으로 돌아가고, 그때까지의 모습은 도전 기록에 남아요.
// 누적 기록, 별, 배지, 편지는 그대로예요. smoked가 있으면 그 욕구 기록을 지워서 되돌릴 수 있어요.
function restart() {
  const now = Date.now(), e = el(), L = lad(), keep = Math.round(bankOf(L, curSaved())), hit = slipAt, id = 'l' + now, on = checkedToday();
  closeOv('#slip'); closeOv('#settings');
  S.undo = hit ? { id, end: now, quitAt: S.quitAt, best: S.best, bestAck: S.bestAck, seen: S.seen, pig: S.pig, gd: S.gd, broken: S.pledge.broken, carry: L.carry, claimed: L.claimed, celebrated: L.celebrated } : null;
  if (S.quitAt && S.quitAt < now) S.attempts = [...S.attempts, runOf({ ...curRun(), pig: gWon(), end: now })].slice(-200);
  if (e > 0) S.best = Math.max(S.best || 0, e);
  if (hit && pledgeState() === 'active') S.pledge.broken = true;
  // 보상 날짜와 보상으로 쓸 돈도 처음부터 다시 세요. 남긴 돈은 carry에 적어만 둬요
  L.carry = keep; L.claimed = {}; L.celebrated = {};
  S.resets = (S.resets || 0) + 1; S.quitAt = now; S.seen = 0; S.gd = { at: now, skip: on ? todayKey() : '' }; S.pig = 0; laid = null; slipAt = null;
  if (hit) addCraving({ id, trigger: hit, outcome: 'smoked' });
  save(true); renderAll(); setTab('home'); window.scrollTo(0, 0); toast(hit ? sayOf(S.notify.tone).again : '씨앗부터 다시 시작해요'); syncPush(); syncAlarm(); rkSync(true); track('restart');
  if (hit && S.fr.on) frSend('slip').catch(() => { });
}
function undoRestart(id) {
  const u = S.undo; if (!u || u.id !== id || !S.attempts.length || S.attempts[S.attempts.length - 1].end !== u.end) return false;
  const L = lad(); S.attempts = S.attempts.slice(0, -1); S.quitAt = u.quitAt; S.best = u.best; S.bestAck = u.bestAck; S.seen = u.seen; S.pig = u.pig; S.gd = u.gd; S.pledge.broken = u.broken;
  L.carry = u.carry; L.claimed = u.claimed || {}; L.celebrated = u.celebrated || {}; S.resets = Math.max(0, (S.resets || 1) - 1); S.undo = null; laid = null; delete S.tidy; tidy(); return true;
}
// 지우기 전에 한 번 확인해요. trig: 피운 상황. 없으면 설정에서 직접 다시 시작하는 경우예요.
let slipAt = null;
// "피웠어요"를 누르면 먼저 지금까지 키운 식물과 모은 돈을 보여 주고 정말 피울지 물어요
function stay(trig) {
  if (el() < 0) return slip(trig);
  slipAt = trig; const n = checkDays(), w = gWon(), g = pigOf(w), why = S.note || (S.reasons[0] ? '끊는 이유 · ' + S.reasons[0] : ''), say = sayOf(S.notify.tone);
  $('#stayT').textContent = say.stay; $('#stSub').textContent = say.sub(lenText(el()));
  $('#stGot').innerHTML = [[sproutSvg(n), sproutOf(n).name, n ? '체크한 날 ' + num(n) + '일' : '식물'], [pigArt(g.i, g.p), won(w), '모은 돈']].map(x => '<li><i>' + x[0] + '</i><b>' + esc(x[1]) + '</b><span>' + x[2] + '</span></li>').join('');
  $('#stEnd').textContent = say.lose;
  $('#stWhy').hidden = !why; $('#stWhy').textContent = why; openOv('#stay');
}
function slip(trig) {
  slipAt = trig || null; const st = pledgeState(), e = Math.max(0, el()), best = Math.max(S.best || 0, e);
  $('#slipT').textContent = trig ? '다시 시작할까요?' : '지금부터 다시 시작할까요?';
  $('#slipKeep').innerHTML = [[lenText(e), '금연'], [sproutOf(checkDays()).name, '식물'], [won(gWon()), '모은 돈']].map(x => '<div><b>' + esc(x[0]) + '</b><span>' + x[1] + '</span></div>').join('');
  $('#slipBest').textContent = e >= (S.best || 0) ? '이번이 최고 기록이에요.' : '최고 기록은 ' + lenText(best) + '이에요.';
  $('#slipPledge').innerHTML = (trig && st === 'active' ? '<p class="pill bad">서약금 ' + esc(won(S.pledge.amount)) + '은 못 돌려받아요</p>' : '') + (trig && S.note ? '<p class="slip-note">' + esc(S.note) + '</p>' : '');
  $('#slipNo').textContent = trig ? '잘못 눌렀어요' : '취소'; openOv('#slip');
}
/* 초기화: 나 탭의 맨 아래 단추. 휴대폰과 서버에 남은 기록을 모두 지우고 처음 설치한 상태로 돌아가요 */
let wipeAt = 0, wiping = false;
function askWipe() {
  $('#wpKeep').innerHTML = [[num(freeDays()) + '일', '금연'], [won(saved()), '아낀 돈'], [num(C.length) + '번', '담배 생각']].map(x => '<div><b>' + esc(x[0]) + '</b><span>' + x[1] + '</span></div>').join('');
  const out = [S.fr.on && '친구 모임', S.rk.on && '순위'].filter(Boolean).join('과 ');
  $('#wpText').textContent = '식물, 저금통, 보상, 퀘스트, 편지, 할 일, 설정도 지워져요.' + (out ? ' ' + out + '에서도 나가요.' : '');
  wipeAt = Date.now(); openOv('#wipeSheet');
}
// 서버 기록을 먼저 지워요. 하나라도 못 지우면 멈추고 휴대폰 기록은 그대로 둬요. 이미 없는 모임(404)은 지운 것으로 봐요
async function wipeServer() {
  const step = async (name, f) => { let t; try { await Promise.race([f(), new Promise((_, no) => { t = setTimeout(() => no(new Error('timeout')), 15e3); })]); } catch (e) { console.warn('wipe', name, e.message); throw new Error(name + ' 기록을 지우지 못했어요. 인터넷에 연결한 뒤 다시 해 주세요'); } finally { clearTimeout(t); } };
  if (S.fr.on) { await step('모임', () => frCall({ action: 'leave', key: S.fr.key, code: S.fr.code }).catch(e => { if (e.status !== 404) throw e; })); S.fr.on = false; save(true); }
  if (S.rk.on) { await step('순위', () => rkCall({ action: 'leave' })); S.rk.on = false; save(true); }
  // 없앤 2주 대회에 참가했던 기록도 서버에서 지워요
  if (S.lg.on) { await step('대회', async () => { const r = await ask('/api/league', { action: 'leave', key: S.lg.key }, ''); if (!r.ok) throw new Error(r.status); }); S.lg.on = false; save(true); }
  if (alTok) await step('알림', () => alSend(true));
  if (S.notify.on) await pushOff(true);
}
async function wipe() {
  // 시트가 올라오는 동안 두 번 누른 것은 세지 않아요
  if (wiping || Date.now() - wipeAt < 700) return;
  const b = $('#wipeBtn'); wiping = b.disabled = true; b.textContent = '지우는 중';
  try { await wipeServer(); } catch (e) { toast(e.message); return; } finally { wiping = b.disabled = false; b.textContent = '모두 지우기'; }
  clearTimeout(saveT); clearTimeout(syncT); S = null; C = []; PLATFORM.save(LK, JSON.stringify({ S: null, C: [] }));
  // 받은 초대, 웹에서 받은 알림 목록, 마지막으로 본 탭도 지워요
  setInv(''); [TK, IK, 'quit-push-dirty', 'quit-push-synced'].forEach(ls.del); if ('caches' in window) caches.delete('inbox-v1').catch(() => { });
  // 화면에 남아 있던 값: 쓰다 만 편지, 접고 펼친 상태, 고른 탭 같은 것
  frV = rkV = laid = calM = chOpen = lvShown = null; rkAt = 0; rkErr = frErr = ltDraft = cheerCur = tkId = ''; frBusy = rkBusy = reviewDue = logAll = false; wkBack = 0; cvSel = -1; ltDay = 7; cvSpan = 'd';
  for (const k in more) more[k] = false; for (const k in askNow) askNow[k] = false;
  tab = 'home'; sub = 'body'; qsub = 'quest'; horizon = 'now'; setCalm(); closeOv('#wipeSheet');
  $('#setupForm').reset(); $('#s_quit').value = ''; show(); toast('모두 지웠어요');
  setTimeout(() => window.scrollTo(0, 0), 120); // 시트를 닫으면 브라우저가 예전 위치로 되돌리므로 그다음에 맨 위로 가요
}

/* ---------- 백업 ---------- */
async function exportData() {
  const name = '금연 기록 백업 ' + toDateInput(Date.now()) + '.json', text = JSON.stringify({ app: 'quit-plan', v: 1, exportedAt: new Date().toISOString(), S, C });
  if (await PLATFORM.shareText(text)) return;
  try {
    const file = new File([text], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: '금연 기록 백업' }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('복사했어요. 메모에 붙여 두세요'); return; } catch (e) { }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function importFrom(text) {
  let o; try { o = JSON.parse(text); } catch (e) { toast('백업 형식이 아니에요'); return false; }
  const st = o && (o.S || (o.quitAt ? o : null));
  if (!st || !(Number(st.quitAt) > 0)) { toast('금연 시작 시각이 없는 백업이에요'); return false; }
  const notifyWas = S ? S.notify : null, alarmWas = S ? S.alarm : null;
  S = norm(st); S.quitAt = +st.quitAt; if (notifyWas) S.notify = notifyWas; S.alarm = alarmWas || blank().alarm; S.seen = 0;
  C = Array.isArray(o.C) ? o.C.filter(x => x && Number.isFinite(+x.at)).map(x => ({ id: String(x.id || 'l' + x.at), at: +x.at, trigger: TN[x.trigger] ? x.trigger : 'other', level: 3, outcome: x.outcome === 'smoked' ? 'smoked' : 'resisted' })) : [];
  tidy(); save(true); closeOv('#importSheet'); show(); toast('가져왔어요'); syncPush();
  return true;
}

/* ---------- 알림 (웹 푸시) ---------- */
const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const pushCapable = () => !TOSS && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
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
    quitAt: S.quitAt, perDay: S.perDay, price: S.price, perPack: S.perPack, pastN: 0, pastWon: 0,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Seoul',
    openedAt: Date.now(),
    checkedDay: S.checkins[S.checkins.length - 1] || '', todos: reminders(S.tasks, Date.now()), letters: letterTimes(S.letters, Date.now()),
    prefs: { milestones: !!N.milestones, dailyHour: N.cheersOn ? 23 : -1, cheersOn: !!N.cheersOn, risk: !!N.risk, riskHour: riskHour(), peak: peakHour(), reward: !!N.reward, nudge: !!N.nudge, letter: !!N.letter, week: !!N.week, vows: !!N.vows, tone: toneOf(N.tone), cheers: 3 },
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
  syncAlarm();
  if (!S || !S.notify.on) return;
  try {
    const sub = await currentSub(); if (!sub) { S.notify.on = false; save(true); renderNotify(); return; }
    const r = await fetch('/api/subscribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(pushPayload(sub)) });
    if (r.ok) { ls.del('quit-push-dirty'); ls.set('quit-push-synced', String(Date.now())); } else ls.set('quit-push-dirty', '1');
  } catch (e) { ls.set('quit-push-dirty', '1'); }
}
let syncT = null; function syncPushSoon() { clearTimeout(syncT); syncT = setTimeout(syncPush, 1500); }
// 앱을 열 때마다(30분에 한 번까지) 서버에 '열었음'을 알려 안부 알림 기준을 갱신
function syncOnOpen() { if (S && Date.now() - alAt > 10 * MIN) syncAlarm(); if (!S || !S.notify.on) return; const t = +ls.get('quit-push-synced') || 0; if (Date.now() - t > 30 * MIN || ls.get('quit-push-dirty')) syncPush(); }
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
  $('#n_nudge').checked = !!S.notify.nudge; $('#n_letter').checked = !!S.notify.letter; $('#n_week').checked = !!S.notify.week;
  $('#n_vows').checked = !!S.notify.vows;
  $('#n_tone').value = toneOf(S.notify.tone);
  const rh = peakHour();
  $('#n_riskInfo').textContent = rh === null ? '기록 3개부터' : '15분 전 · ' + beforeText(rh);
}

/* ---------- 알림 (토스 푸시) ---------- */
const AK = 'quit-alarm';
let alTok = '', alAt = 0, alBusy = false;
const alList = () => PLATFORM.alarms ? ALARMS.filter(a => a.code) : [];
const alAny = () => alList().some(a => S.alarm.on[a.id]);
const alKeep = t => { alTok = t; PLATFORM.save(AK, t); };
const hourText = h => h < 12 ? '오전 ' + h + '시' : h === 12 ? '낮 12시' : '오후 ' + (h - 12) + '시';
const beforeText = h => { const m = h * 60 - RISK_BEFORE, k = Math.floor(m / 60); return (k < 12 ? '오전 ' : '오후 ') + (k % 12 || 12) + '시 ' + m % 60 + '분'; };
// 최근 60일 동안 흡연 욕구가 가장 잦은 시각
const peakHour = () => peakOf(C, Date.now()), trigAt = h => trigOf(C, h);
const autoHour = (L = C) => peakOf(L, Date.now(), true); // 토스 알림에 쓰는 시각
// 기록이 3개보다 적으면 마지막으로 흔들린 시각(기록이 없으면 지금)을 알림을 보낼 수 있는 시각으로 맞춰요
const lastHour = (L = C) => { const h = new Date(L.length ? L.reduce((a, x) => Math.max(a, x.at), 0) : Date.now()).getHours(); return h < 4 ? RISK_HOURS.at(-1) : Math.min(RISK_HOURS.at(-1), Math.max(RISK_HOURS[0], h)); };
const alarmHour = L => S.alarm.riskHour !== null ? S.alarm.riskHour : autoHour(L) ?? lastHour(L);
// 요일마다의 고비 시각. 시각을 직접 골랐으면 매일 그 시각이에요
const riskWeek = () => S.alarm.riskHour !== null ? null : riskWeekOf(C, Date.now());
const alarmStep = () => ladSt().find(x => !x.done && !x.ready && x.price > 0); // 다음에 받을 보상
function alarmState() {
  const h = alarmHour(), n = alarmStep(), pd = daily() * (Number(lad().ratio) || .5);
  const wait = !n ? Infinity : Math.max(n.dayLeft, n.moneyLeft > 0 ? (pd > 0 ? n.moneyLeft / pd + 1 / S.perDay : Infinity) : 0);
  return {
    v: APP_VERSION, quitAt: S.quitAt, on: S.alarm.on, riskHour: h, trig: trigAt(h), riskWeek: riskWeek(), recordHour: S.alarm.recordHour,
    checked: S.checkins[S.checkins.length - 1] || '', craveAt: C.reduce((a, x) => Math.max(a, x.at), 0),
    rewardAt: Number.isFinite(wait) ? Date.now() + Math.ceil(wait * DAY) : 0, rewardId: n ? n.id + '|' + n.price + '|' + S.quitAt : '', rewardName: n ? stepName(n) : '', todos: reminders(S.tasks, Date.now()), letters: letterTimes(S.letters, Date.now())
  };
}
async function alPost(b) {
  const r = await fetch(PLATFORM.api + '/api/alarm', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b), keepalive: true }), d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error || '알림 서버에 연결하지 못했어요'), { status: r.status });
  return d;
}
// 서버에 지금 상태를 보내요. 모두 꺼져 있으면 서버 기록을 지워요.
async function alNow(off) {
  if (off || !alAny()) {
    if (!alTok) return;
    try { await alPost({ action: 'off', token: alTok }); }
    catch (e) {
      if (e.status !== 401 && e.status !== 404) throw e;
      // 토큰이 맞지 않으면 새로 받아서 지워요. 그대로 두면 서버에 기록이 남아 알림이 계속 가요
      await alPost({ action: 'off', token: (await alPost({ action: 'on', code: await PLATFORM.alarmCode(), state: alarmState() })).token });
    }
    alKeep(''); return;
  }
  if (alTok) {
    try { await alPost({ action: 'sync', token: alTok, state: alarmState() }); alAt = Date.now(); return; } catch (e) { if (e.status !== 401 && e.status !== 404) throw e; }
  }
  alKeep((await alPost({ action: 'on', code: await PLATFORM.alarmCode(), state: alarmState() })).token); alAt = Date.now();
}
// 요청이 겹치지 않도록 하나씩 차례로 보내요
let alQ = Promise.resolve();
const alSend = off => alQ = alQ.catch(() => { }).then(() => alNow(off));
function syncAlarm() { if (S && PLATFORM.alarms && (alTok || alAny())) alSend().catch(e => console.warn('alarm', e.message)); }
const ASK_FAIL = { agreementRejected: '알림을 켜지 않았어요', old: '토스 앱을 업데이트하면 켤 수 있어요', terms: '토스 설정에서 알림 수신에 동의하면 켤 수 있어요' };
async function alToggle(id, want) {
  if (alBusy) return renderAlarm(); alBusy = true;
  const r = want ? await PLATFORM.askAlarm(alarmOf(id).code) : 'off';
  if (want && r !== 'newAgreement' && r !== 'alreadyAgreed') toast(ASK_FAIL[r] || '알림을 켜지 못했어요');
  else {
    S.alarm.on[id] = want; save(true);
    try { await alSend(); toast(want ? '알림을 켰어요' : '알림을 껐어요'); if (want) track('alarm_on', { id }); }
    catch (e) { console.warn('alarm', e.message); S.alarm.on[id] = !want; save(true); toast(e.status === 429 ? e.message : '알림 서버에 연결하지 못했어요'); }
  }
  alBusy = false; renderAlarm(); renderAsks(); renderMe(); renderWeek(); if (!$('#letterSheet').hidden) renderLetter();
}
function renderAlarm() {
  const A = S.alarm, h = alarmHour(), n = alarmStep(), opt = (v, t, on) => '<option value="' + v + '"' + (on ? ' selected' : '') + '>' + esc(t) + '</option>';
  const wk = riskWeek(), today = wk && wk[new Date().getDay()], byDay = !!wk && wk.some(x => x && x.h !== h);
  const small = { news: '새 버전이 나왔을 때', risk: '15분 전 · ' + (byDay ? '오늘은 ' + beforeText(today ? today.h : h) : beforeText(h)), stage: '1일, 3일, 1주, 2주, 한 달…', reward: (n ? stepName(n) : '보상') + ' 값이 모였을 때', record: '기록하지 않은 날에만', todo: '할 일마다 정한 시각', letter: '열리는 날 오전 9시', week: '월요일 오전 9시' };
  const auto = autoHour();
  const pick = {
    risk: '<select class="mini" id="al_risk">' + opt('auto', '자동' + (auto === null ? '' : ' (' + (byDay ? '요일별' : hourText(auto)) + ')'), A.riskHour === null) + RISK_HOURS.map(x => opt(x, hourText(x), A.riskHour === x)).join('') + '</select>',
    record: '<select class="mini" id="al_record">' + RECORD_HOURS.map(x => opt(x, hourText(x), A.recordHour === x)).join('') + '</select>'
  };
  const has = id => alList().some(a => a.id === id); $('#alNoteTodo').hidden = !has('todo'); $('#alNoteLetter').hidden = !has('letter');
  $('#alRule').textContent = '하루에 두 개까지 보내요. 매일 가는 알림은 세 번 이어서 열어 보지 않으면 이틀에 한 번으로 줄고, 3일 동안 앱을 열지 않으면 멈춰요.' + (has('todo') ? ' 할 일 알림은 정한 시각마다 보내요.' : '');
  $('#alRows').innerHTML = alList().map(a => '<label class="row"><span class="rt">' + esc(a.name) + '<small>' + esc(small[a.id]) + '</small></span><input type="checkbox" class="sw" data-al="' + a.id + '"' + (A.on[a.id] ? ' checked' : '') + (alBusy ? ' disabled' : '') + '></label>' +
    (A.on[a.id] && pick[a.id] ? '<label class="row"><span class="rt">' + (a.id === 'risk' ? '자주 당기는 시각' : '알림 시각') + '</span>' + pick[a.id] + '</label>' : '')).join('');
  $('#alTest').hidden = !(PLATFORM.testing && alAny()); if ($('#alTest').hidden) $('#alOut').hidden = true;
}
/* 알림을 권하는 자리: 3분을 마쳤을 때 고비 시간, 보상을 정했을 때 보상 달성. 알림마다 한 번만 권해요.
   3분을 마친 적이 없는 사람에게는 흡연 욕구 기록이 3개 쌓이면 오늘 탭에서 고비 시간을 권해요. */
const askNow = { risk: false, reward: false }, ASKED = { risk: 'askedRisk', reward: 'askedReward' };
const canAsk = id => alList().some(a => a.id === id) && !S.alarm.on[id] && !S.alarm[ASKED[id]] && !(id === 'risk' && S.alarm.hide);
function asking(id) { askNow[id] = true; S.alarm[ASKED[id]] = true; track('alarm_ask', { id }); renderAsks(); }
const askHtml = (id, t, d) => gl(icon('bell')) + '<span class="rt"><b>' + esc(t) + '</b><small>' + esc(d) + '</small></span><button class="btn small tinted" data-act="alAsk" data-id="' + id + '">켜기</button><button class="x" data-act="alHide" data-id="' + id + '" aria-label="닫기">×</button>';
function renderAsks() {
  const put = (el, on, html) => { el.hidden = !on; if (on) el.innerHTML = html(); };
  const risk = () => { const h = alarmHour(), k = trigAt(h); return [k === 'other' ? '' : TN[k], beforeText(h)].filter(Boolean).join(' · '); };
  put($('#alarmAsk'), canAsk('risk') && !alAny() && peakHour() !== null, () => askHtml('risk', '고비 전에 알려 줄까요?', risk()));
  $('#sos').classList.toggle('asking', askNow.risk && !S.alarm.on.risk);
  put($('#sosAsk'), askNow.risk && !S.alarm.on.risk, () => askHtml('risk', '미리 알려 줄까요?', beforeText(alarmHour([...C, { at: Date.now(), trigger: 'other' }])))); // 방금 흔들린 것은 아직 기록 전이라 더해서 봐요
  const n = askNow.reward && !S.alarm.on.reward ? alarmStep() : null;
  put($('#rwAsk'), !!n, () => askHtml('reward', '모이면 알릴까요?', stepName(n)));
}
async function alTest() {
  const o = $('#alOut'), L = alList().filter(x => S.alarm.on[x.id]).map(a => ({ a, t: '보내는 중' })); const btn = $('#alTest'); btn.disabled = true;
  const draw = () => { o.hidden = false; o.innerHTML = L.map(x => '<div class="row' + (x.bad ? ' bad' : '') + '"><span class="rt">' + esc(x.a.name) + '<small>' + esc(x.t) + '</small></span></div>').join(''); };
  draw();
  for (const x of L) {
    try { const r = await alPost({ action: 'test', token: alTok, id: x.a.id, deploymentId: PLATFORM.deploymentId() }); x.t = '보냈어요 · ' + (r.push ? '푸시와 알림함' : '알림함에만'); } catch (e) { x.bad = true; x.t = e.message; }
    draw(); await new Promise(r => setTimeout(r, 1500));
  }
  btn.disabled = false;
}

/* ---------- 이벤트 ---------- */
const ACTS = {
  tab: b => setTab(b.dataset.t), sub: b => { sub = b.dataset.t; if (sub === 'week') wkBack = newWeek() ? 1 : 0; renderLog(); }, qsub: b => { qsub = b.dataset.t; safely(renderQuest, renderRank, renderFriends); subLoad(); },
  dq: b => dqTap(b.dataset.id), quest: b => openQuest(b.dataset.id), qClaim: b => claimQuest(b.dataset.id), qGo: b => questGo(b.dataset.go, b.dataset.id), chap: b => { chOpen = b.dataset.id; renderQuest(); }, goQuest: () => setTab('quest', 'quest'), goBody: () => setTab('log', 'body'), goCal: () => setTab('log', 'cal'), goFriend: () => setTab('quest', 'friend'), goRank: () => setTab('quest', 'rank'), rkJoin: () => openJoin('rank'), rkRetry: () => { rkErr = ''; renderRank(); rkLoad(); }, rkLeave, rcPrint: printReceipt,
  more: b => { const k = b.dataset.k; more[k] = !more[k]; ({ lad: renderReward, ben: renderReward, st: renderBody, bd: renderBadges, td: renderTodos, man: renderCrav, rk: renderRank })[k](); },
  help: b => { const [t, d] = HELP[b.dataset.h]; $('#hpT').textContent = t; $('#hpD').textContent = d; openOv('#helpSheet'); track('help_open', { on: b.dataset.h }); },
  goWeek: () => { wkBack = 1; setTab('log', 'week'); }, wkMove: b => { wkBack += +b.dataset.d; renderWeek(); },
  letters: openBox, letterNew: () => { closeOv('#boxSheet'); openLetter(); }, letterHide: () => { S.letterHide = true; save(true); renderHome(); }, letterSeal: sealLetter, letterRead: b => readLetter(b.dataset.id), letterReply: () => { closeOv('#mailSheet'); openLetter(); }, letterDel: b => delLetter(b.dataset.id),
  ltDay: b => { ltDay = +b.dataset.t; renderLetter(); }, ltStart: b => { const t = $('#ltText'), v = t.value; t.value = (v && !/\n$/.test(v) ? v + '\n' : v) + STARTS[+b.dataset.i]; ltDraft = t.value; renderLetter(); t.focus(); t.setSelectionRange(t.value.length, t.value.length); },
  pigBuys: () => { closeOv('#pigSheet'); renderBuys(); openOv('#buySheet'); },
  total: openTotal, sos: urge, snapSkip: () => snapDone('skip'), snapOff: () => { S.snap = false; save(true); renderMe(); snapDone('off'); toast('나 탭에서 다시 켤 수 있어요'); }, close: b => closeOv(b.dataset.ov), checkin,
  horizon: b => { horizon = b.dataset.t; renderReward(); },
  buys: () => { renderBuys(); openOv('#buySheet'); },
  step: b => openStep(b.dataset.id), stepSave: saveStep,
  stepPick: b => { const x = BUYS.find(y => y.id === b.dataset.v); $('#spName').value = x.name; $('#spPrice').value = x.price; stepHint(); },
  claim: b => claimStep(b.dataset.id), move: openMove, moveSave: saveMove,
  delMove: b => { S.moves.splice(+b.dataset.i, 1); save(true); renderMoves(); renderReward(); },
  benefit: b => openBenefit(b.dataset.id),
  nick: rollNick, joinGo,
  sprout: () => { if (!checkedToday() && el() >= 0) checkin(); else openSprout(); }, coins: dropCoins, pig: tapPig, pick: b => pickCash(b),
  frNew: () => openJoin('create'), frIn: () => openJoin('friend'), frNo: () => { setInv(''); renderFriends(); }, frRetry: () => { frErr = ''; renderFriends(); frLoad(); }, frInvite, frLeave,
  frCheck: () => { if (!checkedToday()) checkin(); else frSend('check').catch(e => toast(e.message)); },
  frCheer: b => { if (!b.classList.contains('on')) { b.classList.add('on'); PLATFORM.tap(); track('friend_cheer'); frSend('cheer', { to: b.dataset.id }).catch(e => { toast(e.message); renderFriends(); }); } },
  frCopy: async () => { try { await navigator.clipboard.writeText(codeText(S.fr.code)); toast('복사했어요'); } catch (e) { frInvite(); } },
  frName: b => { frName = b.dataset.id; const x = frV.list.find(y => y.id === frName); $('#nmIn').value = S.fr.names[frName] || ''; $('#nmIn').placeholder = x ? x.name : ''; openOv('#nameSheet'); }, nameSave: frRename,
  tour: startTour, tourNext: () => tourGo(tourAt + 1), tourPrev: () => tourGo(tourAt - 1, true), tourSkip: () => endTour(false),
  cvSpan: b => { cvSpan = b.dataset.t; cvSel = -1; renderCrav(); }, cvBar: b => { cvSel = cvSel === +b.dataset.i ? -1 : +b.dataset.i; renderCrav(); }, logMore: () => { logAll = !logAll; renderCrav(); },
  stage: b => openStage(b.dataset.id),
  calMove: b => { calM = new Date(calM.getFullYear(), calM.getMonth() + +b.dataset.d, 1); renderCal(); },
  delc: b => delCraving(b.dataset.id),
  sosTrig: b => { sosTrig = b.dataset.k; renderSos(); },
  sosOk: () => { closeOv('#sos'); toast(sayOf(S.notify.tone).ok); addCraving({ trigger: sosTrig, outcome: 'resisted' }); },
  sosFail: () => { const t = sosTrig || 'other'; closeOv('#sos'); stay(t); },
  stayNo: () => { const t = slipAt; closeOv('#stay'); startSos(true); PLATFORM.tap(); if (t !== 'other') { sosTrig = t; renderSos(); } }, staySmoked: () => { const t = slipAt; closeOv('#stay'); slip(t); },
  restart, wipe, askWipe, askRestart: () => { closeOv('#settings'); closeOv('#wipeSheet'); slip(); }, slipNo: () => { const t = slipAt; closeOv('#slip'); if (t) toast('기록하지 않았어요'); }, best: openBest, news: openNews, newsOk, runs: () => { closeOv('#bestSheet'); openTotal(); },
  reasons: () => { dqAuto('reasons'); renderReasons(); openOv('#reasonSheet'); }, sugReason: b => addReason(b.dataset.v),
  delReason: b => { S.reasons.splice(+b.dataset.i, 1); save(true); renderReasons(); syncPushSoon(); },
  note: () => { $('#noteIn').value = S.note || ''; openOv('#noteSheet'); }, plans: openPlans, pledge: openPledge,
  newPledge: () => { S.pledge.broken = false; S.pledge.until = Date.now() + 182 * DAY; save(true); openPledge(); syncPushSoon(); },
  settings: () => { $('#e_quit').value = toLocalInput(S.quitAt); $('#e_per').value = S.perDay; $('#e_price').value = S.price; openOv('#settings'); },
  notify: () => { renderNotify(); openOv('#notifySheet'); }, notifyToggle: () => S.notify.on ? pushOff() : pushOn(), notifyTest: pushTest,
  alarm: () => { renderAlarm(); openOv('#alarmSheet'); }, alTest, alAsk: b => alToggle(b.dataset.id || 'risk', true), alHide: b => { if (b.dataset.id === 'risk') S.alarm.hide = true; askNow[b.dataset.id] = false; save(true); renderAsks(); },
  ...TASK_ACTS,
  exportData, openImport: () => { $('#imText').value = ''; $('#imOut').hidden = $('#imCap').hidden = !S; openOv('#importSheet'); }, doImport: () => importFrom($('#imText').value.trim()), sources: () => openOv('#srcSheet'),
  cheerNext: () => { cheerCur = ''; renderCheer(); PLATFORM.tap(); }, cheerAll: () => { cheerTab = 'all'; renderCheerSheet(); openOv('#cheerSheet'); },
  chTab: b => { cheerTab = b.dataset.t; renderCheerSheet(); },
  tone: b => { S.notify.tone = toneOf(b.dataset.v); cheerCur = ''; save(true); renderCheerSheet(); renderCheer(); renderMe(); syncPushSoon(); PLATFORM.tap(); },
  hideInstall: () => { ls.set(IK, '1'); $('#install').hidden = true; }
};
{ const m = $('#mChart'); m.addEventListener('pointerdown', moneyScrub); m.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons || e.pressure > 0) moneyScrub(e); }); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) m.addEventListener(t, moneyEnd); }
document.addEventListener('click', e => {
  const link = e.target.closest('a[href]');
  if (link && TOSS) { e.preventDefault(); PLATFORM.openURL(link.href); return; }
  const b = e.target.closest('[data-act]'); if (b && ACTS[b.dataset.act]) ACTS[b.dataset.act](b, e);
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 's_per' || t.id === 's_price') renderSetup();
  if (!S) return;
  const ensure = () => { if (!S.pledge.until) { S.pledge.until = Date.now() + 182 * DAY; $('#plUntil').value = toDateInput(S.pledge.until); } save(); renderPledgeStatus(); syncPushSoon(); };
  if (t.id === 'spPrice') stepHint();
  else if (t.id === 'ltText') { ltDraft = t.value; $('#ltGo').disabled = !t.value.trim(); }
  else if (t.id === 'tkTitle' || t.id === 'tkNote' || t.id === 'tkPlace') { const k = taskOf(tkId); if (k) { k[{ tkTitle: 'title', tkNote: 'note', tkPlace: 'place' }[t.id]] = t.value; save(); syncPushSoon(); } }
  else if (t.id === 'noteIn') { S.note = t.value.slice(0, 120); save(); syncPushSoon(); }
  else if (t.id === 'plAmt') { S.pledge.amount = Math.max(0, +t.value || 0); ensure(); }
  else if (t.id === 'plWho') { S.pledge.holder = t.value; ensure(); }
  else if (t.id === 'plUntil') { if (t.value) { S.pledge.until = fromDateInput(t.value); ensure(); } }
  else if (t.dataset.plan) { S.plans[t.dataset.plan] = t.value; save(); syncPushSoon(); }
});
const NPREF = { n_ms: 'milestones', n_cheer: 'cheersOn', n_risk: 'risk', n_reward: 'reward', n_nudge: 'nudge', n_letter: 'letter', n_week: 'week', n_vows: 'vows' };
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'joAgree') { $('#joGo').disabled = !t.checked; return; }
  if (!S) return;
  if (TASK_IN[t.id]) TASK_IN[t.id](t);
  else if (t.id === 'gdMove') { S.motion = t.checked; save(true); setCalm(); pigAt.on = false; pigAt.next = pigAt.hold = 0; $('#pigBox').classList.remove('walk', 'sniff'); const h = t.closest('.row').querySelector('small'); if (h) h.remove(); }
  else if (t.id === 'snOn') { S.snap = t.checked; save(true); }
  else if (t.id === 'ladRatio') { lad().ratio = +t.value; save(true); t.blur(); renderAll(); syncPush(); }
  else if (t.dataset.al) alToggle(t.dataset.al, t.checked);
  else if (t.id === 'al_risk') { S.alarm.riskHour = t.value === 'auto' ? null : +t.value; save(true); renderAlarm(); syncAlarm(); }
  else if (t.id === 'al_record') { S.alarm.recordHour = +t.value; save(true); syncAlarm(); }
  else if (NPREF[t.id]) { S.notify[NPREF[t.id]] = t.checked; save(true); syncPush(); }
  else if (t.id === 'n_tone') { S.notify.tone = toneOf(t.value); cheerCur = ''; save(true); renderCheer(); renderMe(); syncPush(); }
});
$('#friends').addEventListener('submit', e => { e.preventDefault(); frFind($('#frCode').value); });
$('#nameForm').addEventListener('submit', e => { e.preventDefault(); frRename(); });
$('#imFile').addEventListener('change', async e => { const f = e.target.files && e.target.files[0]; if (f) importFrom(await f.text()); e.target.value = ''; });
$('#taskSheet').addEventListener('submit', e => { e.preventDefault(); const t = taskOf(tkId), v = $('#tkStepIn').value.trim(); if (!v || t.steps.length >= 30) return; t.steps.push({ t: v, on: false }); if (!t.rep) t.doneAt = 0; taskSaved(t); renderTask(); $('#tkStepIn').focus({ preventScroll: true }); });
$('#reasonForm').addEventListener('submit', e => { e.preventDefault(); addReason($('#reasonIn').value.trim()); $('#reasonIn').value = ''; });
$('#setupForm').addEventListener('submit', e => {
  e.preventDefault(); const q = new Date($('#s_quit').value).getTime(); if (!q) return;
  const per = Math.max(1, +$('#s_per').value || 10), price = Math.max(0, +$('#s_price').value || 0), now = Date.now(), ago = now - q, fresh = ago > -MIN && ago < DAY;
  openSnap('start', fresh ? '마지막 담배예요' : '담배를 부러뜨려요', fresh ? '가운데를 아래로 밀면 금연 시작이에요' : '가운데를 아래로 밀어요', fresh ? '오늘부터 1일이에요' : ago > 0 ? '벌써 ' + num(ago / DAY) + '일이나 참았네요' : fmtDay(q) + '에 시작해요', () => {
    S = norm({ quitAt: q, perDay: per, price, news: NEWS.v }); S.pledge.until = q + 182 * DAY; S.since = Date.now(); tab = 'home'; save(true); track('setup_done'); show(); snapLeave();
    // 뒤로 가기 기록을 먼저 되돌려요. 브라우저가 예전 위치로 되돌리므로 그다음에 맨 위로 가서 사용법을 열어요
    document.body.style.overflow = ''; if (inHist() && !popping) { popping = true; history.back(); }
    setTimeout(() => { window.scrollTo(0, 0); startTour(); }, 430);
  });
});
$('#settingsForm').addEventListener('submit', e => {
  e.preventDefault(); const q = new Date($('#e_quit').value).getTime(); if (q && Math.abs(q - S.quitAt) >= MIN) { if (S.bestAck === S.quitAt) S.bestAck = q; S.undo = null; S.quitAt = q; S.seen = 0; }
  S.perDay = Math.max(1, +$('#e_per').value || S.perDay); S.price = Math.max(0, +$('#e_price').value || 0);
  save(true); closeOv('#settings'); renderAll(); toast('저장했어요'); syncPush(); rkSync(true);
});
$('#m_trig').innerHTML = TRIG.map(t => '<option value="' + t[0] + '">' + t[1] + '</option>').join('');
$('#manualForm').addEventListener('submit', e => { e.preventDefault(); const t = $('#m_trig').value; if (e.submitter && e.submitter.dataset.out === 'smoked') return stay(t); addCraving({ trigger: t, outcome: 'resisted' }); toast('기록했어요'); });
$$('[data-ic]').forEach(i => i.innerHTML = icon(i.dataset.ic));

let tick = 0, lastDay = todayKey();
setInterval(() => {
  if (!S || !S.quitAt || $('#app').hidden) return;
  if (tab === 'home') { renderClock(); stroll(); }
  if (++tick % 30) return;
  if (tab === 'home') renderHome(); else if (tab === 'reward') renderReward(); else if (tab === 'log') renderLog(); else if (tab === 'quest') renderQuest();
  checks();
  if (lastDay !== todayKey()) { lastDay = todayKey(); if (S.fr.on) frLoad(); }
}, 1000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || !S || !S.quitAt) return;
  cheerCur = ''; renderAll(); checks(); syncOnOpen(); if (S.fr.on || (tab === 'quest' && qsub === 'friend')) frLoad(); rkSync();
  if (navigator.clearAppBadge) navigator.clearAppBadge().catch(() => { });
});
window.addEventListener('online', () => { if (ls.get('quit-push-dirty')) syncPush(); if (S && S.fr.on) frLoad(); if (tab === 'quest' && qsub === 'rank') rkLoad(); });

/* ---------- 시작 ---------- */
async function start() {
  if (inHist()) history.replaceState(null, '');
  if (TOSS) document.body.classList.add('toss');
  try { const o = JSON.parse(await PLATFORM.load(LK) || 'null'); if (o) { S = o.S && +o.S.quitAt ? norm(o.S) : null; C = Array.isArray(o.C) ? o.C : []; tidy(); } } catch (e) { }
  if (PLATFORM.alarms) alTok = await PLATFORM.load(AK) || '';
  // 초대 링크로 들어오면 코드를 저장해 두고 친구 화면에서 보여 줘요. 시트를 바로 띄우지는 않아요.
  if (PLATFORM.league) {
    const f = inviteIn(PLATFORM.entry()) || inviteIn(location.href); frInv = f || cleanInv(await PLATFORM.load(VK));
    if (f) { setInv(f); if (PLATFORM.target === 'web') history.replaceState(null, '', location.pathname); }
  }
  const want = new URLSearchParams(location.search).get('tab') || location.pathname.split('/').pop();
  const known = TABS.some(t => t[0] === want) || OLD[want];
  // 저장된 'log'는 예전에도 같은 이름이라 그대로, 주소로 들어온 화면이 먼저예요
  if (known) { const o = OLD[want]; tab = o ? o[0] : want; if (o && o[1]) setSub(o[1]); if (want === 'log' && S && newWeek()) { sub = 'week'; wkBack = 1; } }
  else { const t = ls.get(TK) || 'home'; if (TABS.some(x => x[0] === t)) tab = t; else if (OLD[t]) { tab = OLD[t][0]; if (OLD[t][1]) setSub(OLD[t][1]); } }
  if (frInv && S && S.fr.code !== frInv) { tab = 'quest'; setSub('friend'); }
  if (PLATFORM.target === 'web' && isIOS() && !isStandalone() && !ls.get(IK)) $('#install').hidden = false;
  setCalm(); show();
  if (want === 'sos' && S) startSos();
  if (PLATFORM.alarms) syncOnOpen();
  if (PLATFORM.target === 'web' && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').then(() => syncOnOpen()).catch(err => console.warn('sw', err));
    // 열려 있는 앱에서 주간 리포트 알림을 누르면 그 화면으로 가요. 글을 쓰는 중이면 그대로 둬요.
    navigator.serviceWorker.addEventListener('message', e => { if (S && S.quitAt && e.data && String(e.data.url).includes('tab=log') && !$('.ov:not([hidden])')) ACTS.goWeek(); });
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloaded || !ls.get('quit-sw-ready')) { ls.set('quit-sw-ready', '1'); return; } reloaded = true; doSave(); location.reload(); });
  }
}
start();
