// 처음 쓰는 사람에게 실제 화면을 짚어 가며 보여 주는 사용법. at: 짚을 곳, league: 대회 서버가 있을 때만
export const TOUR = [
  { tab: 'home', at: '#plant,#sproutCard', t: '하루에 한 번 체크해요', d: '물을 주면 새싹이 자라요. 하루를 빠뜨려도 시들지 않아요.' },
  { tab: 'home', at: '#meadow,#pigCard', t: '바닥의 돈을 눌러 저금통에 넣어요', d: '담배를 안 피운 만큼 지폐와 동전이 떨어져 있어요. 실제 돈이 아니라 안 쓴 담뱃값을 보여 주는 그림이에요.' },
  { tab: 'home', at: '#sosBtn', t: '피우고 싶으면 눌러요', d: '3분 호흡으로 넘기고, 어떤 상황이었는지 남겨요.' },
  { tab: 'home', at: '#letterCard,#letterRow', t: '미래의 나에게 편지를 써요', d: '7일, 14일, 30일 뒤에 열려요. 이 휴대폰에만 저장돼요.' },
  { tab: 'reward', at: '#ladder', t: '나에게 줄 보상을 정해요', d: '날짜를 채우고 그만큼 돈이 모이면 받을 수 있어요.' },
  { tab: 'quest', sub: 'quest', at: '#lvCard', t: '퀘스트를 깨요', d: '깰 때마다 별을 받고, 별 10개마다 레벨이 올라요.' },
  { tab: 'quest', sub: 'friend', at: '#qSeg', t: '친구와 함께해요', d: '친구를 초대해 서로의 체크를 보고 응원해요.', league: true },
  { tab: 'log', sub: 'week', at: '#logSeg', t: '변화를 확인해요', d: '월요일마다 주간 리포트가 나와요. 몸의 회복과 달력도 봐요.' },
  { tab: 'me', at: '#todo', t: '할 일과 알림', d: '금연클리닉 예약 같은 할 일을 적고, 필요한 알림만 켜요.' }
];
