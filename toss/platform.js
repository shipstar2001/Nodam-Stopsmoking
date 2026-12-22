// 토스 미니앱용: 저장소·링크 열기·공유를 앱인토스 SDK로 바꿔요.
import { Device, Environment, Notification, Share, Storage, User } from '@apps-in-toss/web-framework';

const API = '__API__'; // 대회·알림 서버(Vercel) 주소. build.mjs가 채워요. 비어 있으면 대회와 알림을 숨겨요.
const last = {};
export const PLATFORM = {
  target: 'toss',
  api: API,
  league: !!API,
  alarms: !!API,
  testing: location.hostname.includes('.private-apps.'), // QR로 연 시험 앱
  async load(k) { try { return await Storage.getItem(k); } catch { return null; } },
  save(k, v) { if (v === last[k]) return; last[k] = v; Promise.resolve(Storage.setItem(k, v)).catch(e => { delete last[k]; console.warn('save', e); }); },
  openURL(url) { Promise.resolve(Device.openURL(url)).catch(e => console.warn('openURL', e)); },
  // 토스의 알림 동의 화면을 띄워요. 'newAgreement' | 'alreadyAgreed' | 'agreementRejected' | 'old' | 'terms' | 'error'
  askAlarm(templateCode) {
    return new Promise(res => {
      let off = null, end = false;
      const done = r => { if (end) return; end = true; res(r); setTimeout(() => off && off(), 0); };
      try {
        if (!Notification.requestAgreement.isSupported()) return done('old');
        off = Notification.requestAgreement({ options: { templateCode }, onEvent: r => done(r.type), onError: e => { console.warn('agreement', e); done(e && e.code === 'TERMS_DISAGREED_MEMBER' ? 'terms' : e && e.code === 'UNSUPPORTED_APP_VERSION' ? 'old' : 'error'); } });
      } catch (e) { console.warn('agreement', e); done('error'); }
    });
  },
  // 사용자 식별키를 서버에서 받을 때 쓰는 일회용 코드
  async alarmCode() { return (await User.createAnonymousKeyAuthCode()).code; },
  deploymentId: () => Environment.deploymentId,
  async shareText(text) { try { await Share.sendMessage({ message: text }); return true; } catch { return false; } }
};
