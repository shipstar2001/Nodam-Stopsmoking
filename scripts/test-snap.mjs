// 담배 부러뜨리기. node scripts/test-snap.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SNAPPED, bend, limitOf, LIMIT, CRACK } from '../public/snap.js';
import { TONES } from '../public/lines.js';
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');

// 맛마다 네 개 넘게, 한 줄에 들어가게, 서로 겹치지 않게
const all = []; assert.deepEqual(Object.keys(SNAPPED).sort(), Object.keys(TONES).sort());
for (const t in SNAPPED) { assert.ok(SNAPPED[t].length >= 4); all.push(...SNAPPED[t]); }
assert.equal(new Set(all).size, all.length); for (const x of all) assert.ok(x.length <= 14, x);
// 금이 갈수록 덜 밀어도 부러지고, 세 번 누르면 부러져요
assert.equal(limitOf(0), LIMIT); assert.ok(limitOf(CRACK) < LIMIT && limitOf(CRACK * 2) < limitOf(CRACK) && limitOf(5) > 0); assert.ok(CRACK * 2 < 1 && CRACK * 3 >= 1);
// 누른 만큼 그 자리가 내려가고, 양 끝은 올라가요. 위로 밀면 반대예요
for (const b of [.42, .56, .7]) for (const k of [0, .5, 1]) {
  const flat = bend(b, 0, k), down = bend(b, 60, k), up = bend(b, -60, k); for (const m of [flat, down, up]) assert.ok(!/NaN|Infinity|undefined/.test(m.d));
  assert.ok(down.G[1] > flat.G[1] && up.G[1] < flat.G[1]); assert.ok(down.left > 0 && down.right < 0 && up.left < 0 && up.right > 0); assert.equal(Math.round(flat.left), 0);
}
// 오프라인 저장 목록과 토스 빌드 목록에 들어 있어야 해요
assert.ok(read('../public/sw.js').includes("'/snap.js'") && read('../toss/build.mjs').includes("'snap.js'"));
for (const f of ['../public/platform.js', '../toss/platform.js']) assert.ok(/\bhit\(\)/.test(read(f)) && /\btap\(\)/.test(read(f)), f);
console.log('ok: 담배 부러뜨리기');
