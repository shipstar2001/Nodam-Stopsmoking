// 토스 미니앱용: 저장소·링크 열기·공유를 앱인토스 SDK로 바꿔요.
import { Device, Share, Storage } from '@apps-in-toss/web-framework';

const API = '__API__'; // 대회 서버(Vercel) 주소. build.mjs가 채워요. 비어 있으면 대회 탭을 숨겨요.
let last = null;
export const PLATFORM = {
  target: 'toss',
  api: API,
  league: !!API,
  async load(k) { try { return await Storage.getItem(k); } catch { return null; } },
  save(k, v) { if (v === last) return; last = v; Promise.resolve(Storage.setItem(k, v)).catch(e => { last = null; console.warn('save', e); }); },
  openURL(url) { Promise.resolve(Device.openURL(url)).catch(e => console.warn('openURL', e)); },
  async shareText(text) { try { await Share.sendMessage({ message: text }); return true; } catch { return false; } }
};
