// 실행 환경 차이를 모아 둔 곳. 토스 미니앱을 빌드할 때는 toss/platform.js로 바뀌어요.
export const PLATFORM = {
  target: 'web',
  api: '',            // 대회 서버 주소. 웹앱은 같은 주소를 써요.
  league: true,
  alarms: false,      // 토스 푸시 알림. 웹앱은 웹 푸시를 써요.
  async load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  save(k, v) { try { localStorage.setItem(k, v); } catch (e) { } },
  openURL(url) { window.open(url, '_blank', 'noopener'); },
  async shareText() { return false; }   // 웹은 파일 공유를 먼저 써요
};
