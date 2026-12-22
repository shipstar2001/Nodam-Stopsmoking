// 토스 미니앱에서도 부를 수 있게 앱인토스 주소 두 개만 허용해요.
export const LIVE = 'https://nodaam.apps.tossmini.com', PRIVATE = 'https://nodaam.private-apps.tossmini.com';
export function reply(request, data, status = 200) {
  const o = request.headers.get('origin'), h = { 'cache-control': 'no-store', vary: 'origin' };
  if (o === LIVE || o === PRIVATE) Object.assign(h, { 'access-control-allow-origin': o, 'access-control-allow-headers': 'content-type, x-quit-key', 'access-control-allow-methods': 'GET, POST, OPTIONS' });
  return status === 204 ? new Response(null, { status, headers: h }) : Response.json(data, { status, headers: h });
}
