// 토스 푸시를 언제, 누구에게, 어떤 값으로 보낼지 정해요. 날짜와 시각은 모두 한국 시각이에요.
// db: { hgetall, hset, hdel, expire, del, zadd, zrem, zdue, zcard } — Upstash Redis(store.js)와 테스트용 메모리 저장소가 같은 모양이에요.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cleanReminders, dueReminders, markReminders, reminderText } from '../../public/tasks.js';
import { cleanLetters, dueLetter } from '../../public/letters.js';
import { dueWeek } from '../../public/weekly.js';
import { STAGE_CHANGE, STAGE_DAYS, TRIGGER_WORD, RISK_HOURS, RECORD_HOURS, RISK_BEFORE } from '../../public/alarms.js';

const MIN = 6e4, HOUR = 36e5, DAY = 864e5, KST = 9 * HOUR, QUARTER = 15 * MIN;
export const PER_DAY = 2;             // 하루에 보내는 알림은 두 개까지
const GAP = 2 * HOUR;                 // 알림 사이의 간격
const QUIET_FROM = 21 * 60, QUIET_TO = 8 * 60; // 고비와 기록이 아닌 알림은 밤 9시부터 아침 8시까지 보내지 않아요
const AWAY = 3 * DAY;                 // 3일 넘게 앱을 열지 않으면 매일 가는 알림을 멈춰요
export const GONE = 30 * DAY;         // 30일 넘게 열지 않으면 직접 써 둔 편지만 남기고 모두 멈춰요
const KEEP = 90 * 24 * 3600;          // 90일 동안 앱을 열지 않으면 서버 기록이 지워져요
export const MAX_USERS = 5000;
const DUE = 'quit:al:due', key = id => 'quit:al:' + id;

const local = now => { const t = now + KST; return { date: new Date(t).toISOString().slice(0, 10), min: Math.floor(t % DAY / MIN) }; };
const fail = (status, error) => Object.assign(new Error(error), { status });
const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);

/* ---------- 사용자 구분 ---------- */
// 식별키는 토스 서버에서 받은 것만 써요. 앱에는 식별키 대신 이 토큰을 돌려줘요.
export const idOf = anonKey => 'u' + createHash('sha256').update('toss-alarm:' + anonKey).digest('hex').slice(0, 31);
const sign = (id, secret) => createHmac('sha256', secret).update('toss-alarm:' + id).digest('hex');
export const tokenOf = (id, secret) => id + '.' + sign(id, secret);
export function idFromToken(token, secret) {
  const [id, mac] = String(token || '').split('.');
  if (!/^u[a-f0-9]{31}$/.test(id) || !/^[a-f0-9]{64}$/.test(mac || '')) return null;
  return timingSafeEqual(Buffer.from(mac), Buffer.from(sign(id, secret))) ? id : null;
}

/* ---------- 앱이 보낸 값 ---------- */
export function clean(s, now) {
  if (!s || typeof s !== 'object' || !(num(s.quitAt) > 0)) throw fail(400, '금연 시작 시각이 필요해요');
  const on = s.on && typeof s.on === 'object' ? s.on : {};
  return {
    quitAt: num(s.quitAt),
    on: { risk: on.risk === true, stage: on.stage === true, reward: on.reward === true, record: on.record === true, todo: on.todo === true, letter: on.letter === true, week: on.week === true },
    riskHour: RISK_HOURS.includes(s.riskHour) ? s.riskHour : null,
    trig: TRIGGER_WORD[s.trig] ? s.trig : 'other',
    recordHour: RECORD_HOURS.includes(s.recordHour) ? s.recordHour : 20,
    checked: /^\d{4}-\d{2}-\d{2}$/.test(String(s.checked)) ? s.checked : '',
    craveAt: Math.min(num(s.craveAt), now),
    rewardAt: num(s.rewardAt),
    rewardId: typeof s.rewardId === 'string' ? s.rewardId.slice(0, 60) : '',
    rewardName: typeof s.rewardName === 'string' ? s.rewardName.trim().slice(0, 15) : '',
    todos: cleanReminders(s.todos),
    letters: cleanLetters(s.letters),
    lastOpen: now
  };
}
const passed = (rec, now) => STAGE_DAYS.filter(d => rec.quitAt + d * DAY <= now).pop() || 0;

/* ---------- 지금 보낼 알림 ---------- */
// rec: 앱이 보낸 값, sent: 보낸 기록 { risk, record, stage, reward, todo, letter, week, log }
// 반환: { id, context, mark } 하나 또는 null. 먼저 보내는 순서는 할 일, 편지, 단계, 보상, 주간 리포트, 고비, 기록이에요.
export function due(rec, sent, now) {
  const e = now - rec.quitAt, away = now - rec.lastOpen;
  const t = local(now), log = (sent.log || []).filter(x => now - x < 2 * DAY);
  // 할 일은 사용자가 시각까지 정한 알림이라 하루 개수와 간격에 넣지 않아요. 같은 때에 겹치면 하나로 묶어요.
  const live = e >= 0 && away < GONE;
  const td = live && rec.on.todo ? dueReminders(rec.todos, sent.todo, now) : [];
  if (td.length) return { id: 'todo', context: { todo: reminderText(td) }, mark: { todo: { ...sent.todo, ...markReminders(td, sent.todo, now) } } };
  if (log.filter(x => local(x).date === t.date).length >= PER_DAY || log.some(x => now - x < GAP)) return null;
  const quiet = t.min < QUIET_TO || t.min >= QUIET_FROM, mark = m => ({ ...m, log: [...log, now] });

  // 편지는 여는 날을 직접 정했으니, 시작 전이거나 오래 열지 않았어도 한 번은 알려요
  const l = rec.on.letter && !quiet ? dueLetter(rec.letters, sent.letter, now) : null;
  if (l) return { id: 'letter', context: { day: String(l.days) }, mark: mark({ letter: l.open }) };
  if (!live) return null;

  if (rec.on.stage && !quiet) {
    const d = passed(rec, now), seen = sent.stage && sent.stage.quitAt === rec.quitAt ? sent.stage.day : 0;
    if (d > seen && e < (d + 2) * DAY) return { id: 'stage', context: { day: String(d), change: STAGE_CHANGE[d] }, mark: mark({ stage: { quitAt: rec.quitAt, day: d } }) };
  }
  if (rec.on.reward && !quiet && rec.rewardId && rec.rewardName && rec.rewardAt > 0 && now >= rec.rewardAt && sent.reward !== rec.rewardId)
    return { id: 'reward', context: { reward: rec.rewardName }, mark: mark({ reward: rec.rewardId }) };

  // 주간 리포트: 지난주에 앱을 열었고 이번 주에는 아직 안 연 사람에게 월요일 아침 한 번
  const w = rec.on.week ? dueWeek(rec, sent.week, now) : '';
  if (w) return { id: 'week', context: {}, mark: mark({ week: w }) };

  // 매일 가는 알림: 앱을 3일 넘게 안 열었거나 방금 연 사람에게는 보내지 않아요
  if (away >= AWAY || away < 30 * MIN) return null;
  const within = (from, len) => t.min >= from && t.min < from + len;
  // 처음 2주는 매일, 그 뒤에는 최근 3일 안에 흡연 욕구를 기록한 사람에게만
  if (rec.on.risk && rec.riskHour !== null && sent.risk !== t.date && within(rec.riskHour * 60 - RISK_BEFORE, 30) && (e < 14 * DAY || now - rec.craveAt < 3 * DAY))
    return { id: 'risk', context: { trigger: TRIGGER_WORD[rec.trig] }, mark: mark({ risk: t.date }) };
  if (rec.on.record && e >= DAY && rec.checked !== t.date && sent.record !== t.date && within(rec.recordHour * 60, 90))
    return { id: 'record', context: { day: String(Math.floor(e / DAY) + 1) }, mark: mark({ record: t.date }) };
  return null;
}
// 다음에 보낼 게 생기는 시각. 15분 단위로 미리 돌려 봐요. 없으면 null.
export function nextAt(rec, sent, now) {
  if (!Object.values(rec.on).some(Boolean)) return null;
  for (let t = Math.floor(now / QUARTER) * QUARTER + QUARTER, end = Math.max(rec.lastOpen + GONE, ...(rec.letters || []).map(l => l.open + 2 * DAY)); t < end; t += QUARTER) if (due(rec, sent, t)) return t;
  return null;
}

/* ---------- 저장 ---------- */
const read = h => {
  if (!h || !h.rec) return null;
  const j = v => (typeof v === 'string' && /^[[{]/.test(v) ? JSON.parse(v) : v);
  return { rec: j(h.rec), anonKey: String(h.key).slice(2), fails: num(h.fails), sent: { risk: h.risk, record: h.record, stage: j(h.stage), reward: h.reward, letter: h.letter, week: h.week, todo: j(h.todo) || {}, log: j(h.log) || [] } };
};
const flat = m => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, typeof v === 'object' ? JSON.stringify(v) : v]));
async function schedule(db, id, rec, sent, now) {
  const at = nextAt(rec, sent, now);
  if (at) await db.zadd(DUE, at, id); else await db.zrem(DUE, id);
  return at;
}

// 알림을 켜거나 앱을 열었을 때. anonKey는 처음 켤 때만 있어요.
export async function save(db, id, anonKey, state, now) {
  const h = await db.hgetall(key(id)), old = read(h);
  if (!old && !anonKey) throw fail(404, '알림을 다시 켜 주세요');
  if (!old && (await db.zcard(DUE)) >= MAX_USERS) throw fail(429, '알림을 받을 수 있는 사람이 가득 찼어요');
  const rec = clean(state, now), sent = old ? old.sent : { log: [] };
  // 앱을 연 순간 이미 이룬 단계와 보상은 화면에서 봤으니 알림으로 다시 보내지 않아요
  const seen = { stage: { quitAt: rec.quitAt, day: passed(rec, now) }, todo: markReminders(rec.todos, sent.todo, now) };
  if (rec.rewardId && rec.rewardAt <= now) seen.reward = rec.rewardId;
  await db.hset(key(id), { rec: JSON.stringify(rec), key: 'k:' + (anonKey || old.anonKey), fails: 0, ...flat(seen) });
  await db.expire(key(id), KEEP);
  return schedule(db, id, rec, { ...sent, ...seen }, now);
}
export const keyOf = async (db, id) => { const u = read(await db.hgetall(key(id))); return u ? u.anonKey : null; };
export async function remove(db, id) { await db.zrem(DUE, id); await db.del(key(id)); }

// 15분마다: 보낼 때가 된 사람만 꺼내서 보내요. send(id, anonKey, context)는 실패하면 에러를 던져요.
export async function run(db, send, codes, now, { limit = 1000, together = 20 } = {}) {
  const ids = await db.zdue(DUE, now, limit), out = { due: ids.length, sent: 0, failed: 0 };
  const one = async id => {
    const u = read(await db.hgetall(key(id)));
    if (!u) return db.zrem(DUE, id);
    const it = due(u.rec, u.sent, now);
    if (it && codes[it.id]) {
      // 두 번 보내지 않도록 보낸 기록을 먼저 남기고, 실패하면 되돌려요
      await db.hset(key(id), flat(it.mark));
      try {
        await send(codes[it.id], u.anonKey, it.context);
        out.sent++; Object.assign(u.sent, it.mark);
        if (u.fails) await db.hset(key(id), { fails: 0 });
      } catch (e) {
        out.failed++; console.error('toss alarm', it.id, e.code || '', e.message);
        const back = Object.fromEntries(Object.keys(it.mark).filter(k => u.sent[k] !== undefined).map(k => [k, u.sent[k]])), gone = Object.keys(it.mark).filter(k => u.sent[k] === undefined);
        if (Object.keys(back).length) await db.hset(key(id), flat(back));
        if (gone.length) await db.hdel(key(id), ...gone);
        // 연달아 5번 실패하면 앱을 다시 열 때까지 쉬어요
        if (u.fails + 1 >= 5) { await db.zrem(DUE, id); await db.hset(key(id), { fails: 0 }); return; }
        await db.hset(key(id), { fails: u.fails + 1 });
        await db.zadd(DUE, now + HOUR, id); return;
      }
    } else if (it) Object.assign(u.sent, it.mark); // 발송 코드가 없는 알림은 건너뛰어요
    await schedule(db, id, u.rec, u.sent, now);
  };
  for (let i = 0; i < ids.length; i += together) {
    const r = await Promise.allSettled(ids.slice(i, i + together).map(one));
    for (const x of r) if (x.status === 'rejected') { out.failed++; console.error('toss alarm', x.reason && x.reason.message); }
  }
  return out;
}
