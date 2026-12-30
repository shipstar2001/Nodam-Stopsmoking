// 토스 푸시 알림 여덟 가지. 앱 화면과 알림 서버가 같이 써요.
// code에는 앱인토스 콘솔 > 푸시알림에서 승인받은 발송 코드(nodaam-으로 시작)를 넣어요.
// 비어 있는 알림은 앱에 나오지 않고, 서버도 보내지 않아요.
// title과 body는 콘솔에 등록한 문구와 같아야 해요. {{ }} 안의 이름은 서버가 보내는 값의 이름이에요.
export const ALARMS = [
  { id: 'risk', code: 'nodaam-risk', name: '고비 시간', title: '고비 시간', body: '곧 {{trigger}} 시간이에요. 3분 호흡을 준비했어요.', path: 'sos' },
  { id: 'stage', code: 'nodaam-stage', name: '금연 단계', title: '금연 단계', body: '금연 {{day}}일이에요. {{change}} 때예요.', path: 'body' },
  { id: 'reward', code: 'nodaam-reward', name: '보상 달성', title: '보상 달성', body: '아낀 담뱃값으로 {{reward}} 값이 모였어요.', path: 'plan' },
  { id: 'record', code: 'nodaam-record', name: '오늘 기록', title: '오늘 기록', body: '금연 {{day}}일째 기록이 아직 비어 있어요.', path: 'home' },
  { id: 'letter', code: '', name: '편지', title: '편지 도착', body: '{{day}}일 전에 쓴 편지가 열렸어요.', path: 'home' },
  { id: 'week', code: '', name: '주간 리포트', title: '주간 리포트', body: '지난주 금연 기록이 정리됐어요.', path: 'log' },
  { id: 'todo', code: '', name: '할 일', title: '할 일', body: '{{todo}}, 지금 할 시간이에요.', path: 'home' },
  { id: 'news', code: '', name: '새 기능', title: '새 기능', body: '{{feature}} 기능이 새로 생겼어요.', path: 'home' }
];
export const alarmOf = id => ALARMS.find(a => a.id === id);

// 고비 시간 문구에 들어가는 말. "곧 ○○ 시간이에요"로 읽혀요.
export const TRIGGER_WORD = { meal: '식후', coffee: '커피', alcohol: '술자리', stress: '힘든', morning: '아침', bored: '쉬는', people: '모임', other: '고비' };

// 금연 단계 알림을 보내는 날과 문구. "○○ 때예요"로 읽혀요. 근거는 stages.js의 WHO·CDC·NCI·NHS예요.
export const STAGE_CHANGE = {
  1: '혈중 니코틴이 사라지는', 3: '금단의 정점을 지나는', 7: '금단이 점점 약해지는', 14: '혈액순환이 좋아지는', 30: '기침과 숨참이 줄어드는',
  42: '마음 건강이 나아지는', 100: '숨쉬기가 편해지는', 200: '기침이 계속 줄어드는', 365: '심장병 위험이 절반이 되는'
};
export const STAGE_DAYS = Object.keys(STAGE_CHANGE).map(Number);

export const RISK_HOURS = Array.from({ length: 16 }, (_, i) => i + 7);  // 오전 7시 ~ 밤 10시
export const RECORD_HOURS = [18, 19, 20, 21, 22];
export const RISK_BEFORE = 15;  // 고비 시간 몇 분 전에 보낼지

/* ---------- 고비 시각 ---------- */
// logs: 흡연 욕구 기록 [{ at, trigger }]. 시각과 요일은 휴대폰의 시각으로 봐요.
const PEAK_DAYS = 60, PEAK_MIN = 3;  // 최근 60일의 기록이 3개는 있어야 골라요
// 가장 잦은 시각. 앞뒤 한 시간의 기록도 절반씩 더해요. 기록이 모자라면 null
// 똑같이 잦은 시각이 여럿이면 앞선 시각을, near를 켜면 마지막 기록에 가까운 시각을 골라요(토스 알림만 켜요. 웹 알림은 예전과 같아요)
export function peakOf(logs, now, near = false) {
  const w = Array(26).fill(0), L = logs.filter(x => x.at > now - PEAK_DAYS * 864e5); if (L.length < PEAK_MIN) return null;
  L.forEach(x => { const h = new Date(x.at).getHours() + 1; w[h] += 1; w[h - 1] += .5; w[h + 1] += .5; });
  const last = near ? new Date(Math.max(...L.map(x => x.at))).getHours() : 0;
  const b = RISK_HOURS.reduce((a, h) => w[h + 1] > w[a + 1] || near && w[h + 1] === w[a + 1] && Math.abs(h - last) < Math.abs(a - last) ? h : a); return w[b + 1] ? b : null;
}
// 그 시각 앞뒤 한 시간에 가장 잦았던 상황
export function trigOf(logs, h) {
  const n = {}; logs.forEach(x => { if (x.trigger !== 'other' && Math.abs(new Date(x.at).getHours() - h) <= 1) n[x.trigger] = (n[x.trigger] || 0) + 1; });
  const r = Object.entries(n).sort((a, b) => b[1] - a[1])[0]; return r ? r[0] : 'other';
}
// 요일(일요일 0 ~ 토요일 6)마다의 고비 시각과 상황 [{ h, t } | null]. 그 요일의 기록이 3개보다 적으면 null이고, 전체에서 가장 잦은 시각을 써요.
export function riskWeekOf(logs, now) {
  return Array.from({ length: 7 }, (_, d) => {
    const L = logs.filter(x => x.at > now - PEAK_DAYS * 864e5 && new Date(x.at).getDay() === d), h = peakOf(L, now, true);
    return h === null ? null : { h, t: trigOf(L, h) };
  });
}
