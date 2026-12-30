// 앱인토스 서버 호출. 콘솔에서 받은 mTLS 인증서가 있어야 해요.
import { Agent, request } from 'node:https';

const HOST = process.env.TOSS_API_HOST || 'apps-in-toss-api.toss.im', BASE = '/api-partner/v1/apps-in-toss';
// 환경 변수에는 파일 내용을 그대로 붙여 넣어도 되고, 줄바꿈이 \n으로 바뀌어도 읽어요
const pem = v => String(v || '').replace(/\\n/g, '\n').trim();
export const tossReady = () => !!(process.env.TOSS_MTLS_CERT && process.env.TOSS_MTLS_KEY);
let agent;
function call(path, body, headers = {}) {
  agent ||= new Agent({ cert: pem(process.env.TOSS_MTLS_CERT), key: pem(process.env.TOSS_MTLS_KEY), keepAlive: true, maxSockets: 20 });
  const data = JSON.stringify(body);
  return new Promise((res, rej) => {
    const q = request({ host: HOST.split(':')[0], port: HOST.split(':')[1] || 443, path: BASE + path, method: 'POST', agent, timeout: 8000, headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(data), ...headers } }, r => {
      let t = ''; r.setEncoding('utf8'); r.on('data', c => t += c); r.on('error', rej);
      r.on('end', () => {
        let j = null; try { j = JSON.parse(t); } catch { }
        if (j && j.resultType === 'SUCCESS') return res(j.success);
        const e = (j && j.error) || {};
        rej(Object.assign(new Error(e.reason || 'HTTP ' + r.statusCode), { code: e.errorCode || r.statusCode, http: r.statusCode }));
      });
    });
    q.on('timeout', () => q.destroy(new Error('토스 서버가 응답하지 않아요')));
    q.on('error', rej); q.end(data);
  });
}

// 앱이 받은 일회용 코드를 사용자 식별키로 바꿔요
export async function exchange(code) {
  const r = await call('/users/anon-key/exchange', { code });
  if (!r || typeof r.anonKey !== 'string' || !r.anonKey) throw new Error('사용자 식별키를 받지 못했어요');
  return r.anonKey;
}
// 토스는 성공으로 답해도 아무 데도 도착하지 않았을 수 있어서 건수까지 봐요
const arrived = r => {
  if ((r && r.sentPushCount) || (r && r.sentInboxCount)) return r;
  // 토스는 채널(푸시, 알림함)마다 도착하지 못한 사유를 따로 알려 줘요
  const why = [...new Set(Object.values((r && r.fail) || {}).flat().map(x => x && x.reachedFailReason).filter(Boolean))].join(', ');
  throw Object.assign(new Error('도착한 알림이 없어요' + (why ? ': ' + why : '')), { code: 'NOT_DELIVERED' });
};
// 시험 알림이 실패했을 때 보여 줄 말. 토스가 알려 준 사유와 코드 뒤에, 어디를 볼지 붙여요
const LOOK = { 400: '콘솔에 등록한 변수 이름을 확인해 주세요', 401: '알림을 껐다가 다시 켜 주세요', 403: '콘솔에서 승인 상태와 인증서를 확인해 주세요' };
export function whyFailed(e) {
  const code = String(e.code || ''), tls = /SSL|TLS|CERT|EPROTO|ECONNRESET/.test(code), look = tls ? '인증서를 확인해 주세요' : LOOK[e.http] || '';
  return e.message + (code && code !== 'NOT_DELIVERED' && !e.message.includes(code) ? ' (' + code + ')' : '') + (look ? '. ' + look : '');
}
export const sendAlarm = async (templateSetCode, anonKey, context) => arrived(await call('/messenger/send-message', { templateSetCode, context }, { 'x-anon-key': anonKey }));
export const sendTest = async (templateSetCode, anonKey, context, deploymentId) => arrived(await call('/messenger/send-test-message', { templateSetCode, context, deploymentId }, { 'x-anon-key': anonKey }));
