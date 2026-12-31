// 처음 쓰는 사람에게 실제 화면을 짚어 가며 보여 주는 사용법. at: 짚을 곳, part: 그 안에서 짚을 줄, one: 여러 개가 보여도 하나만, league: 대회 서버가 있을 때만
// 기능을 더하거나 옮기면 여기도 같이 고쳐요. 제목은 20자, 설명은 60자까지예요.
export const TOUR = [
  { tab: 'home', at: '#vowCard', t: '볼 때마다 다른 말이 나와요', d: '누르면 다음 걸로 넘어가요.' },
  { tab: 'home', at: '#hBig,#hSub,#hGoal', t: '얼마나 참았는지 나와요', d: '왼쪽은 금연한 시간, 오른쪽 원은 다음 목표까지 남은 시간이에요.' },
  { tab: 'home', at: '#plant,#sproutCard', t: '하루에 한 번 체크해요', d: '누르면 식물이 자라요. 하루쯤 빠뜨려도 괜찮은데, 피우면 씨앗부터 다시예요.' },
  { tab: 'home', at: '#meadow,#pigCard', t: '바닥에 떨어진 돈을 주워요', d: '안 쓴 담뱃값이에요. 누르면 돼지 저금통에 들어가요. 진짜 돈은 아니에요.' },
  { tab: 'home', at: '#gHelp', t: '모르겠으면 ?를 눌러요', d: '헷갈릴 만한 곳마다 있어요. 누르면 쓰는 법이 나와요.' },
  { tab: 'home', at: '#sosBtn', t: '피우고 싶으면 눌러요', d: '담배를 부러뜨리고 3분만 참아요. 어떤 상황이었는지도 적어 둬요.' },
  { tab: 'reward', at: '#ladder', t: '받고 싶은 보상을 정해요', d: '날짜가 되고 돈도 다 모이면 받을 수 있어요.' },
  { tab: 'quest', sub: 'quest', at: '#lvCard', t: '퀘스트를 하나씩 깨요', d: '어디까지 왔는지 지도에 나와요. 별을 10개 모을 때마다 레벨이 올라요.' },
  { tab: 'quest', sub: 'rank', at: '#qSeg,#rank', part: '#qSeg,#rank>:first-child', t: '내가 몇 등인지 봐요', d: '다른 사람들과 금연 일수를 비교해요. 친구끼리 다섯 명까지 모일 수도 있어요.', league: true },
  { tab: 'log', sub: 'week', at: '#logSeg', t: '그동안의 기록을 봐요', d: '월요일마다 주간 리포트가 나와요. 몸의 변화, 담배 생각, 달력도 있어요.' },
  { tab: 'me', at: '#meTotal', t: '누적 기록은 여기서 봐요', d: '다른 탭은 마지막으로 피운 뒤부터 세요. 처음부터 다 합친 건 여기 있어요.' },
  { tab: 'me', at: '#meVows', part: '#meVows [data-act=letters]', t: '나에게 편지를 써 봐요', d: '7일, 14일, 30일 뒤에 열려요. 이 휴대폰에만 저장돼요.' },
  { tab: 'me', at: '#todo', t: '할 일을 적어 둬요', d: '금연클리닉 예약처럼 날짜와 시각을 정해 두면 그날 오늘 탭에도 나와요.' },
  { tab: 'me', at: '#meSet', part: '#meSet [data-act=alarm],#meSet [data-act=notify],#meSet label,#meSet [data-act=cheerAll]', t: '입맛대로 바꿔요', d: '문구를 매운맛, 중간맛, 순한맛 중에 고르고, 알림과 정원 움직임도 정해요.' }
];
