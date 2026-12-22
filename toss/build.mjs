// ../public의 웹앱을 앱인토스용 소스(src/)로 바꿔요.
// 대회 탭까지 켜려면: LEAGUE_API=https://내주소.vercel.app npm run build
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const P = new URL('../public/', import.meta.url), O = new URL('./src/', import.meta.url);
const api = (process.env.LEAGUE_API || '').trim().replace(/\/+$/, '');
if (api && !/^https:\/\/[a-z0-9.-]+$/i.test(api)) throw new Error('LEAGUE_API는 https://로 시작하는 주소만 써요: ' + api);
const must = (s, a, b) => { if (!(a instanceof RegExp ? a.test(s) : s.includes(a))) throw new Error('바꿀 곳을 못 찾았어요: ' + a); return s.replace(a, b); };

await rm(O, { recursive: true, force: true });
await mkdir(new URL('public/icons/', O), { recursive: true });
for (const f of ['app.js', 'stages.js', 'buys.js', 'cheers.js', 'ladder.js', 'rewards.js', 'quests.js', 'icons.js', 'names.js']) await cp(new URL(f, P), new URL(f, O));
await cp(new URL('icons/icon-192.png', P), new URL('public/icons/icon-192.png', O));
await writeFile(new URL('platform.js', O), (await readFile(new URL('platform.js', import.meta.url), 'utf8')).replace('__API__', api));

// 라이트 모드만, 확대 끔, 홈 화면 추가·서비스 워커 관련 태그 제거
let h = await readFile(new URL('index.html', P), 'utf8');
h = must(h, /<meta name="viewport"[^>]*>/, '<meta name="color-scheme" content="light">\n<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">');
h = h.replace(/<meta name="(theme-color|mobile-web-app-capable|apple-mobile[^"]*)"[^>]*>\n/g, '').replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n/g, '');
h = must(h, /  <div class="install"[\s\S]*?<\/div>\n    <button[^>]*>×<\/button>\n  <\/div>\n/, '  <div id="install" hidden></div>\n');
h = must(h, '"/styles.css"', '"./styles.css"'); h = must(h, '"/app.js"', '"./app.js"');
await writeFile(new URL('index.html', O), h);
let c = await readFile(new URL('styles.css', P), 'utf8');
c = must(c, /@media \(prefers-color-scheme:dark\)\{:root\{[^}]*\}\}\n/, ''); c = must(c, 'color-scheme:light dark', 'color-scheme:light');
await writeFile(new URL('styles.css', O), c);
console.log(api ? '대회 탭 켜짐 · ' + api : '대회 탭 숨김 (LEAGUE_API 없음)');
