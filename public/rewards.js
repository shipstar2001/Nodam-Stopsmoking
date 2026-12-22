// 보상 화면에 쓰는 계산: 앞으로 모일 돈, 그 돈으로 살 수 있는 조합, 실제로 옮긴 돈, 앱 밖에서 받는 혜택.
import { BUYS } from './buys.js';
import { DAY } from './stages.js';

export const HORIZONS = [
  { id: 'now', days: 0, label: '지금' },
  { id: 'm1', days: 30, label: '한 달 뒤' },
  { id: 'm6', days: 180, label: '6개월 뒤' },
  { id: 'y1', days: 365, label: '1년 뒤' }
];

// 그 돈으로 '한꺼번에' 살 수 있는 조합. 비싼 것부터 담고 최대 n종류까지. 반환: [{ ...item, k }]
export function basket(money, n = 3) {
  let rest = Math.floor(money);
  const out = [];
  for (const b of BUYS.slice().sort((a, b) => b.price - a.price)) {
    if (out.length >= n) break;
    if (b.price > rest) continue;
    // 마지막 칸만 여러 개를 담아 남는 돈을 줄여요
    const k = out.length === n - 1 ? Math.min(3, Math.floor(rest / b.price)) : 1;
    out.push({ ...b, k });
    rest -= b.price * k;
  }
  return out;
}

export const CIG_MIN = 5; // 한 개비 피우는 시간(분) 가정

// 실제로 다른 계좌에 옮긴 돈 기록 [{ at, amount }]
export const movedSum = moves => (moves || []).reduce((a, m) => a + (Number(m.amount) || 0), 0);

// 앱 밖에서 실제로 받는 혜택. 2026-12-22에 아래 출처로 확인했어요. 제도는 해마다 바뀔 수 있어요.
// noToss: 토스 미니앱에서는 보험 등 금융 상품 안내를 뺍니다.
export const BENEFITS = [
  { id: 'nhis', days: 0, icon: 'health', title: '금연치료비 전액 환급', sub: '병·의원 8~12주 프로그램 이수',
    text: '금연치료 의료기관에서 진료·상담과 약을 지원받아요. 1~2회차에 낸 본인부담금은 프로그램을 이수하면 전액 돌려받고, 금연에 실패해도 이수했다면 대상이에요.',
    how: '참여 병·의원에서 금연치료 지원사업에 등록하면 시작돼요.', srcName: '국민건강보험공단', url: 'https://www.nhis.or.kr/static/alim/paper/oldpaper/202408/sub/section4_7.html' },
  { id: 'clinic', days: 0, icon: 'gift', title: '보건소 금연클리닉', sub: '무료 · 6개월 성공 기념품',
    text: '6개월 상담, 니코틴 보조제, 일산화탄소 측정이 무료예요. 6개월 성공 기념품은 보건소마다 달라요.',
    how: '가까운 보건소에 전화로 예약해요. 기념품 종류도 그때 물어보세요.', srcName: '마포구보건소 안내 기사(2026.1)', url: 'https://www.heraldk.com/article/2026010418183601257' },
  { id: 'seoul', days: 0, icon: 'walk', title: '손목닥터9988 포인트', sub: '서울시 · 최대 19,000포인트',
    text: '서울 보건소 금연클리닉에 등록하고 금연을 유지하면 단계에 따라 1인당 최대 19,000포인트를 받아요. 광진구 2026년 안내 기준이에요.',
    how: '금연클리닉 등록 때 손목닥터9988 연계를 신청해요.', srcName: '광진구보건소(2026.1)', url: 'https://www.gwangjin.go.kr/health/bbs/B0000001/view.do?nttId=6563575' },
  { id: 'insure', days: 365, icon: 'shield', noToss: true, title: '보험료 비흡연 할인', sub: '1년 금연 뒤 · 상품마다 다름',
    text: '최근 1년 동안 피우지 않았으면 보험료를 깎아 주는 상품이 있어요. 2026년 5월 기사 기준으로 온라인 정기보험 두 곳이 13%, 15% 할인해요.',
    how: '이미 가입한 보험이 있으면 비흡연·건강체 할인 특약이 있는지 보험사에 물어보세요.', srcName: '쿠키뉴스(2026.5)', url: 'https://www.kukinews.com/article/view/kuk202605190129' }
];
export const benefitState = (b, e) => e >= b.days * DAY ? { ready: true } : { ready: false, left: Math.ceil(b.days - Math.max(0, e) / DAY) };
