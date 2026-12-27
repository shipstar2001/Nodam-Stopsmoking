// 토스 푸시 알림 일곱 가지. 앱 화면과 알림 서버가 같이 써요.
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
  { id: 'todo', code: '', name: '할 일', title: '할 일', body: '{{todo}}, 지금 할 시간이에요.', path: 'home' }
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
