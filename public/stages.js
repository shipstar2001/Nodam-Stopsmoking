// 회복 단계와 알림 시점. 앱 화면(app.js)과 서버 알림(api/_lib/plan.js)이 같이 씁니다.
export const MIN = 6e4, HOUR = 36e5, DAY = 864e5, YEAR = 365 * DAY;

export const SOURCES = {
  WHO: { name: 'WHO', url: 'https://www.who.int/news-room/q-a-detail/health-benefits-of-smoking-cessation' },
  CDC: { name: 'CDC', url: 'https://www.cdc.gov/tobacco/about/benefits-of-quitting.html' },
  NCI: { name: '미국 국립암연구소(NCI)', url: 'https://www.cancer.gov/about-cancer/causes-prevention/risk/tobacco/withdrawal-fact-sheet' },
  NHS: { name: 'NHS', url: 'https://www.nhs.uk/better-health/quit-smoking/why-quit-smoking/benefits-of-quitting-smoking/' },
  KEN: { name: 'Kenford 1994, JAMA', url: 'https://doi.org/10.1001/jama.271.8.589' }
};

export const CATS = { body: '몸', withdrawal: '금단', mind: '마음', risk: '질병 위험', key: '고비' };

// at: 시작 시점, end: 끝 시점(기간인 단계만). src: SOURCES의 키.
export const STAGES = [
  { id: 'm20', at: 20 * MIN, label: '20분', cat: 'body', src: ['WHO', 'CDC'],
    title: '심박수와 혈압이 내려가요',
    text: '마지막 담배 뒤 20분이면 심박수와 혈압이 떨어지기 시작해요.' },
  { id: 'h12', at: 12 * HOUR, label: '12시간', cat: 'body', src: ['WHO'],
    title: '혈중 일산화탄소가 정상으로',
    text: '담배 연기 속 일산화탄소는 피가 산소를 나르는 걸 방해해요. 12시간이면 혈중 수치가 정상으로 내려가요.' },
  { id: 'h24', at: DAY, label: '24시간', cat: 'body', src: ['CDC'],
    title: '혈중 니코틴이 0으로',
    text: '하루가 지나면 혈액 속 니코틴이 0이 돼요. 이제부터 찾아오는 갈망은 금단 증상이에요.' },
  { id: 'wd', at: DAY, end: 3 * DAY, label: '1~3일', cat: 'withdrawal', src: ['NCI'],
    title: '금단 증상이 가장 심한 때',
    text: '금단 증상은 첫 주에 가장 심하고, 특히 처음 3일에 정점을 찍어요. 갈망, 짜증, 불안, 집중 어려움, 불면, 식욕 증가가 흔해요.',
    tip: '파도처럼 왔다가 가요. SOS 버튼을 누르고 3분만 버텨요.' },
  { id: 'w1', at: 7 * DAY, label: '1주', cat: 'withdrawal', src: ['NCI'],
    title: '가장 힘든 첫 주 통과',
    text: '금단 증상이 가장 심한 첫 주를 넘겼어요. 이제부터 강도가 점점 약해져요.' },
  { id: 'w2', at: 14 * DAY, label: '2주', cat: 'key', src: ['KEN'],
    title: '결정적인 2주 통과',
    text: '2주째에 한 번이라도 피운 사람은 대부분 6개월 뒤에도 피우고 있었어요. 2주를 0개비로 넘기면 성공 가능성이 훨씬 높아요.' },
  { id: 'circ', at: 14 * DAY, end: 84 * DAY, label: '2~12주', cat: 'body', src: ['WHO'],
    title: '혈액순환과 폐 기능 개선',
    text: '혈액순환이 좋아지고 폐 기능이 올라가요.' },
  { id: 'm1', at: 30 * DAY, label: '1개월', cat: 'withdrawal', src: ['NCI'],
    title: '금단 증상이 대부분 약해져요',
    text: '금단 증상의 강도는 보통 첫 한 달 동안 줄어들어요. 몇 달 가는 사람도 있고, 가끔 갈망이 찾아올 수 있어요.',
    tip: '가끔 오는 갈망은 실패 신호가 아니에요. 상황별 행동을 그대로 하세요.' },
  { id: 'cough', at: 30 * DAY, end: 270 * DAY, label: '1~9개월', cat: 'body', src: ['WHO', 'CDC'],
    title: '기침과 숨참이 줄어요',
    text: '기침과 숨이 차는 증상이 줄어들어요.' },
  { id: 'w6', at: 42 * DAY, label: '6주', cat: 'mind', src: ['NHS'],
    title: '마음 건강이 나아지기 시작',
    text: '빠르면 6주 만에 금연의 정신 건강 효과를 느끼기 시작해요. 금단 시기를 지나면 불안, 우울, 스트레스가 줄어요.' },
  { id: 'y1', at: YEAR, label: '1년', cat: 'risk', src: ['WHO', 'CDC'],
    title: '관상동맥질환 위험이 절반으로',
    text: '관상동맥질환 위험이 계속 피우는 사람의 절반 정도로 줄어요. 심장마비 위험도 1~2년 사이에 크게 떨어져요.' },
  { id: 'y3', at: 3 * YEAR, end: 6 * YEAR, label: '3~6년', cat: 'risk', src: ['CDC'],
    title: '심장병의 추가 위험이 절반으로',
    text: '흡연 때문에 늘어났던 관상동맥질환 위험이 절반으로 줄어요.' },
  { id: 'y5', at: 5 * YEAR, end: 10 * YEAR, label: '5~10년', cat: 'risk', src: ['CDC'],
    title: '입·목·후두암 추가 위험이 절반으로',
    text: '흡연 때문에 늘어났던 입, 목, 후두암 위험이 절반으로 줄고, 뇌졸중 위험도 내려가요.' },
  { id: 'y5s', at: 5 * YEAR, end: 15 * YEAR, label: '5~15년', cat: 'risk', src: ['WHO'],
    title: '뇌졸중 위험이 비흡연자 수준으로',
    text: '뇌졸중 위험이 담배를 피우지 않는 사람과 비슷해져요.' },
  { id: 'y10', at: 10 * YEAR, label: '10년', cat: 'risk', src: ['WHO', 'CDC'],
    title: '폐암 위험이 절반으로',
    text: '폐암 위험이 계속 피우는 사람의 절반 정도로 줄고, 입·목·식도·방광·췌장암 위험도 줄어요.' },
  { id: 'y15', at: 15 * YEAR, label: '15년', cat: 'risk', src: ['WHO', 'CDC'],
    title: '심장병 위험이 비흡연자 수준으로',
    text: '관상동맥질환 위험이 담배를 피우지 않는 사람과 비슷해져요.' },
  { id: 'y20', at: 20 * YEAR, label: '20년', cat: 'risk', src: ['CDC'],
    title: '입·목·후두암, 췌장암 위험이 비흡연자 수준에 가까워져요',
    text: '입, 목, 후두암과 췌장암 위험이 담배를 피우지 않는 사람과 가까워져요.' }
].sort((a, b) => a.at - b.at || (a.end || 0) - (b.end || 0));

export const LIFE_NOTE = { text: '30세쯤 끊으면 계속 피울 때보다 기대수명이 약 10년 길어요.', src: ['WHO'] };

// 'done' | 'now' | 'next'
export function stageState(s, elapsed) {
  const end = s.end || s.at;
  if (elapsed >= end) return 'done';
  if (s.end && elapsed >= s.at) return 'now';
  return 'next';
}

// 알림용 시점: 회복 단계 시작 + 기념일. 같은 시점은 하나로 묶어요.
export const DAY_MARKS = [1, 3, 7, 14, 30, 50, 100, 200, 365, 730, 1095];
export function milestones() {
  const map = new Map();
  for (const s of STAGES) {
    const m = map.get(s.at) || { at: s.at };
    if (!m.title) m.title = s.label + (s.end ? ' 시작' : ' 달성');
    if (!m.body) m.body = s.title;
    map.set(s.at, m);
  }
  for (const d of DAY_MARKS) {
    const at = d * DAY;
    const m = map.get(at) || { at };
    m.title = '금연 ' + d + '일 달성';
    m.day = d;
    map.set(at, m);
  }
  return [...map.values()].sort((a, b) => a.at - b.at);
}

// 아낀 돈 계산과 환산(화면과 서버가 같이 씀). 환산 가격은 대략적인 기준값이에요.
export const EQUIV = [
  { name: '커피', unit: '잔', price: 4500 },
  { name: '영화', unit: '편', price: 15000 },
  { name: '치킨', unit: '마리', price: 23000 }
];
export const EQUIV_NOTE = '커피 4,500원 · 영화 15,000원 · 치킨 23,000원 기준';
export const won = n => Math.round(n).toLocaleString('ko-KR') + '원';
export function savedAt(elapsed, perDay, price, perPack) {
  const n = Math.max(0, Math.floor(Math.max(0, elapsed) / DAY * (Number(perDay) || 0)));
  return { n, money: n * (Number(price) || 0) / (Number(perPack) || 20) };
}
// 가장 비싼 것부터 1개 이상 살 수 있는 것 하나: "치킨 3마리"
export function equivText(money) {
  for (let i = EQUIV.length - 1; i >= 0; i--) {
    const e = EQUIV[i], k = Math.floor(money / e.price);
    if (k >= 1) return e.name + ' ' + k + e.unit;
  }
  return '';
}
