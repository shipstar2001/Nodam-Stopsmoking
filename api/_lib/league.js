// 참가비 없는 2주 금연 대회. 날짜와 체크는 서버 시각(한국)으로만 판단해요.
// db: { hgetall, hset, hsetnx, hincrby, hdel, expire } — Upstash Redis와 테스트용 메모리 저장소가 같은 모양이에요.
import { createHash } from 'node:crypto';
import { nameOf, validName } from '../../public/names.js';

const DAY = 864e5, KST = 9 * 36e5;
export const EPOCH = Date.UTC(2026, 11, 21) / DAY; // 2026-12-21(월)부터 2주씩
export const LEN = 14, JOIN_DAYS = 3, FINISH = 12, MAX = 300;

const dayNo = now => Math.floor((now + KST) / DAY);
const dateOf = n => new Date(n * DAY).toISOString().slice(0, 10);
export const uidOf = key => createHash('sha256').update('league:' + key).digest('hex').slice(0, 16);
export const validKey = k => typeof k === 'string' && /^[a-f0-9]{32,64}$/.test(k);

export function season(now, offset = 0) {
  const i = Math.max(0, Math.floor((dayNo(now) - EPOCH) / LEN)) + offset, s = EPOCH + i * LEN, day = dayNo(now) - s + 1;
  return { no: i + 1, id: dateOf(s), start: dateOf(s), end: dateOf(s + LEN - 1), day, joinOpen: day <= JOIN_DAYS };
}
const K = s => 'quit:lg:' + s.id;

// 해시 하나에 시즌 전체를 담아요. m:참가자 d:날짜별 체크 o:피운 날 n:받은 응원 수 c:응원 중복 방지 s:날짜별 퀘스트 별(0~2)
function board(h, s, uid) {
  const list = [];
  for (const [f, v] of Object.entries(h || {})) {
    if (!f.startsWith('m:')) continue;
    const id = f.slice(2), m = typeof v === 'string' ? JSON.parse(v) : v, out = h['o:' + id] || '';
    const days = Array.from({ length: LEN }, (_, i) => h['d:' + id + ':' + dateOf(EPOCH + (s.no - 1) * LEN + i)] ? 1 : 0);
    const outAt = out ? Math.round((Date.parse(out) - Date.parse(s.start)) / DAY) : -1;
    const n = days.reduce((a, d, i) => a + (d && i > outAt ? 1 : 0), 0);
    const stars = Array.from({ length: LEN }, (_, i) => Number(h['s:' + id + ':' + dateOf(EPOCH + (s.no - 1) * LEN + i)]) || 0).reduce((a, x) => a + x, 0);
    list.push({ id, name: nameOf(m.a, m.b), at: m.at, days, n, stars, again: !!out, cheers: Number(h['n:' + id]) || 0, me: id === uid });
  }
  // 금연한 날이 먼저, 같으면 퀘스트 별. 둘 다 같으면 같은 순위예요.
  list.sort((x, y) => y.n - x.n || y.stars - x.stars || x.at - y.at);
  return list.map(({ at, ...x }) => ({ ...x, rank: 1 + list.findIndex(y => y.n === x.n && y.stars === x.stars) }));
}

export async function view(db, uid, now) {
  const cur = season(now), nxt = season(now, 1);
  const [a, b] = await Promise.all([db.hgetall(K(cur)), db.hgetall(K(nxt))]);
  const A = board(a, cur, uid), B = board(b, nxt, uid), today = dateOf(dayNo(now));
  const mine = A.find(x => x.me), join = cur.joinOpen ? cur : nxt;
  return {
    today, len: LEN, finish: FINISH,
    now: { ...cur, count: A.length, on: A.filter(x => !x.again).length, list: mine ? A.filter((x, j) => j < 100 || Math.abs(j - A.indexOf(mine)) < 3) : [], checked: !!(a && uid && a['d:' + uid + ':' + today]), quest: Number(a && uid && a['s:' + uid + ':' + today]) || 0,
      cheered: mine ? Object.keys(a).filter(f => f.startsWith('c:' + uid + ':') && f.endsWith(today)).map(f => f.split(':')[2]) : [] },
    next: { ...nxt, count: B.length, joined: B.some(x => x.me) },
    joined: !!mine, joinId: join.id
  };
}

const fail = (status, error) => Object.assign(new Error(error), { status });

export async function act(db, b, now) {
  if (!b || !validKey(b.key)) throw fail(400, '참가 정보가 올바르지 않아요');
  const uid = uidOf(b.key), cur = season(now), today = dateOf(dayNo(now));
  if (b.action === 'join') {
    if (!validName(b.a, b.b)) throw fail(400, '별명을 다시 골라 주세요');
    if (b.agree !== true) throw fail(400, '공개 동의가 필요해요');
    const s = cur.joinOpen ? cur : season(now, 1), h = (await db.hgetall(K(s))) || {};
    if (!h['m:' + uid] && Object.keys(h).filter(f => f.startsWith('m:')).length >= MAX) throw fail(409, '이번 대회는 자리가 다 찼어요');
    await db.hsetnx(K(s), 'm:' + uid, JSON.stringify({ a: b.a, b: b.b, at: now, v: b.v === 2 ? 2 : 1 }));
    // 대회가 끝나고 60일 뒤에 지워져요. 미리 신청해도 90일을 넘지 않아요.
    await db.expire(K(s), Math.ceil(((EPOCH + s.no * LEN + 60) * DAY - KST - now) / 1000));
    return view(db, uid, now);
  }
  const h = (await db.hgetall(K(cur))) || {}, joined = !!h['m:' + uid];
  if (b.action === 'leave') {
    for (const s of [cur, season(now, 1)]) {
      const x = s === cur ? h : (await db.hgetall(K(s))) || {};
      const f = Object.keys(x).filter(k => k.split(':')[1] === uid || (k.startsWith('c:') && k.split(':')[2] === uid));
      if (f.length) await db.hdel(K(s), ...f);
    }
    return view(db, uid, now);
  }
  if (!joined) throw fail(404, '이번 대회에 참가하고 있지 않아요');
  if (b.action === 'check') await db.hsetnx(K(cur), 'd:' + uid + ':' + today, 1);
  else if (b.action === 'quest') {
    // 별 공개에 동의하고 참가한 사람(v2)만 저장해요
    const m = h['m:' + uid], v = (typeof m === 'string' ? JSON.parse(m) : m).v;
    if (![0, 1, 2].includes(b.n)) throw fail(400, '퀘스트 수가 올바르지 않아요');
    if (v === 2) await db.hset(K(cur), { ['s:' + uid + ':' + today]: b.n });
  }
  else if (b.action === 'slip') await db.hset(K(cur), { ['o:' + uid]: today });
  else if (b.action === 'cheer') {
    if (typeof b.to !== 'string' || b.to === uid || !h['m:' + b.to]) throw fail(400, '응원할 수 없는 참가자예요');
    if (await db.hsetnx(K(cur), 'c:' + uid + ':' + b.to + ':' + today, 1)) await db.hincrby(K(cur), 'n:' + b.to, 1);
  } else throw fail(400, '알 수 없는 요청이에요');
  return view(db, uid, now);
}
