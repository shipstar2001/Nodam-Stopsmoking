// 업데이트 안내와 회복 단계 달성률. node scripts/test-news.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NEWS, newsFor, showNews } from '../public/news.js';
import { STAGES, stageRate, stageState, DAY, HOUR, MIN } from '../public/stages.js';
import { icon } from '../public/icons.js';
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');

// 안내의 버전은 앱 버전, 서비스 워커 버전과 같아야 해요
assert.equal(read('../public/app.js').match(/APP_VERSION = '([^']+)'/)[1], NEWS.v);
assert.equal(read('../public/sw.js').match(/VERSION = 'v([^']+)'/)[1], NEWS.v);
assert.ok(read('../public/sw.js').includes("'/news.js'") && read('../toss/build.mjs').includes("'news.js'"));
for (const t of ['toss', 'web']) newsFor(t).items.forEach((x, i) => { assert.ok(x.length === 4 || x[4] === 'toss' && t === 'toss'); assert.ok(x[2] && x[3]); assert.notEqual(icon(x[0]), icon('없는 아이콘')); if (i < 3) assert.ok(x[1] && x[1].length <= 22, x[1]); });
// 처음 본 날에만, 확인하기 전까지
assert.equal(showNews('', '', '2026-12-30'), true);
assert.equal(showNews('', NEWS.v + ' 2026-12-30', '2026-12-30'), true);
assert.equal(showNews('', NEWS.v + ' 2026-12-30', '2026-12-31'), false);
assert.equal(showNews(NEWS.v, '', '2026-12-30'), false);
assert.equal(showNews('2.6.0', '', '2026-12-30'), true);
// 웹에서 바뀐 것이 없는 버전이면 이미 본 사람에게 다시 보여 주지 않아요
assert.equal(newsFor('toss').v, NEWS.v); assert.equal(newsFor('web').v, NEWS.web || NEWS.v); assert.equal(showNews(newsFor('web').v, '', '2026-12-30', newsFor('web').v), false);
// 토스 알림 본문은 변수까지 넣어도 짧게
assert.ok([...(NEWS.feature || '')].length <= 12);

// 달성률은 줄지 않고, 100은 단계를 마쳤을 때만 나와요
for (const s of STAGES) {
  let last = -1; const end = s.end || s.at;
  for (const e of [-DAY, 0, end * .001, end * .3, end * .5, end * .999, end - 1, end, end * 2]) {
    const r = stageRate(s, e); assert.ok(r >= last && r >= 0 && r <= 100, s.id); assert.equal(r === 100, stageState(s, e) === 'done', s.id + ' ' + e); last = r;
  }
}
const by = id => STAGES.find(s => s.id === id);
assert.equal(stageRate(by('m20'), 10 * MIN), 50); assert.equal(stageRate(by('h12'), 3 * HOUR), 25); assert.equal(stageRate(by('circ'), 42 * DAY), 50);
console.log('ok: news + 달성률');
