import { idFor, delSub } from './_lib/store.js';
import { json, body } from './_lib/push.js';

export async function POST(request) {
  const b = await body(request);
  if (!b || typeof b.endpoint !== 'string') return json({ error: 'endpoint가 필요해요' }, 400);
  await delSub(idFor(b.endpoint));
  return json({ ok: true });
}
