// 금연 일수 순위. 동의하고 이름을 올린 사람만 저장하고, 지난 날은 서버 시각으로만 계산해요.
// db: { hgetall, hset, hdel, expire } — Upstash Redis와 테스트용 메모리 저장소가 같은 모양이에요.
import { createHash } from 'node:crypto';
import { nameOf, validName } from '../../public/names.js';

const DAY = 864e5, OLDEST = 60 * 366 * DAY;
export const KEY = 'quit:rank', KEEP = 14, MAX = 3000, TOP = 50;
export const uidOf = key => createHash('sha256').update('rank:' + key).digest('hex').slice(0, 16);
export const validKey = k => typeof k === 'string' && /^[a-f0-9]{32,64}$/.test(k);

const parse = v => { try { return typeof v === 'string' ? JSON.parse(v) : v; } catch { return null; } };
// 해시 하나에 모두 담아요. m:참가자 → { a, b 별명, q 금연 시작, t 마지막으로 앱을 연 때 }
const rows = h => Object.entries(h || {}).filter(([f]) => f.startsWith('m:')).map(([f, v]) => ({ id: f.slice(2), ...parse(v) }));
// 2주 동안 앱을 열지 않은 사람은 순위에서 빼요
const fresh = (x, now) => now - x.t < KEEP * DAY && x.q <= now;

export function board(h, uid, now) {
  const L = rows(h).filter(x => fresh(x, now)).map(x => ({ id: x.id, name: nameOf(x.a, x.b), days: Math.floor((now - x.q) / DAY), q: x.q, me: x.id === uid })).sort((a, b) => a.q - b.q);
  let rank = 0; L.forEach((x, i) => { if (!i || L[i - 1].days !== x.days) rank = i + 1; x.rank = rank; });
  const dist = {}; L.forEach(x => dist[x.days] = (dist[x.days] || 0) + 1);
  const mine = L.findIndex(x => x.me);
  // 금연 시작 시각과 참가 번호는 돌려주지 않고 날짜 수만 보여 줘요
  const list = L.map(({ q, id, ...x }) => x).filter((_, i) => i < TOP || mine >= 0 && Math.abs(i - mine) < 4);
  return { n: L.length, dist: Object.entries(dist).map(([d, k]) => [+d, k]), list, joined: mine >= 0 };
}
export const view = async (db, uid, now) => board(await db.hgetall(KEY), uid, now);

const fail = (status, error) => Object.assign(new Error(error), { status });
export async function act(db, b, now) {
  if (!b || !validKey(b.key)) throw fail(400, '참가 정보가 올바르지 않아요');
  const uid = uidOf(b.key), h = (await db.hgetall(KEY)) || {};
  if (b.action === 'leave') { await db.hdel(KEY, 'm:' + uid); delete h['m:' + uid]; return board(h, uid, now); }
  if (b.action !== 'sync') throw fail(400, '알 수 없는 요청이에요');
  if (b.agree !== true) throw fail(400, '공개 동의가 필요해요');
  if (!validName(b.a, b.b)) throw fail(400, '별명을 다시 골라 주세요');
  const q = Math.round(+b.quitAt); if (!(q > now - OLDEST && q <= now + 5 * 6e4)) throw fail(400, '금연 시작일을 확인해 주세요');
  const old = rows(h).filter(x => x.id !== uid && !(now - x.t < KEEP * DAY)).map(x => 'm:' + x.id);
  if (old.length) { await db.hdel(KEY, ...old); old.forEach(f => delete h[f]); }
  if (!h['m:' + uid] && rows(h).length >= MAX) throw fail(409, '순위에 자리가 다 찼어요');
  const rec = JSON.stringify({ a: b.a, b: b.b, q: Math.min(q, now), t: now });
  await db.hset(KEY, { ['m:' + uid]: rec }); await db.expire(KEY, 60 * 86400);
  h['m:' + uid] = rec; return board(h, uid, now);
}
