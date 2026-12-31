// ../public의 웹앱을 앱인토스용 소스(src/)로 바꿔요.
// 대회와 푸시 알림까지 켜려면: APP_API=https://내주소.vercel.app npm run build
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const P = new URL('../public/', import.meta.url), O = new URL('./src/', import.meta.url);
const api = (process.env.APP_API || process.env.LEAGUE_API || '').trim().replace(/\/+$/, '');
if (api && !/^https:\/\/[a-z0-9.-]+$/i.test(api)) throw new Error('APP_API는 https://로 시작하는 주소만 써요: ' + api);
const must = (s, a, b) => { if (!(a instanceof RegExp ? a.test(s) : s.includes(a))) throw new Error('바꿀 곳을 못 찾았어요: ' + a); return s.replace(a, b); };

await rm(O, { recursive: true, force: true });
await mkdir(new URL('public/icons/', O), { recursive: true });
for (const f of ['app.js', 'stages.js', 'buys.js', 'cheers.js', 'lines.js', 'ladder.js', 'rewards.js', 'quests.js', 'alarms.js', 'tasks.js', 'charts.js', 'icons.js', 'names.js', 'totals.js', 'rank.js', 'help.js', 'news.js', 'widgets.js', 'garden.js', 'letters.js', 'weekly.js', 'tour.js', 'snap.js']) await cp(new URL(f, P), new URL(f, O));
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
const { ALARMS } = await import('../public/alarms.js'), codes = ALARMS.filter(a => a.code);
if (codes.some(a => !a.code.startsWith('nodaam-'))) throw new Error('발송 코드는 nodaam-으로 시작해야 해요 (public/alarms.js)');
console.log(api ? '서버 ' + api + ' · 대회 켜짐 · 알림 ' + (codes.map(a => a.name).join(', ') || '없음 (public/alarms.js에 발송 코드가 없어요)') : '대회와 알림 숨김 (APP_API 없음)');
