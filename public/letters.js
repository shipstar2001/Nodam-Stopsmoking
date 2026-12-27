// 미래의 나에게 쓰는 편지. 글은 휴대폰에만 저장하고, 알림 서버에는 열리는 시각과 며칠 전에 썼는지만 보내요.
export const LETTER_DAYS = [7, 14, 30];
export const LETTER_MAX = 500;
export const OPEN_HOUR = 9;
// 첫 문장을 고르면 이어서 쓸 수 있어요
export const STARTS = ['지금 가장 힘든 건 ', '담배를 끊으려는 이유는 ', '이 편지를 읽을 때쯤엔 '];

// 쓴 날로부터 며칠 뒤 오전 9시에 열려요
export function openAt(at, days) { const d = new Date(at); d.setDate(d.getDate() + days); d.setHours(OPEN_HOUR, 0, 0, 0); return d.getTime(); }
export function normLetters(list) {
  return (Array.isArray(list) ? list : []).filter(l => l && +l.at > 0 && +l.open > 0 && typeof l.text === 'string' && l.text.trim())
    .map(l => ({ id: String(l.id || 'm' + l.at), at: +l.at, days: LETTER_DAYS.includes(+l.days) ? +l.days : 7, open: +l.open, text: l.text.slice(0, LETTER_MAX), read: +l.read || 0 })).slice(-100);
}
export const waiting = (L, now) => L.filter(l => l.open > now).sort((a, b) => a.open - b.open);
export const arrived = (L, now) => L.filter(l => l.open <= now && !l.read).sort((a, b) => a.open - b.open);
export const readOnes = L => L.filter(l => l.read).sort((a, b) => b.open - a.open);
// 7일·14일·30일 편지는 하나씩만 기다릴 수 있어요
export const freeDays = (L, now) => LETTER_DAYS.filter(d => !L.some(l => l.days === d && l.open > now));
export const letterOf = (text, days, now) => ({ id: 'm' + now, at: now, days, open: openAt(now, days), text: text.trim().slice(0, LETTER_MAX), read: 0 });
export const daysLeft = (l, now) => { const a = new Date(now), b = new Date(l.open); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); return Math.round((b - a) / 864e5); };
// 알림 서버에 보내는 값
export const letterTimes = (L, now) => waiting(L, now).map(l => ({ open: l.open, days: l.days }));

/* ---------- 서버가 같이 쓰는 부분 ---------- */
export const cleanLetters = v => (Array.isArray(v) ? v : []).filter(l => l && Number(l.open) > 0 && LETTER_DAYS.includes(l.days)).slice(0, 5).map(l => ({ open: Number(l.open), days: l.days }));
// 열린 지 이틀이 지나지 않았고 아직 알리지 않은 편지 하나. last는 마지막으로 알린 편지가 열린 시각이에요.
export const dueLetter = (list, last, now) => (list || []).filter(l => l.open <= now && now - l.open < 2 * 864e5 && l.open > (Number(last) || 0)).sort((a, b) => b.open - a.open)[0] || null;
