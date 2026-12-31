// 할 일: 금연 준비 여섯 가지와 직접 만든 할 일. 화면 없이 규칙만 두어서 따로 점검할 수 있고, 알림 서버도 가져다 써요.
// 날짜는 'YYYY-MM-DD', 시각은 'HH:MM' 글자로 다뤄요.
const HOUR = 36e5, DAY = 864e5, KST = 9 * HOUR;

// kind: 화면에 더 보여 줄 것. people 알릴 사람과 문자, visit 예약과 방문 기록, daily 매일 할 일로 만들기, pledge 서약금
export const GUIDES = [
  { id: 'toss', icon: 'bag', title: '담배와 라이터 버리기', why: '한 곳씩 확인하면서 버려요.', steps: ['옷 주머니와 가방', '서랍과 책상', '차 안', '회사나 학교', '라이터와 재떨이'] },
  { id: 'tell', icon: 'people', title: '주변에 알리기', why: '담배 권하지 말아 달라고 말해 둬요.', steps: [], kind: 'people' },
  { id: 'clinic', icon: 'phone', title: '보건소 금연클리닉 등록하기', why: '상담과 니코틴 보조제가 무료예요.', steps: ['전화로 예약하기', '하루 개비 수와 피운 기간 적어 가기', '첫 상담 받기'], kind: 'visit' },
  { id: 'aid', icon: 'shield', title: '금연보조제 챙기기', why: '임신 중이거나 치료받는 병이 있으면 의사와 먼저 상의해요.', steps: ['보건소, 약국, 병원 중 고르기', '나에게 맞는 종류 물어보기', '쓰는 법과 기간 확인하기'], kind: 'daily' },
  { id: 'doctor', icon: 'heart', title: '불편한 곳 진료 받기', why: '가슴 통증이 몇 분 넘게 이어지면 바로 119에 전화해요.', steps: ['증상과 시작한 날 적기', '병원 예약하기', '얼마나 피웠는지 말하기'], kind: 'visit' },
  { id: 'pledge', icon: 'won', title: '서약금 맡기기', why: '믿는 사람한테 맡기고, 안 피우면 돌려받아요.', steps: [], kind: 'pledge' }
];
export const guideOf = id => GUIDES.find(g => g.id === id);
export const REPEATS = { '': '안 함', day: '매일', weekday: '평일', week: '매주' };
// 새 할 일에 권하는 것: [이름, 반복]
export const IDEAS = [['물병 챙기기', 'day'], ['껌이나 간식 사 두기', ''], ['10분 걷기', 'day'], ['치과 스케일링 예약', ''], ['방 청소하고 환기하기', 'week']];
export const DAILY_AID = ['패치 붙이기', '껌이나 사탕 챙기기', '약 먹기'];
// 고를 수 있는 시각: 오전 6시부터 밤 11시 30분까지 30분마다
export const TIMES = Array.from({ length: 36 }, (_, i) => String(6 + (i >> 1)).padStart(2, '0') + (i % 2 ? ':30' : ':00'));

const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)), isTime = s => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const repOf = v => (typeof v === 'string' && Object.hasOwn(REPEATS, v) ? v : '');
const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
export function normTask(o) {
  const t = {
    id: String(o.id).slice(0, 24), title: str(o.title, 40), note: str(o.note, 300), place: str(o.place, 40),
    steps: (Array.isArray(o.steps) ? o.steps : []).filter(s => s && typeof s.t === 'string' && s.t).map(s => ({ t: s.t.slice(0, 40), on: !!s.on })).slice(0, 30),
    date: isDate(o.date) ? o.date : '', time: isTime(o.time) ? o.time : '', rep: repOf(o.rep), rem: !!o.rem,
    days: (Array.isArray(o.days) ? o.days : []).filter(isDate).sort().slice(-400), visits: (Array.isArray(o.visits) ? o.visits : []).filter(isDate).sort().slice(-60),
    doneAt: Number(o.doneAt) > 0 ? Number(o.doneAt) : 0
  };
  if (o.gone) t.gone = true;
  return t;
}
// 예전 버전의 체크(todo)는 준비 할 일을 끝낸 것으로 옮겨요
export function normTasks(list, todo) {
  const L = (Array.isArray(list) ? list : []).filter(x => x && x.id).map(normTask), was = todo || {};
  return [...GUIDES.map(g => L.find(x => x.id === g.id) || normTask({ id: g.id, doneAt: was[g.id] ? 1 : 0, steps: g.steps.map(t => ({ t, on: !!was[g.id] })) })), ...L.filter(x => !guideOf(x.id) && x.title.trim())].slice(0, 200);
}

/* ---------- 날짜 ---------- */
const dayNo = key => Date.parse(key) / DAY, keyOf = n => new Date(n * DAY).toISOString().slice(0, 10), dow = n => (n + 4) % 7; // 1970-01-01은 목요일
const work = n => dow(n) > 0 && dow(n) < 6;
export function occursOn(t, key) {
  if (!t.rep) return t.date === key;
  if (!t.date || key < t.date) return false;
  return t.rep === 'day' || (t.rep === 'weekday' ? work(dayNo(key)) : dow(dayNo(key)) === dow(dayNo(t.date)));
}
export const isDone = (t, key) => (t.rep ? t.days.includes(key) : t.doneAt > 0);
// 다음에 할 날. 반복이 아니면 정한 날짜 그대로예요.
export function nextKey(t, key) {
  if (!t.rep) return t.date;
  for (let n = dayNo(t.date > key ? t.date : key), i = 0; i < 9; i++) { const k = keyOf(n + i); if (occursOn(t, k) && !t.days.includes(k)) return k; }
  return '';
}
export const bucket = (t, key) => (t.rep ? (occursOn(t, key) ? 'today' : 'later') : t.doneAt ? 'done' : !t.date ? 'any' : t.date <= key ? 'today' : 'later');
export function sorted(list, key) {
  const O = { today: 0, later: 1, any: 2, done: 3 }, rank = t => [O[bucket(t, key)], isDone(t, key) ? 1 : 0, bucket(t, key) === 'any' ? '' : nextKey(t, key) || key, t.time || '99'];
  return list.map((t, i) => ({ t, i, r: rank(t) })).sort((a, b) => { for (let j = 0; j < 4; j++) if (a.r[j] !== b.r[j]) return a.r[j] < b.r[j] ? -1 : 1; return a.i - b.i; }).map(x => x.t);
}
// 반복 할 일을 빠뜨리지 않고 이어 온 횟수. 오늘 아직 안 했으면 어제까지 세어요.
export function streakOf(t, key) {
  let c = 0;
  if (t.rep) for (let n = dayNo(key), i = 0; i < 400; i++) { const k = keyOf(n - i); if (k < t.date) break; if (!occursOn(t, k)) continue; if (t.days.includes(k)) c++; else if (i) break; }
  return c;
}

/* ---------- 완료 ---------- */
export function setDone(t, on, key, now) {
  if (t.rep) { t.days = t.days.filter(d => d !== key); if (on) t.days = [...t.days, key].sort(); }
  else { t.doneAt = on ? now : 0; if (on) t.steps.forEach(s => { s.on = true; }); }
}
// 항목을 모두 체크하면 할 일도 끝나요. 반복 할 일은 항목만 바뀌어요.
export function toggleStep(t, i, now) {
  t.steps[i].on = !t.steps[i].on;
  if (!t.rep) t.doneAt = t.steps.every(s => s.on) ? t.doneAt || now : 0;
}
export function addVisit(t, key, now) {
  t.visits = [...t.visits, key].sort(); t.date = ''; t.time = ''; t.rem = false;
  if (t.steps.every(s => s.on)) t.doneAt = now;
}

/* ---------- 시각 알림 ---------- */
export const startAt = t => { const [y, m, d] = t.date.split('-').map(Number), [h, i] = t.time.split(':').map(Number); return new Date(y, m - 1, d, h, i).getTime(); };
// 알림 서버에 보내는 값: 알림을 켜고 날짜와 시각을 정한 할 일만
export const reminders = (tasks, now) => tasks.filter(t => !t.gone && t.rem && t.date && t.time && (t.rep || (!t.doneAt && startAt(t) > now - HOUR)))
  .map(t => ({ id: t.id, title: (t.title || (guideOf(t.id) || {}).title || '').trim().slice(0, 20), at: startAt(t), rep: t.rep, done: t.rep ? t.days[t.days.length - 1] || '' : '' })).filter(r => r.title).slice(0, 20);
export const cleanReminders = list => (Array.isArray(list) ? list : []).slice(0, 20).filter(r => r && typeof r.id === 'string' && Number(r.at) > 0 && typeof r.title === 'string' && r.title.trim())
  .map(r => ({ id: r.id.slice(0, 24), title: r.title.trim().slice(0, 20), at: Number(r.at), rep: repOf(r.rep), done: isDate(r.done) ? r.done : '' }));
// 지금까지 온 가장 최근 알림 시각. 없으면 0. 요일은 한국 시각으로 봐요.
export function lastTime(r, now) {
  if (now < r.at) return 0;
  if (!r.rep) return r.at;
  const n = Math.floor((now - r.at) / DAY);
  if (r.rep === 'week') return r.at + Math.floor(n / 7) * 7 * DAY;
  for (let t = r.at + n * DAY; t >= r.at; t -= DAY) if (r.rep === 'day' || work(Math.floor((t + KST) / DAY))) return t;
  return 0;
}
// 한 시간 안에 온 시각 중 아직 안 보냈고, 그날 끝내지도 않은 것. sent: { 할 일 id: 마지막으로 보낸 시각 }
export const dueReminders = (list, sent, now) => (list || []).filter(r => { const t = lastTime(r, now); return t && now - t < HOUR && (sent || {})[r.id] !== t && r.done !== keyOf(Math.floor((t + KST) / DAY)); });
// 보낸(또는 앱에서 본) 시각 표시. 없어진 할 일은 빼요.
export const markReminders = (list, sent, now) => Object.fromEntries((list || []).map(r => [r.id, lastTime(r, now) || (sent || {})[r.id] || 0]).filter(x => x[1]));
export const reminderText = due => due[0].title + (due.length > 1 ? ' 외 ' + (due.length - 1) + '개' : '');
