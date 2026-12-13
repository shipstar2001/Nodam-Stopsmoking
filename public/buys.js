// 아낀 돈으로 살 수 있는 것들. 앱 화면과 알림 서버가 같이 씁니다.
// src 'cp': 한국소비자원 참가격의 2026년 서울 평균 외식비를 백 원 단위로 반올림한 값
//           (김밥 3,923원·비빔밥 12,000원은 2026년 9월 발표치, 나머지는 발표된 상승률로 근사).
// src 'est': 대략적인 시세. 가게·지역·시기마다 달라요.
export const BUYS = [
  { id: 'onigiri', name: '편의점 삼각김밥', unit: '개', price: 1500, src: 'est', food: true },
  { id: 'kimbap', name: '김밥', unit: '줄', price: 3900, src: 'cp', food: true },
  { id: 'coffee', name: '아메리카노', unit: '잔', price: 4500, src: 'est', food: true },
  { id: 'jjajang', name: '자장면', unit: '그릇', price: 7800, src: 'cp', food: true },
  { id: 'kimchi', name: '김치찌개 백반', unit: '인분', price: 8800, src: 'cp', food: true },
  { id: 'kalguksu', name: '칼국수', unit: '그릇', price: 10000, src: 'cp', food: true },
  { id: 'bibim', name: '비빔밥', unit: '그릇', price: 12000, src: 'cp', food: true },
  { id: 'naeng', name: '냉면', unit: '그릇', price: 12600, src: 'cp', food: true },
  { id: 'movie', name: '영화 관람', unit: '편', price: 15000, src: 'est' },
  { id: 'samgye', name: '삼계탕', unit: '그릇', price: 18300, src: 'cp', food: true },
  { id: 'samgyup', name: '삼겹살 1인분(200g)', unit: '번', price: 21300, src: 'cp', food: true },
  { id: 'chicken', name: '치킨', unit: '마리', price: 23000, src: 'est', food: true },
  { id: 'bbq2', name: '둘이서 고깃집 저녁', unit: '번', price: 60000, src: 'est', food: true },
  { id: 'gym', name: '헬스장 한 달', unit: '달', price: 70000, src: 'est' },
  { id: 'buffet', name: '호텔 뷔페', unit: '번', price: 150000, src: 'est', food: true },
  { id: 'shoes', name: '러닝화', unit: '켤레', price: 120000, src: 'est' },
  { id: 'earbuds', name: '무선 이어폰', unit: '개', price: 250000, src: 'est' },
  { id: 'jeju', name: '제주 2박 3일 여행', unit: '번', price: 500000, src: 'est' },
  { id: 'laptop', name: '노트북', unit: '대', price: 1500000, src: 'est' }
];

export const BANDS = [
  { max: 10000, name: '1만 원 이하' },
  { max: 30000, name: '1만~3만 원' },
  { max: 200000, name: '3만~20만 원' },
  { max: Infinity, name: '20만 원 이상' }
];

export const BUY_NOTE = '음식 가격은 한국소비자원 참가격의 2026년 서울 평균을 반올림한 값이에요(일부는 발표된 상승률로 근사). 나머지는 대략적인 시세라 가게·지역마다 달라요.';

export const bandOf = price => BANDS.find(b => price <= b.max);

// 지금 돈으로 살 수 있는 것 중 비싼 순서로 n개: [{...item, k}]
export function canBuy(money, n = 3) {
  return BUYS.filter(b => money >= b.price).reverse().slice(0, n).map(b => ({ ...b, k: Math.floor(money / b.price) }));
}
// 아직 못 사는 것 중 가장 싼 것
export const nextBuy = money => BUYS.find(b => b.price > money) || null;
export const buyLabel = b => b.name + ' ' + b.k + b.unit;

// 그래프용 음식 사다리: 가장 최근에 모은 음식, 다음 음식(음식이 끝나면 다른 물건)
export const FOODS = BUYS.filter(b => b.food);
export const lastFood = money => FOODS.filter(b => money >= b.price).pop() || null;
export const nextTarget = money => FOODS.find(b => b.price > money) || nextBuy(money);
