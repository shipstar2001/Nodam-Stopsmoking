import { roomDb } from './_lib/store.js';
import { act } from './_lib/friends.js';
import { body } from './_lib/push.js';
import { reply } from './_lib/cors.js';

// 초대 코드가 주소 기록에 남지 않게 모든 요청을 POST로만 받아요.
export const OPTIONS = request => reply(request, null, 204);
export async function POST(request) {
  try { return reply(request, await act(roomDb(), await body(request), Date.now())); } catch (e) {
    if (!e.status) console.error('friends', e.message);
    return reply(request, { error: e.status ? e.message : '모임 서버에 문제가 생겼어요' }, e.status || 500);
  }
}
