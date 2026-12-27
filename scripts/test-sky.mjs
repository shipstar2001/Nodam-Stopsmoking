// 정원의 하늘: 해 뜨고 지는 시각, 해와 달의 자리, 글자가 읽히는지
import assert from 'node:assert/strict';
import { contrast, skyAt, sunTimes } from '../public/garden.js';
const at = (m, d, h, mi = 0) => new Date(2026, m - 1, d, h, mi), hm = v => Math.floor(v) + ':' + String(Math.round(v % 1 * 60)).padStart(2, '0');
if (new Date().getTimezoneOffset() !== -540) { console.log('TZ=Asia/Seoul로 실행해 주세요'); process.exit(1); }

const w = sunTimes(at(12, 27, 0)), s = sunTimes(at(6, 21, 0));
console.log('12월 27일', hm(w.rise), hm(w.set), '/ 6월 21일', hm(s.rise), hm(s.set));
assert.ok(s.set - s.rise > 14 && w.set - w.rise < 10, '여름 낮이 겨울 낮보다 길어요');

let low = 99, lowAt = '';
for (const [m, d] of [[12, 27], [3, 20], [6, 21], [9, 23]]) {
  const T = sunTimes(at(m, d, 0)); let px = -1, jump = 0, prev = null;
  for (let i = 0; i < 1440; i++) {
    const t = i / 60, k = skyAt(at(m, d, Math.floor(i / 60), i % 60)), c = contrast(k.ink, k.up);
    if (c < low) { low = c; lowAt = m + '/' + d + ' ' + hm(t); }
    if (t > T.rise && t < T.set) { assert.ok(k.sun, '낮에는 해가 있어요 ' + hm(t)); assert.ok(k.sun.x >= px, '해는 오른쪽으로만 가요'); px = k.sun.x; }
    if (t > T.set + .7 || t < T.rise - .7) { assert.ok(k.moon && !k.sun, '밤에는 달만 있어요 ' + hm(t)); assert.ok(k.stars > .3); }
    if (t > T.rise + .5 && t < T.set - .5) assert.ok(!k.moon && k.stars === 0, '낮에는 달과 별이 없어요 ' + hm(t));
    if (prev) for (const n of ['top', 'mid', 'low']) for (const j of [1, 3, 5]) jump = Math.max(jump, Math.abs(parseInt(k[n].slice(j, j + 2), 16) - parseInt(prev[n].slice(j, j + 2), 16)));
    prev = k;
  }
  assert.ok(jump <= 5, '하늘빛이 갑자기 바뀌지 않아요 ' + jump);
  const noon = (T.rise + T.set) / 2, y = h => skyAt(at(m, d, Math.floor(h), Math.floor(h % 1 * 60))).sun.y;
  assert.ok(y(noon) < y(noon - 3) && y(noon) < y(noon + 3), '한낮에 가장 높아요');
}
console.log('글자 대비 최저', low.toFixed(2), lowAt); assert.ok(low >= 4);
console.log('하늘 통과');
