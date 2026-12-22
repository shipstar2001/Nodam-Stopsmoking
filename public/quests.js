// 퀘스트: 장(章)마다 할 일 네 개와 마지막 보스 하나. 화면 없이 규칙만 두어서 따로 점검할 수 있어요.
// 한 번 깬 퀘스트는 다시 피워도 사라지지 않아요.
import { STAGES } from './stages.js';

const T = (id, title, icon, need, val, go, why) => ({ id, title, icon, need, val, go, why, star: 1 });
const boss = (id, days, title, stage, won) => ({ id, title, won, icon: 'crown', need: days, val: c => Math.floor(c.bestDays), boss: true, days, star: 3, stage, why: STAGES.find(s => s.id === stage).text });
const flag = b => b ? 1 : 0;

// val(c): 지금까지 한 만큼. go: 하러 가는 화면. go가 'done:키'면 스스로 눌러서 완료해요.
export const CHAPTERS = [
  { id: 'c1', from: 0, name: '준비', quests: [
    T('toss', '담배와 라이터 버리기', 'bag', 1, c => flag(c.todo.toss), 'done:toss', '집, 가방, 차에 남은 것까지 모두 버려요.'),
    T('why3', '끊는 이유 3개 적기', 'heart', 3, c => c.reasons, 'reasons', '3분 호흡 화면에 나와요.'),
    T('note', '흔들릴 때의 나에게 한마디', 'note', 1, c => flag(c.note), 'note', '피우고 싶을 때 다시 보여 줘요.'),
    T('breath', '3분 호흡 끝까지 하기', 'wind', 1, c => c.breaths, 'sos', '급할 때 바로 쓸 수 있게 한 번 해 봐요.'),
    boss('b1', 1, '첫 하루 넘기기', 'h24', '첫 하루를 넘겼어요')] },
  { id: 'c2', from: 1, name: '첫 3일', quests: [
    T('r3', '흡연 욕구 3번 참기', 'shield', 3, c => c.resisted, 'sos', '빨간 버튼을 누르고 3분만 버텨요.'),
    T('tell', '주변에 금연 알리기', 'phone', 1, c => flag(c.todo.tell), 'done:tell', '같이 있는 사람이 담배를 권하지 않게 해요.'),
    T('meal', '식사나 커피 뒤에 참기', 'coffee', 1, c => (c.by.meal || 0) + (c.by.coffee || 0), 'sos', '참은 뒤 상황을 골라 기록해요.'),
    T('k3', '3일 연속 체크', 'leaf', 3, c => c.streak, 'home', '하루에 한 번 비흡연자 버튼을 눌러요.'),
    boss('b2', 3, '72시간 넘기기', 'wd', '72시간을 넘겼어요')] },
  { id: 'c3', from: 3, name: '2주의 고비', quests: [
    T('r10', '흡연 욕구 10번 참기', 'shield', 10, c => c.resisted, 'sos', '빨간 버튼을 누르고 3분만 버텨요.'),
    T('hard', '술자리나 스트레스 이기기', 'beer', 1, c => (c.by.alcohol || 0) + (c.by.stress || 0), 'sos', '참은 뒤 상황을 골라 기록해요.'),
    T('rw1', '첫 보상 받기', 'gift', 1, c => c.rewards, 'reward', '아낀 돈으로 나에게 하나 사 줘요.'),
    T('k7', '7일 연속 체크', 'leaf', 7, c => c.streak, 'home', '하루에 한 번 비흡연자 버튼을 눌러요.'),
    boss('b3', 14, '2주 넘기기', 'w2', '2주를 넘겼어요')] },
  { id: 'c4', from: 14, name: '한 달', quests: [
    T('mv', '안 쓴 돈 옮겨 두기', 'won', 1, c => c.moves, 'reward', '은행 앱에서 옮긴 뒤 금액을 적어요.'),
    T('near', '흡연자 옆에서 참기', 'people', 1, c => c.by.people || 0, 'sos', '참은 뒤 상황을 골라 기록해요.'),
    T('k14', '14일 연속 체크', 'leaf', 14, c => c.streak, 'home', '하루에 한 번 비흡연자 버튼을 눌러요.'),
    T('dq10', '오늘의 퀘스트 모두 깬 날 5일', 'star', 5, c => c.fullDays, 'home', '세 개를 모두 깬 날만 세어요.'),
    boss('b4', 30, '한 달 넘기기', 'm1', '한 달을 넘겼어요')] },
  { id: 'c5', from: 30, name: '100일', quests: [
    T('five', '서로 다른 상황 5가지 이기기', 'shield', 5, c => Object.keys(c.by).filter(k => k !== 'other' && c.by[k]).length, 'sos', '식사, 커피, 술자리처럼 다른 상황에서 참아요.'),
    T('rw3', '보상 3개 받기', 'gift', 3, c => c.rewards, 'reward', '아낀 돈으로 나에게 사 줘요.'),
    T('n1000', '담배 1,000개비 안 피우기', 'leaf', 1000, c => c.unsmoked, 'home', '하루 흡연량으로 계산해요.'),
    T('k30', '30일 연속 체크', 'list', 30, c => c.streak, 'home', '하루에 한 번 비흡연자 버튼을 눌러요.'),
    boss('b5', 100, '100일 넘기기', 'circ', '100일을 넘겼어요')] },
  { id: 'c6', from: 100, name: '1년', quests: [
    T('r50', '흡연 욕구 50번 참기', 'shield', 50, c => c.resisted, 'sos', '빨간 버튼을 누르고 3분만 버텨요.'),
    T('rw5', '보상 5개 받기', 'gift', 5, c => c.rewards, 'reward', '아낀 돈으로 나에게 사 줘요.'),
    T('n3000', '담배 3,000개비 안 피우기', 'leaf', 3000, c => c.unsmoked, 'home', '하루 흡연량으로 계산해요.'),
    T('k200', '체크한 날 200일', 'list', 200, c => c.checkins, 'home', '연속이 아니어도 괜찮아요.'),
    boss('b6', 365, '1년 넘기기', 'y1', '1년을 넘겼어요')] }
];
export const QUESTS = CHAPTERS.flatMap(c => c.quests);
export const questOf = id => QUESTS.find(q => q.id === id);

// 오늘의 퀘스트에 넣는 몸·생각 퀘스트. auto면 앱에서 그 일을 할 때 저절로 완료돼요.
export const DAILY = [
  { id: 'walk', title: '10분 걷기', icon: 'walk' },
  { id: 'breath', title: '3분 호흡 끝까지 하기', icon: 'wind', auto: 'sos' },
  { id: 'water', title: '물 한 컵 천천히 마시기', icon: 'cup' },
  { id: 'stairs', title: '계단으로 3층 오르기', icon: 'stairs' },
  { id: 'read', title: '회복 단계 하나 읽기', icon: 'book', auto: 'body' },
  { id: 'bag', title: '가방과 주머니에 담배 없는지 보기', icon: 'bag' },
  { id: 'why', title: '끊는 이유 다시 읽기', icon: 'heart', auto: 'reasons' },
  { id: 'air', title: '방이나 차 환기하기', icon: 'wind' },
  { id: 'cheer', title: '대회 참가자 한 명 응원하기', icon: 'people', auto: 'league', only: 'league' },
  { id: 'stretch', title: '3분 스트레칭', icon: 'health' }
];
export const dailyOf = id => DAILY.find(d => d.id === id);

export const blankQuest = () => ({ done: {}, day: {}, base: 0, breaths: 0, lv: 0, today: null, seen: false });
export function normQuest(q) {
  const b = Object.assign(blankQuest(), q && typeof q === 'object' ? q : {});
  const obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {};
  b.done = Object.fromEntries(Object.entries(obj(b.done)).filter(([k, v]) => questOf(k) && +v > 0).map(([k, v]) => [k, +v]));
  b.day = Object.fromEntries(Object.entries(obj(b.day)).filter(([k, v]) => /^\d{4}-\d{2}-\d{2}$/.test(k) && Array.isArray(v)).map(([k, v]) => [k, v.map(String).slice(0, 2)]));
  b.base = Math.max(0, Math.floor(+b.base || 0)); b.breaths = Math.max(0, Math.floor(+b.breaths || 0)); b.lv = Math.max(0, Math.floor(+b.lv || 0)); b.seen = !!b.seen;
  if (!b.today || typeof b.today.k !== 'string' || !Array.isArray(b.today.ids) || b.today.ids.length !== 2) b.today = null;
  return b;
}

// 하루에 두 개: 내 상황 행동 하나 + 몸·생각 하나. 날짜로 정해서 하루 동안 바뀌지 않아요.
export function pickDaily(dayNo, trigs, has) {
  const pool = DAILY.filter(d => !d.only || has[d.only]);
  return [trigs.length ? 'p:' + trigs[dayNo % trigs.length] : pool[(dayNo + 5) % pool.length].id, pool[dayNo % pool.length].id];
}

// 상태: done(깸) / ready(별 받기) / open(하는 중) / lock(아직 안 열림)
export function chapterState(ch, c, done) {
  const open = c.bestDays >= ch.from, list = ch.quests.map(q => {
    const v = Math.min(q.need, Math.max(0, Math.floor(q.val(c))));
    return { ...q, v, p: Math.min(1, q.boss ? c.nowDays / q.days : v / q.need), st: done[q.id] ? 'done' : !open ? 'lock' : v >= q.need ? 'ready' : 'open' };
  });
  return { ...ch, open, list, n: list.filter(q => q.st === 'done').length, clear: list.every(q => q.st === 'done'), wait: Math.max(0, Math.ceil(ch.from - c.nowDays)) };
}
export const allChapters = (c, done) => CHAPTERS.map(ch => chapterState(ch, c, done));

export const PER_LEVEL = 10;
export function starsOf(q, checkins) {
  const daily = Object.values(q.day).reduce((a, v) => a + v.length, 0);
  return q.base + daily + checkins + Object.keys(q.done).reduce((a, id) => a + (questOf(id) ? questOf(id).star : 0), 0);
}
export const levelOf = s => ({ lv: Math.floor(s / PER_LEVEL) + 1, in: s % PER_LEVEL, left: PER_LEVEL - s % PER_LEVEL });
// 오래된 날짜는 별 개수만 남기고 지워요
export function pruneDays(q, keep = 120) {
  const ks = Object.keys(q.day).sort(), old = ks.slice(0, Math.max(0, ks.length - keep));
  for (const k of old) { q.base += q.day[k].length; delete q.day[k]; }
}
