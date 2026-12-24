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

// 토스 푸시 알림 저장소. 보낼 시각으로 정렬한 목록에서 때가 된 사람만 꺼내요.
export const alarmDb = () => {
  const r = redis();
  return {
    hgetall: k => r.hgetall(k), hset: (k, o) => r.hset(k, o), hdel: (k, ...f) => r.hdel(k, ...f), del: k => r.del(k), expire: (k, s) => r.expire(k, s),
    zadd: (k, at, id) => r.zadd(k, { score: at, member: id }), zrem: (k, id) => r.zrem(k, id), zcard: k => r.zcard(k),
    zdue: (k, now, n) => r.zrange(k, 0, now, { byScore: true, offset: 0, count: n })
  };
};

// 친구 모임 저장소: 알림 저장소에 응원 수를 세는 명령을 더해요.
export const roomDb = () => { const r = redis(); return { ...alarmDb(), hsetnx: (k, f, v) => r.hsetnx(k, f, v), hincrby: (k, f, n) => r.hincrby(k, f, n) }; };
