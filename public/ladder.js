// 보상 사다리: 1주·2주·1개월·3개월·6개월. 아낀 돈의 일정 비율이 '보상 통장'에 쌓이고,
// 그 단계의 날짜가 지나고 통장에 돈이 있으면 받을 수 있어요. 앱 화면과 알림 서버가 같이 씁니다.
import { DAY } from './stages.js';

export const STEPS = [
  { id: 'w1', days: 7, label: '1주' },
  { id: 'w2', days: 14, label: '2주' },
  { id: 'm1', days: 30, label: '1개월' },
  { id: 'm3', days: 90, label: '3개월' },
  { id: 'm6', days: 180, label: '6개월' }
];
export const RATIOS = [0.3, 0.5, 0.7, 1];

// 기본 가격: 그 날까지 통장에 쌓일 돈의 90%를 천 원 단위로 내림 (최소 1,000원)
export function defaultPrice(step, dailySave, ratio) {
  return Math.max(1000, Math.floor(dailySave * ratio * step.days * 0.9 / 1000) * 1000);
}
export function blankLadder(dailySave, ratio = 0.5) {
  const items = {};
  for (const s of STEPS) items[s.id] = { name: '', price: defaultPrice(s, dailySave, ratio) };
  return { ratio, items, claimed: {}, celebrated: {} };
}

// 보상으로 쓸 돈 = 마지막으로 피운 뒤 지킨 돈 × 비율 − 그동안 받은 보상
export const spentOf = L => STEPS.reduce((a, s) => a + (L.claimed && L.claimed[s.id] ? Number(L.items[s.id].price) || 0 : 0), 0);
export const potOf = (L, money) => Math.max(0, money * (Number(L.ratio) || 0.5) - spentOf(L));
// 지난 도전에서 쓰지 않고 남긴 돈까지 더한 값. 2.7.3부터 화면에는 쓰지 않고 carry에 적어 두기만 해요
export const bankOf = (L, money) => Math.max(0, money * (Number(L.ratio) || 0.5) - spentOf(L) + (Number(L.carry) || 0));

// 단계별 상태: done(받음) / ready(받을 수 있음) / wait(기다리는 중)
export function ladderState(L, e, money, dailySave) {
  const pot = potOf(L, money), perDay = dailySave * (Number(L.ratio) || 0.5);
  return STEPS.map(s => {
    const it = L.items[s.id] || { name: '', price: 0 }, price = Number(it.price) || 0;
    const done = !!(L.claimed && L.claimed[s.id]);
    const dayLeft = Math.max(0, s.days - e / DAY), moneyLeft = Math.max(0, price - pot);
    const daysLeft = Math.ceil(Math.max(dayLeft, perDay > 0 ? moneyLeft / perDay : moneyLeft > 0 ? Infinity : 0));
    return { ...s, name: it.name || '', price, done, ready: !done && price > 0 && dayLeft <= 0 && moneyLeft <= 0, dayLeft, moneyLeft, daysLeft };
  });
}
export const stepName = st => st.name || st.label + ' 보상';

// 알림 서버와 응원 문구용: 다음에 받을 단계 하나 { id, label, name, price, days, ratio, spent }
export function nextReward(L) {
  const s = STEPS.find(x => !(L.claimed && L.claimed[x.id]) && Number((L.items[x.id] || {}).price) > 0);
  if (!s) return null;
  return { id: s.id, label: s.label, name: L.items[s.id].name || '', price: Number(L.items[s.id].price), days: s.days, ratio: Number(L.ratio) || 0.5, spent: spentOf(L) };
}

// 다음 보상 하나의 진행: 서버(알림)와 응원 문구가 같이 써요. 예전 형식 { name, price, base }도 받아요.
export function rewardProgress(r, money, e, dailySave) {
  if (!r || !(Number(r.price) > 0)) return null;
  const price = Number(r.price);
  const ratio = Number(r.ratio) || 1, spent = Number(r.ratio) ? Number(r.spent) || 0 : Number(r.base) || 0;
  const got = Math.max(0, money * ratio - spent), dayLeft = Math.max(0, (Number(r.days) || 0) - e / DAY);
  const perDay = dailySave * ratio;
  const daysLeft = Math.ceil(Math.max(dayLeft, perDay > 0 ? Math.max(0, price - got) / perDay : 0));
  return { got, price, ready: got >= price && dayLeft <= 0, half: got >= price / 2, pct: Math.min(100, Math.floor(got / price * 100)), daysLeft, name: r.name || (r.label ? r.label + ' 보상' : '보상'), label: r.label || '' };
}
