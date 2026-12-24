// 친구 모임: 초대 코드를 아는 다섯 명까지 서로의 금연 체크를 봐요. 날짜는 서버 시각(한국)으로만 판단해요.
// db: { hgetall, hset, hsetnx, hincrby, hdel, del, expire, zadd, zrem, zcard, zdue } — store.js의 roomDb와 테스트용 메모리 저장소가 같은 모양이에요.
import { createHash, randomInt } from 'node:crypto';
import { nameOf, validName } from '../../public/names.js';
import { validKey } from './league.js';

const DAY = 864e5, KST = 9 * 36e5;
export const LEN = 14, MAX = 5, KEEP_DAYS = 30, MAX_ROOMS = 2000;
const LETTERS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', IDX = 'quit:fr:all'; // 헷갈리는 0·O·1·I·L은 빼요

const dayNo = now => Math.floor((now + KST) / DAY);
const dateOf = n => new Date(n * DAY).toISOString().slice(0, 10);
const noOf = date => Date.parse(date) / DAY;
const read = v => (typeof v === 'string' ? JSON.parse(v) : v);
const fail = (status, error) => Object.assign(new Error(error), { status });

export const cleanCode = c => { const s = String(c || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); return s.length === 8 && [...s].every(x => LETTERS.includes(x)) ? s : ''; };
const newCode = () => Array.from({ length: 8 }, () => LETTERS[randomInt(LETTERS.length)]).join('');
// 저장소에는 초대 코드와 참가 키의 원문을 두지 않아요. 대회의 참가자 번호와도 이어지지 않아요.
// 앞에 r을 붙여서, 저장소가 숫자처럼 생긴 번호를 숫자로 바꿔 읽지 않게 해요.
const idOf = code => 'r' + createHash('sha256').update('friends-room:' + code).digest('hex').slice(0, 24);
export const uidOf = key => createHash('sha256').update('friends:' + key).digest('hex').slice(0, 16);
const K = id => 'quit:fr:' + id;
const members = h => Object.keys(h).filter(f => f.startsWith('m:')).map(f => f.slice(2));

// 해시 하나에 모임 전체를 담아요. g:만든 날 m:참가자 d:날짜별 체크 o:날짜별 피운 날 s:날짜별 퀘스트 별(0~2) n:받은 응원 수 c:응원 중복 방지
function round(h, now) {
  const start = noOf(read(h.g).start), i = Math.max(0, Math.floor((dayNo(now) - start) / LEN)), s = start + i * LEN;
  return { no: i + 1, s, start: dateOf(s), end: dateOf(s + LEN - 1), day: dayNo(now) - s + 1 };
}
// 체크한 날을 세되 피운 날은 빼요. 앞의 기록은 그대로 두어서 다음 날부터 바로 이어져요.
function board(h, s, uid) {
  const list = members(h).map(id => {
    const m = read(h['m:' + id]), at = i => id + ':' + dateOf(s + i), each = f => Array.from({ length: LEN }, (_, i) => f(at(i)));
    const days = each(k => (h['d:' + k] && !h['o:' + k] ? 1 : 0));
    return { id, a: m.a, b: m.b, name: nameOf(m.a, m.b), at: m.at, days, n: days.reduce((x, y) => x + y, 0), stars: each(k => Number(h['s:' + k]) || 0).reduce((x, y) => x + y, 0), cheers: Number(h['n:' + id]) || 0, me: id === uid };
  });
  list.sort((x, y) => y.n - x.n || y.stars - x.stars || x.at - y.at);
  return list.map(({ at, ...x }) => ({ ...x, rank: 1 + list.findIndex(y => y.n === x.n && y.stars === x.stars) }));
}
function show(h, code, uid, now) {
  const r = round(h, now), today = dateOf(dayNo(now)), list = board(h, r.s, uid), t = x => !!h['d:' + x.id + ':' + today] && !h['o:' + x.id + ':' + today];
  const { s, ...now_ } = r, before = r.no > 1 ? board(h, s - LEN, uid).filter(x => x.n) : [];
  return {
    code, today, len: LEN, max: MAX, joined: true, ...now_, list: list.map(x => ({ ...x, on: t(x) })), count: list.length, done: list.filter(t).length,
    checked: !!h['d:' + uid + ':' + today], quest: Number(h['s:' + uid + ':' + today]) || 0,
    cheered: Object.keys(h).filter(f => f.startsWith('c:' + uid + ':') && f.endsWith(today)).map(f => f.split(':')[2]),
    last: before.length ? { names: before.filter(x => x.rank === 1).map(x => ({ id: x.id, name: x.name, me: x.me })), n: before[0].n } : null
  };
}

// 쓸 때마다 마지막 사용일을 미뤄요. 30일 동안 아무도 쓰지 않으면 모임이 통째로 지워져요.
async function touch(db, id, now) {
  await db.expire(K(id), KEEP_DAYS * 86400);
  await db.zadd(IDX, now + KEEP_DAYS * DAY, id);
}
// 지난 회차보다 오래된 날짜와 지난 응원 표시는 지워요
async function prune(db, id, h, now) {
  const from = dateOf(round(h, now).s - LEN), today = dateOf(dayNo(now));
  const old = Object.keys(h).filter(f => (/^[dos]:/.test(f) && f.slice(-10) < from) || (f.startsWith('c:') && f.slice(-10) < today));
  if (old.length) await db.hdel(K(id), ...old);
}

export async function act(db, b, now) {
  if (!b || !validKey(b.key)) throw fail(400, '참가 정보가 올바르지 않아요');
  const uid = uidOf(b.key), today = dateOf(dayNo(now)), me = () => JSON.stringify({ a: b.a, b: b.b, at: now });
  const consent = () => { if (!validName(b.a, b.b)) throw fail(400, '별명을 다시 골라 주세요'); if (b.agree !== true) throw fail(400, '공개 동의가 필요해요'); };

  if (b.action === 'create') {
    consent();
    for (const x of await db.zdue(IDX, now, 50)) await db.zrem(IDX, x);
    if ((await db.zcard(IDX)) >= MAX_ROOMS) throw fail(503, '지금은 새 모임을 만들 수 없어요');
    for (let i = 0; i < 5; i++) {
      const code = newCode(), id = idOf(code);
      if (!(await db.hsetnx(K(id), 'g', JSON.stringify({ start: today })))) continue;
      await db.hset(K(id), { ['m:' + uid]: me() }); await touch(db, id, now);
      return show(await db.hgetall(K(id)), code, uid, now);
    }
    throw fail(503, '지금은 새 모임을 만들 수 없어요');
  }

  const code = cleanCode(b.code); if (!code) throw fail(400, '초대 코드를 확인해 주세요');
  const id = idOf(code), key = K(id), h = await db.hgetall(key);
  if (!h || !h.g || !members(h).length) throw fail(404, '없는 모임이에요. 초대 코드를 확인해 주세요');
  const joined = !!h['m:' + uid], again = async () => show(await db.hgetall(key), code, uid, now);

  // 아직 들어오지 않은 사람에게는 초대한 별명과 인원만 보여요
  if (b.action === 'view') {
    if (joined) return show(h, code, uid, now);
    const first = members(h).map(x => read(h['m:' + x])).sort((x, y) => x.at - y.at)[0];
    return { code, joined: false, count: members(h).length, max: MAX, full: members(h).length >= MAX, host: nameOf(first.a, first.b) };
  }
  if (b.action === 'join') {
    consent(); if (joined) return show(h, code, uid, now);
    if (members(h).length >= MAX) throw fail(409, '이 모임은 다섯 명이 다 찼어요');
    await db.hset(key, { ['m:' + uid]: me() }); await touch(db, id, now);
    return again();
  }
  if (b.action === 'leave') {
    if (joined && members(h).length === 1) { await db.del(key); await db.zrem(IDX, id); }
    else {
      const f = Object.keys(h).filter(k => k.split(':')[1] === uid || (k.startsWith('c:') && k.split(':')[2] === uid));
      if (f.length) await db.hdel(key, ...f);
    }
    return { code: '', joined: false, left: true };
  }
  if (!joined) throw fail(404, '이 모임에 참가하고 있지 않아요');
  if (b.action === 'check') { await db.hsetnx(key, 'd:' + uid + ':' + today, 1); await prune(db, id, h, now); }
  else if (b.action === 'slip') await db.hset(key, { ['o:' + uid + ':' + today]: 1 });
  else if (b.action === 'quest') {
    if (![0, 1, 2].includes(b.n)) throw fail(400, '퀘스트 수가 올바르지 않아요');
    await db.hset(key, { ['s:' + uid + ':' + today]: b.n });
  } else if (b.action === 'cheer') {
    if (typeof b.to !== 'string' || b.to === uid || !h['m:' + b.to]) throw fail(400, '응원할 수 없는 사람이에요');
    if (await db.hsetnx(key, 'c:' + uid + ':' + b.to + ':' + today, 1)) await db.hincrby(key, 'n:' + b.to, 1);
  } else throw fail(400, '알 수 없는 요청이에요');
  await touch(db, id, now);
  return again();
}
