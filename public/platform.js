// 실행 환경 차이를 모아 둔 곳. 토스 미니앱을 빌드할 때는 toss/platform.js로 바뀌어요.
export const PLATFORM = {
  target: 'web',
  api: '',            // 대회 서버 주소. 웹앱은 같은 주소를 써요.
  league: true,
  alarms: false,      // 토스 푸시 알림. 웹앱은 웹 푸시를 써요.
  async load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  save(k, v) { try { localStorage.setItem(k, v); } catch (e) { } },
  openURL(url) { window.open(url, '_blank', 'noopener'); },
  async shareText() { return false; },  // 웹은 파일 공유를 먼저 써요
  entry: () => location.href,           // 처음 열었을 때의 주소(초대 링크를 읽을 때 써요)
  async inviteLink(code) { return location.origin + '/?f=' + code; },
  log() { },                            // 이벤트 기록은 토스 앱에서만 해요
  review: null,                         // 리뷰 요청도 토스 앱에만 있어요
  tap() { if (navigator.vibrate) navigator.vibrate(8); },
  hit() { if (navigator.vibrate) navigator.vibrate([16, 26, 34]); } // 담배가 부러질 때
};
