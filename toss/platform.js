// 토스 미니앱용: 저장소·링크 열기·공유를 앱인토스 SDK로 바꿔요.
import { Analytics, Device, Environment, Notification, Review, Share, Storage, User } from '@apps-in-toss/web-framework';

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
  async shareText(text) { try { await Share.sendMessage({ message: text }); return true; } catch { return false; } },
  entry: () => Environment.initialURL || location.href,
  // 출시된 앱에서만 열리는 주소예요. 시험 앱에서는 초대 코드를 직접 적어서 확인해요.
  async inviteLink(code) { try { return await Share.createLink({ path: 'intoss://nodaam/home?f=' + code }); } catch (e) { console.warn('invite', e); return ''; } },
  // 콘솔 > 분석 > 이벤트에 쌓여요. 이름과 숫자만 보내고 사용자가 적은 글은 보내지 않아요.
  log(name, params = {}) { try { Promise.resolve(Analytics.log({ log_name: name, log_type: 'event', params })).catch(() => { }); } catch { } },
  async review() { try { if (!Review.request.isSupported()) return false; await Review.request(); return true; } catch (e) { console.warn('review', e); return false; } },
  tap() { try { Promise.resolve(Device.triggerHaptic({ type: 'tap' })).catch(() => { }); } catch { } },
  hit() { try { Promise.resolve(Device.triggerHaptic({ type: 'basicMedium' })).catch(() => { }); } catch { } } // 담배가 부러질 때
};
