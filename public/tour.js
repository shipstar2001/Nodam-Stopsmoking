// 처음 쓰는 사람에게 실제 화면을 짚어 가며 보여 주는 사용법. at: 짚을 곳, part: 그 안에서 짚을 줄, one: 여러 개가 보여도 하나만, league: 대회 서버가 있을 때만
// 기능을 더하거나 옮기면 여기도 같이 고쳐요. 제목은 20자, 설명은 60자까지예요.
export const TOUR = [
  { tab: 'home', at: '#vowCard', t: '볼 때마다 다른 문구가 나와요', d: '누르면 다음 문구로 바뀌어요.' },
  { tab: 'home', at: '#hBig,#hSub,#hGoal', t: '지금 어디까지 왔는지 봐요', d: '왼쪽은 금연한 시간이고, 오른쪽 원은 다음 목표까지 남은 시간이에요.' },
  { tab: 'home', at: '#plant,#sproutCard', t: '하루에 한 번 체크해요', d: '식물이 1000일의 숲까지 자라요. 하루를 빠뜨려도 괜찮지만, 피우면 씨앗부터예요.' },
  { tab: 'home', at: '#meadow,#pigCard', t: '바닥의 돈을 눌러 주워요', d: '안 쓴 담뱃값이 떨어져 있어요. 누르면 돼지 저금통에 들어가요. 실제 돈은 아니에요.' },
  { tab: 'home', at: '#gHelp', t: '모르겠으면 ?를 눌러요', d: '어려운 기능 옆마다 있어요. 누르면 쓰는 법이 나와요.' },
  { tab: 'home', at: '#sosBtn', t: '피우고 싶으면 눌러요', d: '3분 호흡으로 넘기고, 어떤 상황이었는지 남겨요.' },
  { tab: 'reward', at: '#ladder', t: '나에게 줄 보상을 정해요', d: '날짜를 채우고 그만큼 돈이 모이면 받을 수 있어요.' },
  { tab: 'quest', sub: 'quest', at: '#lvCard', t: '퀘스트를 깨며 나아가요', d: '지금 있는 곳이 지도에 나와요. 별 10개마다 오르는 레벨은 오늘 탭에도 나와요.' },
  { tab: 'quest', sub: 'rank', at: '#qSeg,#rank', part: '#qSeg,#rank>:first-child', t: '내 위치를 확인해요', d: '다른 이용자와 금연 일수를 비교해요. 친구에서는 다섯 명까지 모여 응원해요.', league: true },
  { tab: 'log', sub: 'week', at: '#logSeg', t: '변화를 그래프로 봐요', d: '월요일마다 주간 리포트가 나와요. 몸의 회복, 흡연 욕구, 달력도 있어요.' },
  { tab: 'me', at: '#meTotal', t: '누적 기록은 여기서 봐요', d: '다른 탭은 마지막으로 피운 뒤부터 세고, 처음부터 합친 기록은 여기에 있어요.' },
  { tab: 'me', at: '#meVows', part: '#meVows [data-act=letters]', t: '미래의 나에게 편지를 써요', d: '7일, 14일, 30일 뒤에 열려요. 이 휴대폰에만 저장돼요.' },
  { tab: 'me', at: '#todo', t: '할 일을 챙겨요', d: '금연클리닉 예약처럼 날짜와 시각을 정해 두면 그날 오늘 탭에도 나와요.' },
  { tab: 'me', at: '#meSet', part: '#meSet [data-act=alarm],#meSet [data-act=notify],#meSet label,#meSet [data-act=cheerAll]', t: '나에게 맞게 바꿔요', d: '매운맛, 중간맛, 순한맛 문구와 알림, 정원 움직임을 여기서 정해요.' }
];
