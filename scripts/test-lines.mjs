// 동기부여 문구 점검: 맛마다 100개 넘게, 겹치지 않게, 한 바퀴를 돌기 전에는 되풀이하지 않게
import assert from 'node:assert/strict';
import { LINES, TONES, toneOf, toneLines, nextLine, PRAISE, praiseAt, SAY, sayOf } from '../public/lines.js';
import { flavorPool } from '../public/cheers.js';
import { DAY } from '../public/stages.js';

const all = [];
for (const t in TONES) {
  const L = Object.values(LINES[t]).flat(); assert.ok(L.length >= 120, t + ' ' + L.length); all.push(...L);
  assert.deepEqual(Object.keys(LINES[t]), Object.keys(LINES.mid));
}
assert.equal(new Set(all).size, all.length, '맛끼리도 같은 문구가 없어야 해요');
// 매운맛은 세게 말하되 욕설, 외모 비하, 겁주기는 넣지 않아요(2.9.0부터 "한심하다" 정도는 써요)
const BAD = /씨발|시발|씨바|병신|지랄|존나|졸라|새끼|닥쳐|꺼져|미친|미쳤|개소리|뒤[져질]|죽|암에|못생|뚱뚱|얼굴이|바보|멍청|패배자|의지박약|실패자/;
for (const x of all) { assert.ok(x.length <= 31, '두 줄을 넘어요: ' + x); assert.ok(!BAD.test(x), x); }
assert.deepEqual(['warm', 'firm', 'fun', 'mix', undefined, 'hot', 'toString'].map(toneOf), ['mild', 'hot', 'mid', 'mid', 'mid', 'hot', 'mid']);

const ctx = { e: 20 * DAY, perDay: 10, price: 4500, perPack: 20, logged: 9, resisted: 7, vows: { reasons: ['숨차지 않게 뛰기'], note: '한 번만 더' }, hour: 12, wd: 1 };
for (const tone in TONES) {
  // 한 바퀴: 모두 한 번씩, 그다음 바퀴에도 방금 본 20개는 바로 나오지 않아요
  const list = flavorPool({ ...ctx, tone }); assert.equal(new Set(list.map(x => x.id)).size, list.length); assert.ok(list.every(x => !/undefined|NaN|null|false/.test(x.text)), tone);
  let seen = []; const got = []; for (let i = 0; i < list.length * 3; i++) { const r = nextLine(list, seen); seen = r.seen; got.push(r.line.id); }
  assert.equal(new Set(got.slice(0, list.length)).size, list.length, tone + ' 첫 바퀴에 되풀이');
  for (let i = 1; i < got.length; i++) assert.ok(!got.slice(Math.max(0, i - 20), i).includes(got[i]), tone + ' 최근 20개 안에서 되풀이');
  // 맛을 바꿔도 다른 맛에서 본 기록은 남아요
  const o = nextLine(flavorPool({ ...ctx, tone: tone === 'hot' ? 'mid' : 'hot' }), seen); assert.ok(o.seen.length === seen.length + 1);
}
// 때에 맞는 문구만
const ids = o => toneLines('mid', { D: 20, ...o }, o.hour, o.wd).map(x => x.id.replace(/\d+$/, ''));
assert.ok(ids({ hour: 23, wd: 3 }).includes('mid2-night') && !ids({ hour: 23, wd: 3 }).some(x => /-(am|noon|pm|eve|mon|fri|end)$/.test(x)));
assert.ok(ids({ hour: 3, wd: 6 }).includes('mid2-end')); assert.ok(!ids({}).some(x => /-(am|noon|pm|eve|night|mon|fri|end)$/.test(x)));
for (const [D, g] of [[0, 'd0'], [1, 'd1'], [3, 'd3'], [14, 'd1'], [100, 'd10'], [-1, '']]) assert.deepEqual([...new Set(ids({ D }).filter(x => /-d/.test(x)))].length, g ? 1 : 0, D + '일');
// 돈이나 기록이 없어도 빈칸이 나오지 않아요
for (const e of [-DAY, 0, .5 * DAY, 2 * DAY, 400 * DAY]) for (const tone in TONES) assert.ok(flavorPool({ e, perDay: 10, price: 0, perPack: 20, tone }).every(x => x.text && !/undefined|NaN|0원/.test(x.text)));
// 안 피우기로 한 사람에게 하는 칭찬: 3분 동안 아홉 번 바뀌고, 처음 참는 사람에게는 0번이라고 하지 않아요
for (const tone in TONES) {
  assert.deepEqual(PRAISE[tone].map(x => x[0]), [0, 15, 35, 60, 90, 115, 140, 160, 180]);
  for (const n of [0, 1, 83, 1234]) { const L = []; for (let s = 0; s <= 180; s++) { const x = praiseAt(tone, s, n); if (L.at(-1) !== x) L.push(x); } assert.equal(L.length, 9); for (const x of L) assert.ok(x.length <= 31 && !/undefined|(^|\D)0번/.test(x) && !all.includes(x), x); }
}
assert.equal(praiseAt('mid', 60), PRAISE.mid[3][1]); assert.equal(praiseAt('fun', 0), PRAISE.mid[0][1]);
// 화면이 직접 건네는 말: 맛마다 빠짐없이, 짧게
for (const t in TONES) { assert.deepEqual(Object.keys(SAY[t]), Object.keys(SAY.mid)); for (const k in SAY[t]) { const x = k === 'sub' ? SAY[t].sub('123일') : SAY[t][k]; assert.ok(x && x.length <= 24 && !BAD.test(x), t + ' ' + k + ' ' + x); } }
assert.equal(sayOf('firm'), SAY.hot); assert.equal(sayOf(undefined), SAY.mid);
console.log('ok: lines', Object.keys(TONES).map(t => TONES[t] + ' ' + Object.values(LINES[t]).flat().length).join(' · '));
