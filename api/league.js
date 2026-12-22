import { redis } from './_lib/store.js';
import { view, act, uidOf, validKey } from './_lib/league.js';
import { body } from './_lib/push.js';

// 토스 미니앱에서도 부를 수 있게 앱인토스 주소 두 개만 허용해요.
const ORIGINS = ['https://nodaam.apps.tossmini.com', 'https://nodaam.private-apps.tossmini.com'];
function reply(request, data, status = 200) {
  const o = request.headers.get('origin'), h = { 'cache-control': 'no-store', vary: 'origin' };
  if (ORIGINS.includes(o)) Object.assign(h, { 'access-control-allow-origin': o, 'access-control-allow-headers': 'content-type, x-quit-key', 'access-control-allow-methods': 'GET, POST, OPTIONS' });
  return status === 204 ? new Response(null, { status, headers: h }) : Response.json(data, { status, headers: h });
}
async function run(request, fn) {
  try { return reply(request, await fn()); } catch (e) {
    if (!e.status) console.error('league', e.message);
    return reply(request, { error: e.status ? e.message : '대회 서버에 문제가 생겼어요' }, e.status || 500);
  }
}
export const OPTIONS = request => reply(request, null, 204);
export const GET = request => run(request, () => { const k = request.headers.get('x-quit-key'); return view(redis(), validKey(k) ? uidOf(k) : '', Date.now()); });
export const POST = request => run(request, async () => act(redis(), await body(request), Date.now()));
