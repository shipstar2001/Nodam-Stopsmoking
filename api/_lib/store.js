// 구독 정보는 Upstash Redis 해시 하나에 저장해요.
// Vercel 마켓플레이스로 연결하면 KV_REST_API_URL / KV_REST_API_TOKEN이 자동으로 들어오고,
// Redis.fromEnv()가 그 이름도 읽어요.
import { Redis } from '@upstash/redis';
import { createHash } from 'node:crypto';

const KEY = 'quit:subs';
let client;
export const redis = () => (client ||= Redis.fromEnv());
const parse = v => (typeof v === 'string' ? JSON.parse(v) : v);

export const idFor = endpoint => createHash('sha256').update(endpoint).digest('hex').slice(0, 32);

export async function allSubs() {
  const h = (await redis().hgetall(KEY)) || {};
  return Object.entries(h).map(([id, v]) => ({ id, ...parse(v) }));
}
export async function getSub(id) {
  const v = await redis().hget(KEY, id);
  return v ? parse(v) : null;
}
export async function putSub(id, rec) {
  await redis().hset(KEY, { [id]: JSON.stringify(rec) });
}
export async function delSub(id) {
  await redis().hdel(KEY, id);
}
export async function countSubs() {
  return redis().hlen(KEY);
}
