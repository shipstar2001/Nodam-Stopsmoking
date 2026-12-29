// 내 컴퓨터에서 화면을 미리 보기: node scripts/dev.mjs → http://localhost:4173
// 대회 기록은 메모리에만 두고, 알림 API는 연결하지 않아요.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { view, act, uidOf, validKey } from '../api/_lib/league.js';
import { act as friends } from '../api/_lib/friends.js';
import { act as rankAct, view as rankView, uidOf as rankUid } from '../api/_lib/rank.js';
import { memdb } from './memdb.mjs';

const root = join(fileURLToPath(import.meta.url), '../../public'), port = Number(process.env.PORT) || 4173;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
export const db = memdb();

export const server = createServer(async (q, r) => {
  const u = new URL(q.url, 'http://x');
  const json = (d, s = 200) => { r.writeHead(s, { 'content-type': 'application/json' }); r.end(JSON.stringify(d)); };
  if (u.pathname === '/api/league') {
    try {
      if (q.method === 'POST') { let t = ''; for await (const c of q) t += c; return json(await act(db, JSON.parse(t), Date.now())); }
      const k = q.headers['x-quit-key']; return json(await view(db, validKey(k) ? uidOf(k) : '', Date.now()));
    } catch (e) { return json({ error: e.message }, e.status || 500); }
  }
  if (u.pathname === '/api/rank') {
    try {
      if (q.method === 'POST') { let t = ''; for await (const c of q) t += c; return json(await rankAct(db, JSON.parse(t), Date.now())); }
      const k = q.headers['x-quit-key']; return json(await rankView(db, validKey(k) ? rankUid(k) : '', Date.now()));
    } catch (e) { return json({ error: e.message }, e.status || 500); }
  }
  if (u.pathname === '/api/friends') {
    try { let t = ''; for await (const c of q) t += c; return json(await friends(db, JSON.parse(t), Date.now())); } catch (e) { return json({ error: e.message }, e.status || 500); }
  }
  if (u.pathname.startsWith('/api/')) return json({ error: '로컬에서는 쓸 수 없어요' }, 404);
  const p = normalize(decodeURIComponent(u.pathname)), f = extname(p) ? p : '/index.html';
  try { const b = await readFile(join(root, f)); r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b); }
  catch { r.writeHead(404); r.end(); }
}).listen(port, () => console.log('http://localhost:' + port));
